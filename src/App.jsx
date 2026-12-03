import { useEffect, useMemo, useState } from "react";
import { useTasks } from "./useTasks.js";
import { daysUntil, formatHeaderDate, isOverdue, isToday } from "./dates.js";
import AddTaskSheet from "./components/AddTaskSheet.jsx";
import TaskCard from "./components/TaskCard.jsx";

const GROUPS = [
  {
    key: "overdue",
    title: "Overdue",
    accent: "text-red-600",
    dot: "bg-red-500",
    emptyText: "No overdue tasks — you're on track!",
  },
  {
    key: "today",
    title: "Today",
    accent: "text-indigo-600",
    dot: "bg-indigo-500",
    emptyText: "Nothing due today.",
  },
  {
    key: "upcoming",
    title: "Upcoming",
    accent: "text-slate-600",
    dot: "bg-slate-400",
    emptyText: "No upcoming homework scheduled.",
  },
  {
    key: "completed",
    title: "Completed",
    accent: "text-emerald-600",
    dot: "bg-emerald-500",
    emptyText: "No completed tasks yet.",
  },
];

function groupOf(task) {
  if (task.completed) return "completed";
  if (isToday(task.dueDate)) return "today";
  if (isOverdue(task.dueDate)) return "overdue";
  return "upcoming";
}

export default function App() {
  const {
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    loadSampleTasks,
  } = useTasks();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  // Re-render periodically so "Today"/"Overdue" and header date stay accurate at midnight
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

  const nextDue = useMemo(() => {
    const open = tasks.filter((t) => !t.completed && !isOverdue(t.dueDate));
    if (open.length === 0) return null;
    open.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return open[0];
  }, [tasks]);

  const headerDate = formatHeaderDate();
  const totalTasks = counts.all;
  const completedTasks = counts.completed;
  const progressRatio = totalTasks > 0 ? completedTasks / totalTasks : 0;
  const allDone = totalTasks > 0 && completedTasks === totalTasks;

  const ringRadius = 7;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const filterTabs = [
    { key: "all", label: "All", count: counts.all },
    { key: "overdue", label: "Overdue", count: counts.overdue },
    { key: "today", label: "Today", count: counts.today },
    { key: "upcoming", label: "Upcoming", count: counts.upcoming },
    { key: "completed", label: "Done", count: counts.completed },
  ];

  const filterKey = filter === "all" ? null : filter;
  const visibleGroups = GROUPS.filter(
    (g) => !filterKey || g.key === filterKey
  );

  const emptyState = tasks.length === 0;

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      {/* Centered mobile-app frame */}
      <div className="w-full max-w-md min-h-screen bg-white shadow-xl flex flex-col relative pb-28 sm:border-x sm:border-slate-200/70">
        {/* Glass sticky header */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-100 px-5 pt-5 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-indigo-600 tracking-wide">
                {headerDate}
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mt-0.5">
                Homework Tracker
              </h1>
            </div>

            {/* Progress pill */}
            <div
              aria-label={`${completedTasks} of ${totalTasks} tasks completed`}
              className={`flex-none inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                allDone
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-slate-100/90 border-slate-200/70 text-slate-700"
              }`}
            >
              <svg
                className="h-4 w-4 -rotate-90"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <circle
                  cx="10"
                  cy="10"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className={allDone ? "text-emerald-200" : "text-slate-200"}
                />
                <circle
                  cx="10"
                  cy="10"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className={`transition-all duration-300 ${
                    allDone ? "text-emerald-500" : "text-indigo-600"
                  }`}
                />
              </svg>
              <span>
                {completedTasks}/{totalTasks} done
              </span>
            </div>
          </div>

          {/* Subtle status / next-due hint */}
          {totalTasks > 0 && (
            <p className="text-xs text-slate-500 mt-1.5 truncate">
              {counts.open === 0 ? (
                <span className="font-medium text-emerald-600">
                  All caught up! Enjoy your free time.
                </span>
              ) : (
                <>
                  <span>
                    {counts.open} task{counts.open === 1 ? "" : "s"} left
                  </span>
                  {counts.overdue > 0 && (
                    <span className="text-red-600 font-medium">
                      {" "}
                      · {counts.overdue} overdue
                    </span>
                  )}
                  {nextDue && (
                    <span>
                      {" "}
                      · Next: “{nextDue.title}”{" "}
                      {daysUntil(nextDue.dueDate) === 0
                        ? "today"
                        : daysUntil(nextDue.dueDate) === 1
                        ? "tomorrow"
                        : `in ${daysUntil(nextDue.dueDate)}d`}
                    </span>
                  )}
                </>
              )}
            </p>
          )}

          {/* Horizontal scrollable segmented bar */}
          <div className="mt-3.5 -mx-1 px-1 overflow-x-auto no-scrollbar">
            <div
              role="tablist"
              aria-label="Filter homework"
              className="inline-flex min-w-full items-center gap-1 rounded-2xl bg-slate-100/90 p-1"
            >
              {filterTabs.map((tab) => {
                const isActive = filter === tab.key;
                const isOverdueTab = tab.key === "overdue" && tab.count > 0;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.key)}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5"
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/50"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
                          isOverdueTab
                            ? "bg-red-100 text-red-600"
                            : isActive
                            ? "bg-indigo-50 text-indigo-600"
                            : "bg-slate-200/80 text-slate-500"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Main task list */}
        <main className="flex-1 px-5 pt-5 space-y-6">
          {emptyState && (
            <div className="text-center py-14 px-4">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500 ring-1 ring-indigo-100">
                <svg
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-base font-bold text-slate-800">
                No homework yet
              </h2>
              <p className="text-slate-500 text-sm mt-1.5 max-w-[270px] mx-auto leading-relaxed">
                Tap Add Homework below to create a task, or try sample tasks to preview the layout.
              </p>
              <button
                type="button"
                onClick={loadSampleTasks}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/80 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 active:scale-[0.98] transition cursor-pointer"
              >
                <svg
                  className="h-3.5 w-3.5 text-indigo-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                  />
                </svg>
                Load Sample Homework
              </button>
            </div>
          )}

          {!emptyState &&
            visibleGroups.map((g) => {
              const items = grouped[g.key];
              if (filter === "all" && items.length === 0) return null;

              return (
                <section key={g.key} aria-label={g.title}>
                  {filter === "all" && (
                    <div className="flex items-center gap-2 mb-2.5 px-0.5">
                      <span className={`h-2 w-2 rounded-full ${g.dot}`} />
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider ${g.accent}`}
                      >
                        {g.title}
                      </h2>
                      <span
                        className={`text-xs font-semibold tabular-nums ${g.accent} opacity-65`}
                      >
                        {items.length}
                      </span>
                    </div>
                  )}

                  {filter !== "all" && items.length === 0 && (
                    <div className="py-14 text-center">
                      <p className="text-sm font-medium text-slate-400">
                        {g.emptyText}
                      </p>
                    </div>
                  )}

                  {items.length > 0 && (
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
                  )}

                  {g.key === "completed" && items.length > 0 && (
                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Clear all completed tasks?")) {
                            clearCompleted();
                          }
                        }}
                        className="text-xs font-semibold text-slate-400 hover:text-red-500 transition cursor-pointer"
                      >
                        Clear all completed
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
        </main>

        {/* Bottom-right pill action anchored inside max-w-md */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
          <div className="w-full max-w-md px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex justify-end">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Add homework"
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 active:scale-[0.97] transition-all cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              <span>Add Homework</span>
            </button>
          </div>
        </div>

        {sheetOpen && (
          <AddTaskSheet
            onAdd={addTask}
            onClose={() => setSheetOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
