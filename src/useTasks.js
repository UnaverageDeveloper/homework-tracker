import { useEffect, useState } from "react";
import { offsetDateStr } from "./dates.js";

const STORAGE_KEY = "homework-tracker.tasks.v1";

function makeId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => ({
      id: String(t.id ?? Math.random()),
      title: String(t.title ?? ""),
      subject: String(t.subject ?? "Other"),
      dueDate: String(t.dueDate ?? "").slice(0, 10),
      completed: Boolean(t.completed),
      createdAt: Number(t.createdAt) || Date.now(),
    }));
  } catch {
    return [];
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage full or unavailable — app still works in-memory
    }
  }, [tasks]);

  const addTask = (title, subject, dueDate) =>
    setTasks((prev) => [
      {
        id: makeId(),
        title: title.trim(),
        subject,
        dueDate,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);

  const toggleTask = (id) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

  const deleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const clearCompleted = () =>
    setTasks((prev) => prev.filter((t) => !t.completed));

  const loadSampleTasks = () => {
    const now = Date.now();
    const samples = [
      {
        id: makeId(),
        title: "Lab report: Osmosis experiment",
        subject: "Science",
        dueDate: offsetDateStr(-2),
        completed: false,
        createdAt: now - 4000,
      },
      {
        id: makeId(),
        title: "Chapter 5 quadratic equations",
        subject: "Maths",
        dueDate: offsetDateStr(0),
        completed: false,
        createdAt: now - 1000,
      },
      {
        id: makeId(),
        title: "Read Macbeth Act II & annotate",
        subject: "English",
        dueDate: offsetDateStr(0),
        completed: false,
        createdAt: now - 2000,
      },
      {
        id: makeId(),
        title: "Industrial Revolution essay outline",
        subject: "History",
        dueDate: offsetDateStr(2),
        completed: false,
        createdAt: now - 3000,
      },
      {
        id: makeId(),
        title: "Python loops & lists worksheet",
        subject: "Computers",
        dueDate: offsetDateStr(5),
        completed: false,
        createdAt: now - 5000,
      },
    ];
    setTasks((prev) => (prev.length === 0 ? samples : prev));
  };

  return { tasks, addTask, toggleTask, deleteTask, clearCompleted, loadSampleTasks };
}
