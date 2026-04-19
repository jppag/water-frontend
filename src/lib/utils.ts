/**
 * Returns today's date key in "YYYY-MM-DD" format using local time,
 * not UTC, to avoid midnight timezone drift.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Sum all entries for a given date key.
 */
export function sumEntries(entries: number[]): number {
  return entries.reduce((sum, n) => sum + n, 0);
}

/**
 * Clamp a number between min and max (inclusive).
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Format ml value for display (e.g. 1200 → "1,200").
 */
export function formatMl(ml: number): string {
  return ml.toLocaleString('en-US');
}

/**
 * Get last N dates as "YYYY-MM-DD" strings (today is index 0).
 */
export function getLastNDates(n: number): string[] {
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(getLocalDateKey(d));
  }
  return dates;
}

/**
 * Get short day label from a date key (e.g. "Mon").
 */
export function getDayLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Get week label from a date key (e.g. "Apr 14").
 */
export function getWeekLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get the Monday of the week containing the given date key.
 */
export function getMondayKey(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay(); // 0 = Sunday
  const diff = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
  date.setDate(date.getDate() + diff);
  return getLocalDateKey(date);
}
