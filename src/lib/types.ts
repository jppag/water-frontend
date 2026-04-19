export interface WaterConfig {
  dailyGoalMl: number;
  presets: [number, number, number];
}

export interface WaterLog {
  [dateKey: string]: number[];
}

export interface AppState {
  config: WaterConfig;
  log: WaterLog;
  todayKey: string;
}

export type Action =
  | { type: 'ADD_WATER'; amount: number }
  | { type: 'SET_GOAL'; goal: number }
  | { type: 'SET_PRESETS'; presets: [number, number, number] }
  | { type: 'LOAD_STATE'; state: AppState };

export const DEFAULT_CONFIG: WaterConfig = {
  dailyGoalMl: 2500,
  presets: [700, 425, 300],
};
