import { useEffect, useMemo, useRef, useState } from "react";
import { SIZE_INFO, useTasks } from "./useTasks.js";
import {
  daysUntil,
  headerDateParts,
  isDueSoon,
  isOverdue,
  isToday,
  todayStr,
} from "./dates.js";
import { subjectMeta } from "./subjects.js";
import { playGentleChime, triggerConfettiBurst } from "./utils/feedback.js";
import {
  setSoundVolume,
  startSoundscape,
  stopSoundscape,
} from "./utils/focusAudio.js";
import AddTaskSheet from "./components/AddTaskSheet.jsx";
import QuickAddBar from "./components/QuickAddBar.jsx";
import TaskCard from "./components/TaskCard.jsx";
import FocusTimerCard from "./components/FocusTimerCard.jsx";
import FocusAudioCard from "./components/FocusAudioCard.jsx";
import ProgressCard from "./components/ProgressCard.jsx";
import SpotlightBanner from "./components/SpotlightBanner.jsx";
import WeekRadarCard from "./components/WeekRadarCard.jsx";
import ManifestoGrid from "./components/ManifestoGrid.jsx";

const GROUPS = [
  { key: "overdue", title: "OVERDUE // ACTION REQUIRED", accent: "text-[#F8286A]" },
  { key: "today", title: "TODAY // ACTIVE QUEUE", accent: "text-brand-blue" },
  { key: "upcoming", title: "UPCOMING // PIPELINE", accent: "text-light-on-surface-variant" },
  { key: "completed", title: "DONE // SHIPPED", accent: "text-light-on-surface-variant" },
];

const STATUS_PRIORITY = { overdue: 0, dueSoon: 1, pending: 2, completed: 3 };

function groupOf(task) {
  if (task.completed) return "completed";
  if (isToday(task.dueDate)) return "today";
  if (isOverdue(task.dueDate)) return "overdue";
  return "upcoming";
}

