import { useEffect, useState } from "react";

const STORAGE_KEY = "homework-tracker.tasks.v1";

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
        id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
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

  return { tasks, addTask, toggleTask, deleteTask, clearCompleted };
}
