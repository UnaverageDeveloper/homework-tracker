// All comparisons are done on local calendar days (no time component).
function toLocalDateStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function parseLocalDate(dateStr) {
  const parts = String(dateStr || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function todayStr() {
  return toLocalDateStr(new Date());
}

export function offsetDateStr(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return toLocalDateStr(d);
}

export function nextMondayStr() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const diff = (8 - d.getDay()) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return toLocalDateStr(d);
}

export function nextFridayStr() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const diff = (5 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return toLocalDateStr(d);
}

export function headerDateParts(date = new Date()) {
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
  const dateLine = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return { weekday, dateLine };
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
  const due = parseLocalDate(dateStr);
  if (!due) return 999;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / 86400000);
}

export function isDueSoon(dateStr) {
  const d = daysUntil(dateStr);
  return d >= 0 && d <= 2;
}

export function formatDate(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) return "No date";
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatMonthDay(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) return "No date";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function dueLabel(dateStr, completed = false) {
  const days = daysUntil(dateStr);
  if (completed) {
    if (days === 0) return "Completed · Today";
    return `Completed · ${formatMonthDay(dateStr)}`;
  }
  if (days === 0) return "Due today";
  if (days === 1) return `Tomorrow · ${formatMonthDay(dateStr)}`;
  if (days === -1) return "Overdue · Yesterday";
  if (days < -1) return `Overdue · ${formatMonthDay(dateStr)}`;
  if (days <= 6) return `In ${days} days · ${formatMonthDay(dateStr)}`;
  return formatDate(dateStr);
}