function urgencyOf(task) {
  if (task.completed) return "completed";
  if (isOverdue(task.dueDate)) return "overdue";
  if (isDueSoon(task.dueDate)) return "dueSoon";
  return "pending";
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function App() {
  const {
    tasks,
    meta,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    restoreTask,
    clearCompleted,
    clearAll,
    restoreAll,
    loadSampleTasks,
    toggleTheme,
    setViewMode,
  } = useTasks();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [dayKey, setDayKey] = useState(todayStr);

  // Focus Audio Synth
  const [soundMode, setSoundMode] = useState("off");
  const [soundVol, setSoundVol] = useState(0.55);

  // Toast with optional Undo
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const confettiRef = useRef(null);
  const timerSectionRef = useRef(null);

  // Lock-In Focus Timer
  const [presetMins, setPresetMins] = useState(25);
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeTimerLabel, setActiveTimerLabel] = useState("");

  function showToast(message, undoPayload = null) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, undoPayload });
    toastTimerRef.current = setTimeout(
      () => setToast(null),
      undoPayload ? 4800 : 2600
    );
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      stopSoundscape();
    };
  }, []);

  // Day-rollover check
  useEffect(() => {
    const checkDay = () => {
      if (document.hidden) return;
      const now = todayStr();
      setDayKey((prev) => (prev === now ? prev : now));
    };
    document.addEventListener("visibilitychange", checkDay);
    const id = setInterval(checkDay, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", checkDay);
      clearInterval(id);
    };
  }, []);

  // Single interval while timer is active
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setRemainingSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Tab title sync and completion alert
  useEffect(() => {
    if (!timerRunning) {
      document.title = "StudyFlow // Homework Tracker";
      return;
    }
    if (remainingSec === 0) {
      setTimerRunning(false);
      playGentleChime();
      showToast("Sprint complete! Take a breather or check off your task.");
      return;
    }
    document.title = `${formatClock(remainingSec)} • LOCK-IN | StudyFlow`;
  }, [timerRunning, remainingSec]);

  const counts = useMemo(() => {
    let overdue = 0;
    let today = 0;
    let upcoming = 0;
    let completed = 0;
    let dueSoon = 0;

    for (const t of tasks) {
      if (t.completed) {
        completed++;
      } else {
        if (isOverdue(t.dueDate)) overdue++;
        else if (isToday(t.dueDate)) today++;
        else upcoming++;

        if (isDueSoon(t.dueDate)) dueSoon++;
      }
    }

    return {
      all: tasks.length,
      open: tasks.length - completed,
      overdue,
      today,
      upcoming,
      dueSoon,
      completed,
    };
  }, [tasks, dayKey]);

  const spotlightTask = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed);
    if (pending.length === 0) return null;
    pending.sort(
      (a, b) =>
        daysUntil(a.dueDate) - daysUntil(b.dueDate) ||
        STATUS_PRIORITY[urgencyOf(a)] - STATUS_PRIORITY[urgencyOf(b)]
    );
    return pending[0];
  }, [tasks, dayKey]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const grp = groupOf(t);
      if (filter === "overdue" && grp !== "overdue") return false;
      if (filter === "today" && grp !== "today") return false;
      if (filter === "upcoming" && grp !== "upcoming") return false;
      if (filter === "completed" && grp !== "completed") return false;
      if (selectedDate && t.dueDate !== selectedDate) return false;

      if (q) {
        const hay = `${t.subject} ${t.title} ${t.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filter, selectedDate, searchQuery, dayKey]);

  const groupedByDue = useMemo(() => {
    const byGroup = { overdue: [], today: [], upcoming: [], completed: [] };
    for (const task of filteredTasks) byGroup[groupOf(task)].push(task);

    byGroup.overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    byGroup.today.sort((a, b) => b.createdAt - a.createdAt);
    byGroup.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    byGroup.completed.sort((a, b) => b.createdAt - a.createdAt);
    return byGroup;
  }, [filteredTasks]);

  const groupedBySubject = useMemo(() => {
    const map = new Map();
    for (const task of filteredTasks) {
      if (!map.has(task.subject)) map.set(task.subject, []);
      map.get(task.subject).push(task);
    }

    const entries = Array.from(map.entries()).map(([subject, items]) => {
      const sorted = [...items].sort(
        (a, b) =>
          STATUS_PRIORITY[urgencyOf(a)] - STATUS_PRIORITY[urgencyOf(b)] ||
          daysUntil(a.dueDate) - daysUntil(b.dueDate)
      );
      const worstRank = Math.min(
        ...sorted.map((item) => STATUS_PRIORITY[urgencyOf(item)])
      );
      const doneCount = sorted.filter((i) => i.completed).length;
      return { subject, items: sorted, worstRank, doneCount };
    });

    entries.sort((a, b) => a.worstRank - b.worstRank);
    return entries;
  }, [filteredTasks]);

  function handleSoundMode(nextMode) {
    setSoundMode(nextMode);
    if (nextMode === "off") {
      stopSoundscape();
      showToast("Focus audio muted.");
    } else {
      startSoundscape(nextMode, soundVol);
      showToast(`Playing ${nextMode.toUpperCase()} focus audio.`);
    }
  }

  function handleSoundVolume(vol) {
    setSoundVol(vol);
    setSoundVolume(vol);
  }

  function handleAdd(title, subject, dueDate, notes, size) {
    addTask(title, subject, dueDate, notes, size);
    showToast(`Added to ${subject}!`);
  }

  function handleUpdate(id, updates) {
    updateTask(id, updates);
    showToast("Assignment updated!");
  }

  function handleToggle(id) {
    const res = toggleTask(id);
    if (!res) return;
    if (res.completed) {
      if (res.subjectAllDone) {
        triggerConfettiBurst(confettiRef.current);
        showToast(`All ${res.subject} shipped! +${res.xp} XP`);
      } else {
        showToast(`Shipped! +${res.xp} XP`);
      }
    }
  }

  function handleDelete(id) {
    const removed = deleteTask(id);
    if (!removed) return;
    showToast("Removed assignment.", removed);
  }

  function handleUndo() {
    if (!toast?.undoPayload) return;
    if (toast.undoPayload.kind === "batch") {
      restoreAll(toast.undoPayload.tasks);
    } else {
      restoreTask(toast.undoPayload.task, toast.undoPayload.index);
    }
    setToast(null);
    showToast("Restored!");
  }

  function handleClearCompleted() {
    const removedCount = clearCompleted();
    if (removedCount > 0) {
      showToast(`Cleared ${removedCount} completed task${removedCount === 1 ? "" : "s"}.`);
    }
  }

  function handleClearAll() {
    const snapshot = clearAll();
    if (snapshot.length > 0) {
      showToast(`Cleared ${snapshot.length} tasks.`, {
        kind: "batch",
        tasks: snapshot,
      });
    }
  }

  function handleLoadSample() {
    const added = loadSampleTasks();
    showToast(
      added > 0
        ? `Loaded ${added} sample assignments!`
        : "Sample assignments already loaded!"
    );
  }

  async function handleCopyList() {
    const openTasks = tasks.filter((t) => !t.completed);
    if (openTasks.length === 0) {
      showToast("No open homework to copy!");
      return;
    }
    const lines = openTasks.map(
      (t) => `- [${t.subject}] ${t.title} (Due ${t.dueDate})`
    );
    const text = `My Homework Queue:\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied homework list to clipboard!");
    } catch {
      showToast("Copy blocked — check browser clipboard permissions.");
    }
  }

  function handleSelectPreset(mins) {
    setTimerRunning(false);
    setPresetMins(mins);
    setRemainingSec(mins * 60);
  }

  function handleFocusTask(task) {
    const info = SIZE_INFO[task.size] ?? SIZE_INFO.normal;
    setActiveTimerLabel(`LOCKED IN: ${task.subject} — ${task.title}`);
    setPresetMins(info.mins);
    setRemainingSec(info.mins * 60);
    setTimerRunning(true);
    setMobileToolsOpen(true);
    requestAnimationFrame(() => {
      timerSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  const { weekday, dateLine } = headerDateParts();
  const isNight = meta.theme === "night";

  const filterTabs = [
    { key: "all", label: "All", count: counts.all },
    { key: "overdue", label: "Overdue", count: counts.overdue },
    { key: "today", label: "Today", count: counts.today },
    { key: "upcoming", label: "Upcoming", count: counts.upcoming },
    { key: "completed", label: "Done", count: counts.completed },
  ];

  const filterKey = filter === "all" ? null : filter;
  const visibleGroups = GROUPS.filter((g) => !filterKey || g.key === filterKey);
  const isDatabaseEmpty = tasks.length === 0;
  const hasFilteredResults = filteredTasks.length > 0;

  return (
    <div className="min-h-screen flex flex-col text-light-on-surface">
      {/* Confetti Canvas */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-50 hidden"
      />

      {/* Top Acid-Lime Announcement Ticker */}
      <div className="bg-[#0A0A0A] text-[#CEFF00] border-b-2 border-[#0A0A0A] overflow-hidden select-none">
        <div className="flex whitespace-nowrap animate-ticker py-1.5 font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase">
          <span className="px-4">
            FUELING FOCUS, ONE ASSIGNMENT AT A TIME // BUILD. CHECK. REPEAT. // ZERO MISSED DEADLINES //
          </span>
          <span className="px-4" aria-hidden="true">
            FUELING FOCUS, ONE ASSIGNMENT AT A TIME // BUILD. CHECK. REPEAT. // ZERO MISSED DEADLINES //
          </span>
        </div>
      </div>

      {/* Responsive App Shell */}
      <div className="flex-1 w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto md:px-6 flex flex-col relative">
        {/* Sticky Hardware Header */}
        <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-md border-b-2 md:border-x-2 border-light-outline px-page-margin md:px-5 pt-3.5 pb-3 flex flex-col gap-3 animate-hero-drop">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* Brand Emblem + Headline */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-sm bg-[#1801C5] border-2 border-[#0A0A0A] hard-shadow-sm flex items-center justify-center shrink-0 -rotate-3 transition-transform duration-200 hover:rotate-0"
              >
                <svg
                  className="w-5 h-5 text-[#CEFF00]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase text-brand-blue">
                  STUDYFLOW // {weekday}
                </span>
                <h1 className="font-headline text-display-lg-mobile font-bold uppercase tracking-tight text-light-on-surface truncate">
                  {dateLine}
                </h1>
              </div>
            </div>

            {/* Header Utility Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="hidden sm:inline-flex items-center rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low px-2.5 py-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums uppercase">
                  {counts.open} DUE · {counts.completed} DONE
                </span>
              </div>

              {/* Study With Sound Quick Header Widget */}
              <button
                type="button"
                aria-pressed={soundMode !== "off"}
                onClick={() =>
                  handleSoundMode(soundMode === "off" ? "brown" : "off")
                }
                title="Toggle ambient focus audio"
                className={`inline-flex items-center gap-1.5 rounded-sm border-[1.5px] border-light-outline px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                  soundMode !== "off"
                    ? "bg-[#CEFF00] text-[#0A0A0A]"
                    : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    soundMode !== "off"
                      ? "bg-[#1801C5] animate-pulse"
                      : "bg-light-on-surface-variant/50"
                  }`}
                  aria-hidden="true"
                />
                <span>{soundMode === "off" ? "Sound" : soundMode}</span>
              </button>

              <button
                type="button"
                onClick={handleLoadSample}
                title="Load sample homework"
                className="hidden sm:inline-flex items-center rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-light-on-surface hover:bg-[#CEFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                Sample Week
              </button>

              <button
                type="button"
                onClick={handleCopyList}
                title="Copy open homework list"
                className="inline-flex items-center gap-1.5 rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="13" height="13" rx="1" />
                  <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                </svg>
                <span className="hidden sm:inline">Copy</span>
              </button>

              <button
                type="button"
                aria-pressed={isNight}
                onClick={toggleTheme}
                title={isNight ? "Switch to Blueprint Light" : "Switch to Stealth Dark"}
                className="inline-flex items-center gap-1.5 rounded-sm border-[1.5px] border-light-outline bg-[#0A0A0A] text-[#CEFF00] px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase hover:bg-[#1801C5] hover:text-white transition-colors cursor-pointer"
              >
                <span>{isNight ? "Light" : "Stealth"}</span>
              </button>

              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="hidden md:inline-flex hard-btn hard-btn-lime items-center gap-1.5 rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-extrabold uppercase cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Homework</span>
              </button>
            </div>
          </div>

          {/* Mobile compact bar for Timer, Audio & Rank drawer */}
          <div className="flex lg:hidden items-center justify-between gap-2">
            <span className="sm:hidden font-mono text-mono-sm text-light-on-surface tabular-nums uppercase">
              {counts.open} DUE · {counts.completed} DONE
            </span>
            <button
              type="button"
              aria-expanded={mobileToolsOpen}
              onClick={() => setMobileToolsOpen((o) => !o)}
              className="ml-auto inline-flex items-center gap-2 rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low px-3 py-1 font-mono text-[11px] font-bold uppercase text-light-on-surface hover:bg-[#CEFF00] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              <span
                className={`w-2 h-2 ${
                  timerRunning ? "bg-[#45FFEF] animate-pulse" : "bg-[#1801C5]"
                }`}
                aria-hidden="true"
              />
              <span>
                TOOLS · {formatClock(remainingSec)} · {meta.xp} XP
              </span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileToolsOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.4}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </header>

        {/* Responsive Workspace Grid: Single Column Mobile -> 12-Col Bento PC */}
        <div className="flex-1 px-page-margin md:px-0 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Mobile / Tablet Smooth Accordion Tools Drawer */}
          <div className="lg:hidden">
            <div
              ref={timerSectionRef}
              className="accordion-grid"
              data-open={mobileToolsOpen}
            >
              <div className="accordion-inner flex flex-col gap-3 pb-1">
                <ProgressCard meta={meta} counts={counts} />
                <FocusTimerCard
                  formattedTime={formatClock(remainingSec)}
                  presetMinutes={presetMins}
                  totalSeconds={presetMins * 60}
                  remainingSeconds={remainingSec}
                  isRunning={timerRunning}
                  activeTaskLabel={activeTimerLabel}
                  onSelectPreset={handleSelectPreset}
                  onToggle={() => setTimerRunning((r) => !r)}
                  onReset={() => {
                    setTimerRunning(false);
                    setRemainingSec(presetMins * 60);
                  }}
                />
                <FocusAudioCard
                  mode={soundMode}
                  volume={soundVol}
                  onChangeMode={handleSoundMode}
                  onChangeVolume={handleSoundVolume}
                />
              </div>
            </div>
          </div>

          {/* Main Homework Board */}
          <main className="lg:col-span-8 flex flex-col gap-4 min-w-0">
            <SpotlightBanner task={spotlightTask} onFocus={handleFocusTask} />

            {/* Desktop Inline Fast-Add */}
            <QuickAddBar onAdd={handleAdd} />

            {/* 7-Day Interactive Due Radar Widget */}
            <WeekRadarCard
              tasks={tasks}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {/* Filter, Grouping & Search Controls */}
            <section
              aria-label="Filter, search, and grouping controls"
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <nav
                  aria-label="Homework filters"
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 max-w-full"
                >
                  {filterTabs.map((tab) => {
                    const isActive = filter === tab.key;
                    const isOverduePill = tab.key === "overdue";

                    let pillStyle =
                      "bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline hover:bg-light-surface-container";
                    if (isActive) {
                      pillStyle =
                        "bg-[#1801C5] text-white border-[1.5px] border-light-outline hard-shadow-sm";
                    } else if (isOverduePill) {
                      pillStyle =
                        "bg-light-error-container text-light-on-error-container border-[1.5px] border-[#F8286A] hover:bg-[#F8286A] hover:text-white";
                    }

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setFilter(tab.key)}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${pillStyle}`}
                      >
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                          <span
                            className={`tabular-nums ${
                              isActive
                                ? "text-[#CEFF00]"
                                : isOverduePill
                                ? "font-extrabold"
                                : "text-light-on-surface-variant"
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                {/* Sliding Pill Switcher: By Date vs By Class */}
                <div
                  role="group"
                  aria-label="Grouping mode"
                  className="relative grid grid-cols-2 rounded-sm bg-light-surface-container p-0.5 border-[1.5px] border-light-outline shrink-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[2px] bg-[#0A0A0A] transition-transform duration-250 ease-[cubic-bezier(0.22,1.24,0.36,1)] ${
                      meta.viewMode === "subject" ? "translate-x-full" : "translate-x-0"
                    }`}
                  />
                  <button
                    type="button"
                    aria-pressed={meta.viewMode === "due"}
                    onClick={() => setViewMode("due")}
                    className={`relative z-10 px-3 py-1 font-mono text-[11px] font-bold uppercase transition-colors duration-200 cursor-pointer ${
                      meta.viewMode === "due"
                        ? "text-[#CEFF00]"
                        : "text-light-on-surface hover:text-brand-blue"
                    }`}
                  >
                    By Date
                  </button>
                  <button
                    type="button"
                    aria-pressed={meta.viewMode === "subject"}
                    onClick={() => setViewMode("subject")}
                    className={`relative z-10 px-3 py-1 font-mono text-[11px] font-bold uppercase transition-colors duration-200 cursor-pointer ${
                      meta.viewMode === "subject"
                        ? "text-[#CEFF00]"
                        : "text-light-on-surface hover:text-brand-blue"
                    }`}
                  >
                    By Class
                  </button>
                </div>
              </div>

              {/* Search & Bulk Actions */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <svg
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <label htmlFor="search-hw" className="sr-only">
                    Search assignments
                  </label>
                  <input
                    id="search-hw"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="SEARCH CLASS, ASSIGNMENT, OR NOTES..."
                    className="w-full h-[40px] rounded-none border-2 border-light-outline bg-light-surface-container-lowest pl-9 pr-3 font-mono text-xs font-medium text-light-on-surface placeholder:text-light-on-surface-variant/65 focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
                  />
                </div>

                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="shrink-0 h-[40px] rounded-sm border-2 border-light-outline bg-light-surface-container-lowest px-3 font-mono text-[11px] font-bold uppercase text-light-on-surface hover:bg-[#F8286A] hover:text-white transition-colors cursor-pointer"
                  >
                    Clear Done
                  </button>
                )}

                {counts.all > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="shrink-0 h-[40px] rounded-sm border-2 border-light-outline bg-light-surface-container-lowest px-3 font-mono text-[11px] font-bold uppercase text-light-on-surface-variant hover:bg-[#F8286A] hover:text-white transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </section>

            {/* Empty State or Task Feed */}
            {!hasFilteredResults ? (
              <div
                key={`empty-${filter}-${meta.viewMode}-${selectedDate || "any"}`}
                className="rounded-md border-2 border-dashed border-light-outline bg-light-surface-container-lowest py-14 px-5 flex flex-col items-center justify-center text-center gap-2.5 animate-view-switch"
              >
                <div className="w-11 h-11 rounded-sm bg-[#CEFF00] border-2 border-[#0A0A0A] hard-shadow-sm flex items-center justify-center mb-1">
                  <svg
                    className="w-6 h-6 text-[#0A0A0A]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="font-headline text-headline-md font-bold uppercase text-light-on-surface">
                  {isDatabaseEmpty ? "Zero Homework Queued" : "No Matches Found"}
                </h2>
                <p className="font-mono text-xs text-light-on-surface-variant max-w-[340px]">
                  {isDatabaseEmpty
                    ? "Drop an assignment or load sample homework to test Overdue, Today, and Upcoming cards."
                    : "Switch filter tabs, clear your selected day, or reset search."}
                </p>
                {isDatabaseEmpty && (
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="hard-btn hard-btn-lime mt-2 rounded-sm px-4 py-2 font-mono text-label-sm uppercase cursor-pointer"
                  >
                    Load Sample Homework
                  </button>
                )}
                {!isDatabaseEmpty && selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(null)}
                    className="hard-btn mt-2 rounded-sm bg-light-surface-container-low px-4 py-2 font-mono text-label-sm uppercase cursor-pointer"
                  >
                    Show All Dates
                  </button>
                )}
              </div>
            ) : meta.viewMode === "due" ? (
              <div
                key={`due-${filter}-${selectedDate || "any"}`}
                className="flex flex-col gap-5 animate-view-switch"
              >
                {visibleGroups.map((g) => {
                  const items = groupedByDue[g.key];
                  if (items.length === 0) return null;

                  return (
                    <section
                      key={g.key}
                      aria-label={g.title}
                      className="flex flex-col gap-2.5"
                    >
                      {filter === "all" && (
                        <h2 className={`font-mono text-[11px] font-extrabold tracking-[0.08em] uppercase px-0.5 ${g.accent}`}>
                          {g.title}
                        </h2>
                      )}
                      <div className="flex flex-col gap-3">
                        {items.map((task, idx) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            group={g.key}
                            index={idx}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                            onUpdate={handleUpdate}
                            onFocus={handleFocusTask}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              /* Grouped by Class / Subject */
              <div
                key={`subject-${filter}-${selectedDate || "any"}`}
                className="flex flex-col gap-4 animate-view-switch"
              >
                {groupedBySubject.map(({ subject, items, doneCount }) => {
                  const pct = Math.round((doneCount / items.length) * 100);
                  const subjMeta = subjectMeta(subject);
                  return (
                    <section
                      key={subject}
                      aria-label={`${subject} assignments`}
                      className="rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-light-surface-container-low border-b-2 border-light-outline">
                        <span
                          className={`inline-flex items-center rounded-sm px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase ${subjMeta.chip}`}
                        >
                          {subject}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums uppercase">
                          {doneCount}/{items.length} DONE
                        </span>
                      </div>

                      <div
                        className="h-2 w-full bg-light-surface-container border-b border-light-outline"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full bg-[#CEFF00] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="p-3 flex flex-col gap-2.5">
                        {items.map((task, idx) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            group={groupOf(task)}
                            index={idx}
                            showSubjectPill={false}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                            onUpdate={handleUpdate}
                            onFocus={handleFocusTask}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </main>

          {/* Desktop Sticky Sidebar: Progress + Lock-In Timer + Study With Sound */}
          <div className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-24 flex-col gap-4">
            <ProgressCard meta={meta} counts={counts} />
            <FocusTimerCard
              formattedTime={formatClock(remainingSec)}
              presetMinutes={presetMins}
              totalSeconds={presetMins * 60}
              remainingSeconds={remainingSec}
              isRunning={timerRunning}
              activeTaskLabel={activeTimerLabel}
              onSelectPreset={handleSelectPreset}
              onToggle={() => setTimerRunning((r) => !r)}
              onReset={() => {
                setTimerRunning(false);
                setRemainingSec(presetMins * 60);
              }}
            />
            <FocusAudioCard
              mode={soundMode}
              volume={soundVol}
              onChangeMode={handleSoundMode}
              onChangeVolume={handleSoundVolume}
            />
          </div>
        </div>

        {/* 4-Card StudyFlow Manifesto Bento + Rotating Asterisk Marquee */}
        <div className="px-page-margin md:px-0">
          <ManifestoGrid />
        </div>

        {/* Mobile Floating Bottom Dock */}
        <div className="md:hidden fixed bottom-4 left-0 right-0 z-30 flex justify-center pointer-events-none px-4">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="hard-btn hard-btn-lime pointer-events-auto inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 font-mono text-label-lg uppercase cursor-pointer"
          >
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Homework</span>
          </button>
        </div>

        {/* Undo & Status Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-20 md:bottom-6 left-0 right-0 z-50 flex justify-center px-4"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-sm border-2 border-[#CEFF00] bg-[#0A0A0A] text-white px-4 py-2.5 hard-shadow-blue max-w-full animate-toast-in">
              <span className="font-mono text-xs font-bold uppercase truncate">
                {toast.message}
              </span>
              {toast.undoPayload && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="shrink-0 rounded-sm bg-[#CEFF00] text-[#0A0A0A] px-2.5 py-0.5 font-mono text-[11px] font-extrabold uppercase hover:bg-white transition-colors cursor-pointer"
                >
                  Undo
                </button>
              )}
            </div>
          </div>
        )}

        {sheetOpen && (
          <AddTaskSheet
            onAdd={handleAdd}
            onClose={() => setSheetOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
