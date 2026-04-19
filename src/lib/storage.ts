import { WaterConfig, WaterLog, DEFAULT_CONFIG } from './types';

const CONFIG_KEY = 'dailywater_config';
const LOG_KEY = 'dailywater_log';

function safeJSONParse<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function getConfig(): WaterConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_CONFIG };
  const raw = localStorage.getItem(CONFIG_KEY);
  const parsed = safeJSONParse<Partial<WaterConfig>>(raw, {});

  const dailyGoalMl =
    typeof parsed.dailyGoalMl === 'number' && parsed.dailyGoalMl >= 500
      ? parsed.dailyGoalMl
      : DEFAULT_CONFIG.dailyGoalMl;

  const presets: [number, number, number] =
    Array.isArray(parsed.presets) &&
    parsed.presets.length === 3 &&
    parsed.presets.every((p: unknown) => typeof p === 'number' && p >= 50)
      ? (parsed.presets as [number, number, number])
      : DEFAULT_CONFIG.presets;

  return { dailyGoalMl, presets };
}

export function saveConfig(config: WaterConfig): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function getLog(): WaterLog {
  if (typeof window === 'undefined') return {};
  const raw = localStorage.getItem(LOG_KEY);
  const parsed = safeJSONParse<WaterLog>(raw, {});

  // Validate: each value must be an array of numbers
  const validated: WaterLog = {};
  for (const key in parsed) {
    if (
      Object.prototype.hasOwnProperty.call(parsed, key) &&
      Array.isArray(parsed[key]) &&
      (parsed[key] as unknown[]).every((v: unknown) => typeof v === 'number')
    ) {
      validated[key] = parsed[key] as number[];
    }
  }
  return validated;
}

export function saveLog(log: WaterLog): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOG_KEY, JSON.stringify(log));
}

export function addLogEntry(dateKey: string, amount: number): WaterLog {
  const log = getLog();
  const entries = log[dateKey] ?? [];
  const updated: WaterLog = { ...log, [dateKey]: [...entries, amount] };
  saveLog(updated);
  return updated;
}
