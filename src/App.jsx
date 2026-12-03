import { useEffect, useMemo, useState } from "react";
import { useTasks } from "./useTasks.js";
import { isToday, isOverdue, daysUntil } from "./dates.js";
import AddTaskSheet from "./components/AddTaskSheet.jsx";
import TaskCard from "./components/TaskCard.jsx";

const GROUPS = [
  { key: "overdue", title: "Overdue", accent: "text-red-600", dot: "bg-red-500" },
  { key: "today", title: "Today", accent: "text-indigo-600", dot: "bg-indigo-500" },
  { key: "upcoming", title: "Upcoming", accent: "text-slate-700", dot: "bg-slate-400" },
  { key: "completed", title: "Completed", accent: "text-emerald-600", dot: "bg-emerald-500" },
];

function groupOf(task) {
  if (task.completed) return "completed";
  if (isToday(task.dueDate)) return "today";
  if (isOverdue(task.dueDate)) return "overdue";
  return "upcoming";
}

export default function App() {
  const { tasks, addTask, toggleTask, deleteTask, clearCompleted } = useTasks();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  // Re-render at midnight so "Today"/"Overdue" stay accurate
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const grouped = useMemo(() => {
    const byGroup = { overdue: [], today: [], upcoming: [], completed: [] };
    for (const task of tasks) byGroup[groupOf(task)].push(task);

    byGroup.overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate)); // most overdue first
    byGroup.today.sort((a, b) => b.createdAt - a.createdAt); // newest first
    byGroup.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate)); // soonest first
    byGroup.completed.sort((a, b) => b.createdAt - a.createdAt);
    return byGroup;
  }, [tasks]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      open: tasks.filter((t) => !t.completed).length,
      overdue: grouped.overdue.length,
      today: grouped.today.length,
      upcoming: grouped.upcoming.length,
      completed: grouped.completed.length,
    }),
    [tasks, grouped]
  );

  const filterKey = filter === "all" ? null : filter;
  const visibleGroups = GROUPS.filter(
    (g) => !filterKey || g.key === filterKey
  );

  const nextDue = useMemo(() => {
    const open = tasks.filter((t) => !t.completed && !isOverdue(t.dueDate));
    if (open.length === 0) return null;
    open.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return open[0];
  }, [tasks]);

  const emptyState = tasks.length === 0;

  return (
    <div className="min-h-dvh pb-28">
      {/* Header */}
      <header className="bg-indigo-600 text-white shadow-lg sticky top-0 z-40">
        <div className="mx-auto max-w-lg px-5 pt-6 pb-5">
          <h1 className="text-2xl font-extrabold tracking-tight">
            📚 Homework Tracker
          </h1>
          <p className="text-indigo-200 text-sm mt-1">
            {counts.open === 0
              ? "All caught up! 🎉"
              : `${counts.open} task${counts.open === 1 ? "" : "s"} to do${
                  counts.overdue > 0 ? ` · ${counts.overdue} overdue` : ""
                }`}
          </p>

          {/* Next-due hint */}
          {nextDue && (
            <p className="text-xs text-indigo-100 mt-1">
              Next: “{nextDue.title}” · {daysUntil(nextDue.dueDate) === 0
                ? "today"
                : daysUntil(nextDue.dueDate) === 1
                ? "tomorrow"
                : `in ${daysUntil(nextDue.dueDate)} days`}
            </p>
          )}
        </div>

        {/* Filter chips */}
        <div className="bg-indigo-600 px-5 pb-3">
          <div className="mx-auto max-w-lg flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
            {[
              { key: "all", label: "All", count: counts.all },
              { key: "overdue", label: "Overdue", count: counts.overdue },
              { key: "today", label: "Today", count: counts.today },
              { key: "upcoming", label: "Upcoming", count: counts.upcoming },
              { key: "completed", label: "Done", count: counts.completed },
            ].map((chip) => (
              <button
                key={chip.key}
                onClick={() => setFilter(chip.key)}
                className={`flex-none rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  filter === chip.key
                    ? "bg-white text-indigo-700 shadow"
                    : "bg-indigo-500/60 text-white hover:bg-indigo-500"
                }`}
              >
                {chip.label}
                {chip.count > 0 && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 text-xs ${
                      filter === chip.key
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-indigo-400 text-white"
                    }`}
                  >
                    {chip.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Task groups */}
      <main className="mx-auto max-w-lg px-5 pt-5 space-y-6">
        {emptyState && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🎯</div>
            <h2 className="text-lg font-bold text-slate-700">
              No homework yet
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Tap the + button to add your first task.
            </p>
          </div>
        )}

        {!emptyState &&
          visibleGroups.map((g) => {
            const items = grouped[g.key];
            const show = filter === "all" ? true : items.length > 0;
            if (!show) return null;
            return (
              <section key={g.key} aria-label={g.title}>
                {filter === "all" && (
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${g.dot}`} />
                    <h2 className={`font-bold text-lg ${g.accent}`}>{g.title}</h2>
                    <span className={`text-sm font-semibold ${g.accent} opacity-70`}>
                      {items.length}
                    </span>
                  </div>
                )}

                {filter !== "all" && items.length === 0 && (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    Nothing here.
                  </p>
                )}

                <div className="space-y-2.5">
                  {items.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      group={g.key}
                      onToggle={toggleTask}
                      onDelete={deleteTask}
                    />
                  ))}
                </div>

                {/* Clear completed button under the completed group */}
                {g.key === "completed" && items.length > 0 && filter === "all" && (
                  <div className="mt-3 text-center">
                    <button
                      onClick={() => {
                        if (window.confirm("Clear all completed tasks?")) clearCompleted();
                      }}
                      className="text-sm font-semibold text-slate-400 hover:text-red-500 transition"
                    >
                      Clear all completed
                    </button>
                  </div>
                )}
              </section>
            );
          })}
      </main>

      {/* Floating add button (thumb-reachable on phones) */}
      <button
        onClick={() => setSheetOpen(true)}
        aria-label="Add homework"
        className="fixed bottom-6 right-5 z-40 h-14 w-14 rounded-full bg-indigo-600 text-white text-3xl leading-none font-light shadow-xl shadow-indigo-600/40 hover:bg-indigo-700 active:scale-95 transition flex items-center justify-center"
      >
        +
      </button>

      {/* Bottom padding fix for safe area */}
      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.25s ease-out;
        }
        @media (min-width: 640px) {
          .fixed.bottom-6 { right: calc(50vw - 14rem); }
        }
      `}</style>

      {sheetOpen && (
        <AddTaskSheet
          onAdd={addTask}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </div>
  );
}
