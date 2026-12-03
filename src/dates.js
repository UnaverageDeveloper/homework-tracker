// All comparisons are done on local calendar days (no time component).
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function isToday(dateStr) {
  return dateStr === todayStr();
}

export function isOverdue(dateStr) {
  return dateStr < todayStr();
}

export function isUpcoming(dateStr) {
  return dateStr > todayStr();
}

export function daysUntil(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const due = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / 86400000);
}

export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function dueLabel(dateStr) {
  const days = daysUntil(dateStr);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days === -1) return "1 day late";
  if (days < 0) return `${-days} days late`;
  if (days <= 7) return `In ${days} days`;
  return formatDate(dateStr);
}
