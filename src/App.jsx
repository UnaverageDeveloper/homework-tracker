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
import AddTaskSheet from "./components/AddTaskSheet.jsx";
import QuickAddBar from "./components/QuickAddBar.jsx";
import TaskCard from "./components/TaskCard.jsx";
import FocusTimerCard from "./components/FocusTimerCard.jsx";
import ProgressCard from "./components/ProgressCard.jsx";
import SpotlightBanner from "./components/SpotlightBanner.jsx";

const GROUPS = [
  { key: "overdue", title: "Overdue", accent: "text-light-on-error-container" },
  { key: "today", title: "Today", accent: "text-light-on-surface-variant" },
  { key: "upcoming", title: "Upcoming", accent: "text-light-on-surface-variant" },
  { key: "completed", title: "Done", accent: "text-light-on-surface-variant" },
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
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [dayKey, setDayKey] = useState(todayStr);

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
    };
  }, []);

  // Day-rollover check without redundant re-renders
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
      document.title = "StudyFlow — Homework Tracker";
      return;
    }
    if (remainingSec === 0) {
      setTimerRunning(false);
      playGentleChime();
      showToast("Time is up! Take a breather or check off your task.");
      return;
    }
    document.title = `${formatClock(remainingSec)} • Lock-In | StudyFlow`;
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

  // Spotlight: single highest-urgency pending task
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

  // Search + filter
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const grp = groupOf(t);
      if (filter === "overdue" && grp !== "overdue") return false;
      if (filter === "today" && grp !== "today") return false;
      if (filter === "upcoming" && grp !== "upcoming") return false;
      if (filter === "completed" && grp !== "completed") return false;

      if (q) {
        const hay = `${t.subject} ${t.title} ${t.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery, dayKey]);

  // Group chronologically by due date bucket
  const groupedByDue = useMemo(() => {
    const byGroup = { overdue: [], today: [], upcoming: [], completed: [] };
    for (const task of filteredTasks) byGroup[groupOf(task)].push(task);

    byGroup.overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    byGroup.today.sort((a, b) => b.createdAt - a.createdAt);
    byGroup.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    byGroup.completed.sort((a, b) => b.createdAt - a.createdAt);
    return byGroup;
  }, [filteredTasks]);

  // Group by Subject / Class with urgency sort and completion progress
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

  // Handlers
  function handleAdd(title, subject, dueDate, notes, size) {
    addTask(title, subject, dueDate, notes, size);
    showToast(`Added to ${subject}!`);
  }

  function handleUpdate(id, updates) {
    updateTask(id, updates);
    showToast("Updated assignment!");
  }

  function handleToggle(id) {
    const res = toggleTask(id);
    if (!res) return;
    if (res.completed) {
      if (res.subjectAllDone) {
        triggerConfettiBurst(confettiRef.current);
        showToast(`All ${res.subject} done! +${res.xp} XP`);
      } else {
        showToast(`Nice! +${res.xp} XP`);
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
    showToast("Brought it right back!");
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
        ? `Loaded ${added} sample homework tasks!`
        : "Sample homework already loaded!"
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
    const text = `My Homework List:\n${lines.join("\n")}`;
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
    setActiveTimerLabel(`Locked in: ${task.subject} — ${task.title}`);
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
    <div className="min-h-screen bg-light-surface-container-low text-light-on-surface transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
      {/* Confetti Canvas (reduced-motion safe, hidden when idle) */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-50 hidden"
      />

      {/* Responsive Frame: Centered mobile column (< md) -> Adaptive Bento Workspace (md / lg) */}
      <div className="min-h-screen max-w-md md:max-w-3xl lg:max-w-5xl mx-auto bg-light-surface md:bg-transparent md:px-6 flex flex-col relative transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
        {/* Sticky Adaptive Header */}
        <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant md:rounded-b-xl md:border-x md:px-6 px-page-margin pt-4 pb-3 flex flex-col gap-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-body text-label-sm text-light-primary">
                {weekday} · StudyFlow
              </span>
              <h1 className="font-headline text-display-lg-mobile text-light-on-surface truncate">
                {dateLine}
              </h1>
            </div>

            {/* Header Utility Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="hidden sm:inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {counts.open} due · {counts.completed} done
                </span>
              </div>

              <button
                type="button"
                onClick={handleLoadSample}
                title="Load sample homework"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-body text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
              >
                Sample Week
              </button>

              <button
                type="button"
                onClick={handleCopyList}
                title="Copy open homework list"
                className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-body text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span className="hidden sm:inline">Copy List</span>
              </button>

              <button
                type="button"
                aria-pressed={isNight}
                onClick={toggleTheme}
                title={isNight ? "Switch to Paper mode" : "Switch to Night mode"}
                className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-body text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
              >
                {isNight ? (
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
                <span>{isNight ? "Paper" : "Night"}</span>
              </button>

              {/* Desktop modal trigger button */}
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-body text-label-sm hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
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

          {/* Mobile compact bar for Timer & Rank toggle */}
          <div className="flex lg:hidden items-center justify-between gap-2">
            <span className="sm:hidden font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {counts.open} due · {counts.completed} done
            </span>
            <button
              type="button"
              aria-expanded={mobileToolsOpen}
              onClick={() => setMobileToolsOpen((o) => !o)}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1 font-mono text-mono-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  timerRunning ? "bg-success animate-pulse" : "bg-light-primary"
                }`}
                aria-hidden="true"
              />
              <span>
                Timer {formatClock(remainingSec)} · {meta.xp} XP
              </span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileToolsOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </header>

        {/* Responsive Workspace Grid: Single-Column on Mobile -> 2-Column Bento on PC */}
        <div className="flex-1 px-page-margin md:px-0 py-4 pb-28 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Mobile / Tablet Smooth Accordion Timer & Progress Drawer */}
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
              </div>
            </div>
          </div>

          {/* Left / Main Assignment Workspace */}
          <main className="lg:col-span-8 flex flex-col gap-4 min-w-0">
            <SpotlightBanner task={spotlightTask} onFocus={handleFocusTask} />

            {/* Desktop Inline Fast-Add Bar */}
            <QuickAddBar onAdd={handleAdd} />

            {/* Unified Filter, Search & View Mode Toolbar */}
            <section
              aria-label="Filter, search, and grouping controls"
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <nav
                  aria-label="Homework filters"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 max-w-full"
                >
                  {filterTabs.map((tab) => {
                    const isActive = filter === tab.key;
                    const isOverduePill = tab.key === "overdue";

                    let pillStyle =
                      "bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:ring-light-primary";
                    if (isActive) {
                      pillStyle =
                        "bg-light-on-surface text-light-surface-container-lowest border border-transparent focus-visible:ring-light-primary";
                    } else if (isOverduePill) {
                      pillStyle =
                        "bg-light-error-container text-light-on-error-container border border-light-overdue-border hover:opacity-90 focus-visible:ring-light-error";
                    }

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setFilter(tab.key)}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-body text-label-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 active:scale-[0.96] cursor-pointer ${pillStyle}`}
                      >
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                          <span
                            className={`font-mono text-mono-sm tabular-nums ${
                              isActive
                                ? "text-light-surface-container-lowest/80"
                                : isOverduePill
                                ? "text-light-on-error-container"
                                : "text-light-outline"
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
                  className="relative grid grid-cols-2 rounded-full bg-light-surface-container p-0.5 border border-light-outline-variant shrink-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-light-surface-container-lowest shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      meta.viewMode === "subject" ? "translate-x-full" : "translate-x-0"
                    }`}
                  />
                  <button
                    type="button"
                    aria-pressed={meta.viewMode === "due"}
                    onClick={() => setViewMode("due")}
                    className={`relative z-10 rounded-full px-3.5 py-1 font-body text-label-sm transition-colors duration-200 cursor-pointer ${
                      meta.viewMode === "due"
                        ? "text-light-on-surface"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    By Date
                  </button>
                  <button
                    type="button"
                    aria-pressed={meta.viewMode === "subject"}
                    onClick={() => setViewMode("subject")}
                    className={`relative z-10 rounded-full px-3.5 py-1 font-body text-label-sm transition-colors duration-200 cursor-pointer ${
                      meta.viewMode === "subject"
                        ? "text-light-on-surface"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    By Class
                  </button>
                </div>
              </div>

              {/* Search & Clear Done Row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <svg
                    className="w-4 h-4 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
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
                    placeholder="Search class, assignment, or notes..."
                    className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-label-sm text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container hover:border-light-overdue-border transition-colors cursor-pointer"
                  >
                    Clear Done
                  </button>
                )}

                {counts.all > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-label-sm text-light-outline hover:bg-light-error-container hover:text-light-on-error-container hover:border-light-overdue-border transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </section>

            {/* Empty State or Smoothly Transitioning Task Feed */}
            {!hasFilteredResults ? (
              <div
                key={`empty-${filter}-${meta.viewMode}`}
                className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest py-14 px-5 flex flex-col items-center justify-center text-center gap-2 animate-view-switch"
              >
                <svg
                  className="w-9 h-9 text-light-outline mb-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <p className="font-body text-title-md text-light-on-surface">
                  {isDatabaseEmpty ? "No homework yet" : "Nothing matches this view"}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-[320px]">
                  {isDatabaseEmpty
                    ? "Add an assignment or load sample homework to preview Today, Overdue, and Upcoming tasks."
                    : "Try switching filters or clearing your search query."}
                </p>
                {isDatabaseEmpty && (
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 font-body text-label-sm text-light-on-surface-variant transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.97] cursor-pointer"
                  >
                    Load Sample Homework
                  </button>
                )}
              </div>
            ) : meta.viewMode === "due" ? (
              <div
                key={`due-${filter}`}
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
                        <h2 className={`font-body text-label-sm px-0.5 ${g.accent}`}>
                          {g.title}
                        </h2>
                      )}
                      <div className="flex flex-col gap-2.5">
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
              /* Grouped by Class / Subject with per-subject progress bars */
              <div
                key={`subject-${filter}`}
                className="flex flex-col gap-4 animate-view-switch"
              >
                {groupedBySubject.map(({ subject, items, doneCount }) => {
                  const pct = Math.round((doneCount / items.length) * 100);
                  const subjMeta = subjectMeta(subject);
                  return (
                    <section
                      key={subject}
                      aria-label={`${subject} assignments`}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden transition-colors duration-300"
                    >
                      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant transition-colors duration-300">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-0.5 font-body text-label-sm ${subjMeta.chip}`}
                        >
                          {subject}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {doneCount}/{items.length} done
                        </span>
                      </div>

                      <div
                        className="h-1 w-full bg-light-surface-container"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full bg-success transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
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

          {/* Desktop Right Sticky Sidebar (Progress/XP + Lock-In Timer) */}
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
          </div>
        </div>

        {/* Mobile Floating Bottom Dock: '+ Add Homework' Pill CTA */}
        <div className="md:hidden fixed bottom-5 left-0 right-0 z-30 flex justify-center pointer-events-none px-page-margin">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 shadow-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-primary-container hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
          >
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span className="font-body text-label-lg">Add Homework</span>
          </button>
        </div>

        {/* Undo & Status Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-20 md:bottom-6 left-0 right-0 z-50 flex justify-center px-4"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-light-on-surface text-light-surface-container-lowest px-4 py-2.5 shadow-lg max-w-full animate-toast-in">
              <span className="font-body text-label-sm truncate">
                {toast.message}
              </span>
              {toast.undoPayload && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-3 py-0.5 font-body text-label-sm hover:bg-light-primary-container transition-all duration-200 active:scale-95 cursor-pointer"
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
