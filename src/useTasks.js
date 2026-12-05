import { useEffect, useState } from "react";
import { offsetDateStr, todayStr } from "./dates.js";

const STORAGE_TASKS_KEY = "homework-tracker.tasks.v1";
const STORAGE_META_KEY = "homework-tracker.meta.v1";

export const SIZE_INFO = {
  quick: { label: "Quick ~10m", mins: 15, xp: 15 },
  normal: { label: "Standard ~25m", mins: 25, xp: 25 },
  big: { label: "Deep Work", mins: 25, xp: 50 },
};

export const RANKS = [
  { min: 0, title: "Starter" },
  { min: 100, title: "Focused" },
  { min: 250, title: "Scholar" },
  { min: 500, title: "Honor Roll" },
  { min: 900, title: "Valedictorian" },
];

export function getRankInfo(xp) {
  let current = RANKS[0];
  let next = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].min) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

function makeId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
}

function readTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => ({
      id: String(t.id ?? Math.random()),
      title: String(t.title ?? ""),
      notes: t.notes ? String(t.notes) : "",
      subject: String(t.subject ?? "Other"),
      dueDate: String(t.dueDate ?? "").slice(0, 10),
      size: SIZE_INFO[t.size] ? t.size : "normal",
      completed: Boolean(t.completed),
      createdAt: Number(t.createdAt) || Date.now(),
    }));
  } catch {
    return [];
  }
}

const DEFAULT_META = {
  xp: 0,
  streak: 0,
  lastActiveDay: "",
  theme: "paper",
  viewMode: "due", // "due" | "subject"
};

function readMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_META_KEY);
    if (!raw) return DEFAULT_META;
    const parsed = JSON.parse(raw);
    return {
      xp: Math.max(0, Number(parsed.xp) || 0),
      streak: Math.max(0, Number(parsed.streak) || 0),
      lastActiveDay: String(parsed.lastActiveDay ?? ""),
      theme: parsed.theme === "night" ? "night" : "paper",
      viewMode: parsed.viewMode === "subject" ? "subject" : "due",
    };
  } catch {
    return DEFAULT_META;
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState(readTasks);
  const [meta, setMeta] = useState(readMeta);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
    } catch {
      // Storage full or unavailable — app still works in-memory
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage failures
    }
    const isNight = meta.theme === "night";
    document.documentElement.setAttribute("data-theme", isNight ? "night" : "paper");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", isNight ? "#1C1917" : "#FAF9F6");
  }, [meta]);

  const addTask = (title, subject, dueDate, notes = "", size = "normal") =>
    setTasks((prev) => [
      {
        id: makeId(),
        title: title.trim(),
        notes: String(notes ?? "").trim(),
        subject,
        dueDate,
        size: SIZE_INFO[size] ? size : "normal",
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);

  const updateTask = (id, updates) =>
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              title:
                updates.title !== undefined ? updates.title.trim() : t.title,
              notes:
                updates.notes !== undefined
                  ? String(updates.notes).trim()
                  : t.notes,
              size:
                updates.size && SIZE_INFO[updates.size] ? updates.size : t.size,
            }
          : t
      )
    );

  const toggleTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return null;

    const nextDone = !target.completed;
    const reward = (SIZE_INFO[target.size] ?? SIZE_INFO.normal).xp;

    const updatedTasks = tasks.map((t) =>
      t.id === id ? { ...t, completed: nextDone } : t
    );
    setTasks(updatedTasks);

    setMeta((prev) => {
      let nextStreak = prev.streak;
      let nextDay = prev.lastActiveDay;
      if (nextDone) {
        const today = todayStr();
        if (prev.lastActiveDay !== today) {
          nextStreak = prev.lastActiveDay === offsetDateStr(-1) ? prev.streak + 1 : 1;
          nextDay = today;
        }
      }
      return {
        ...prev,
        xp: nextDone ? prev.xp + reward : Math.max(0, prev.xp - reward),
        streak: nextStreak,
        lastActiveDay: nextDay,
      };
    });

    const subjectGroup = updatedTasks.filter(
      (t) => t.subject === target.subject
    );
    const subjectAllDone =
      nextDone &&
      subjectGroup.length > 0 &&
      subjectGroup.every((t) => t.completed);

    return {
      completed: nextDone,
      xp: reward,
      subject: target.subject,
      subjectAllDone,
    };
  };

  const deleteTask = (id) => {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const removed = tasks[idx];
    setTasks((prev) => prev.filter((t) => t.id !== id));
    return { task: removed, index: idx };
  };

  const restoreTask = (task, index) => {
    if (!task) return;
    setTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      const copy = [...prev];
      const insertAt = Math.min(Math.max(0, index ?? 0), copy.length);
      copy.splice(insertAt, 0, task);
      return copy;
    });
  };

  const clearCompleted = () => {
    const removedCount = tasks.filter((t) => t.completed).length;
    setTasks((prev) => prev.filter((t) => !t.completed));
    return removedCount;
  };

  const clearAll = () => {
    const snapshot = [...tasks];
    setTasks([]);
    return snapshot;
  };

  const restoreAll = (snapshot) => {
    if (!Array.isArray(snapshot) || snapshot.length === 0) return;
    setTasks(snapshot);
  };

  const loadSampleTasks = () => {
    const now = Date.now();
    const samples = [
      {
        id: makeId(),
        title: "Chemistry Lab Report: Titration",
        notes: "Upload molarity calculations & error analysis",
        subject: "Science",
        dueDate: offsetDateStr(-1),
        size: "big",
        completed: false,
        createdAt: now - 6000,
      },
      {
        id: makeId(),
        title: "AP Calculus Ch. 4 Problem Set",
        notes: "Exercises 1–18 odd, show all integration steps",
        subject: "Math",
        dueDate: offsetDateStr(-2),
        size: "normal",
        completed: false,
        createdAt: now - 7000,
      },
      {
        id: makeId(),
        title: "Hamlet Act III Essay Outline",
        notes: "Thesis statement + 3 annotated textual quotes",
        subject: "English",
        dueDate: offsetDateStr(0),
        size: "normal",
        completed: false,
        createdAt: now - 1000,
      },
      {
        id: makeId(),
        title: "Physics Waves Worksheet",
        notes: "Complete wavelength table on p. 42",
        subject: "Science",
        dueDate: offsetDateStr(0),
        size: "quick",
        completed: false,
        createdAt: now - 2000,
      },
      {
        id: makeId(),
        title: "Linear Algebra Proof Practice",
        notes: "Review eigenvalues & eigenvectors handout",
        subject: "Math",
        dueDate: offsetDateStr(1),
        size: "normal",
        completed: false,
        createdAt: now - 3000,
      },
      {
        id: makeId(),
        title: "World History Primary Source Brief",
        notes: "Compare 2 industrial-era diary excerpts",
        subject: "History",
        dueDate: offsetDateStr(4),
        size: "quick",
        completed: false,
        createdAt: now - 4000,
      },
      {
        id: makeId(),
        title: "Trigonometry Identities Quiz Prep",
        notes: "Completed 12 practice problems",
        subject: "Math",
        dueDate: offsetDateStr(0),
        size: "quick",
        completed: true,
        createdAt: now - 5000,
      },
    ];
    const existingKeys = new Set(tasks.map((t) => `${t.title}::${t.dueDate}`));
    const fresh = samples.filter((s) => !existingKeys.has(`${s.title}::${s.dueDate}`));
    if (fresh.length === 0) return 0;
    setTasks((prev) => [...fresh, ...prev]);
    return fresh.length;
  };

  const toggleTheme = () =>
    setMeta((prev) => ({
      ...prev,
      theme: prev.theme === "night" ? "paper" : "night",
    }));

  const setViewMode = (viewMode) =>
    setMeta((prev) => ({
      ...prev,
      viewMode: viewMode === "subject" ? "subject" : "due",
    }));

  return {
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
  };
}
