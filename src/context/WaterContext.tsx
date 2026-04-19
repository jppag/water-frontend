'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
} from 'react';
import { AppState, Action, WaterConfig, WaterLog, DEFAULT_CONFIG } from '../lib/types';
import { getConfig, saveConfig, getLog, saveLog } from '../lib/storage';
import { getLocalDateKey, sumEntries } from '../lib/utils';

// ─── Reducer ─────────────────────────────────────────────────────────────────

function waterReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.state;

    case 'ADD_WATER': {
      const todayKey = getLocalDateKey();
      const existing = state.log[todayKey] ?? [];
      const newLog: WaterLog = {
        ...state.log,
        [todayKey]: [...existing, action.amount],
      };
      saveLog(newLog);
      return { ...state, log: newLog, todayKey };
    }

    case 'SET_GOAL': {
      const newConfig: WaterConfig = { ...state.config, dailyGoalMl: action.goal };
      saveConfig(newConfig);
      return { ...state, config: newConfig };
    }

    case 'SET_PRESETS': {
      const newConfig: WaterConfig = { ...state.config, presets: action.presets };
      saveConfig(newConfig);
      return { ...state, config: newConfig };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface WaterContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  todayTotal: number;
  fillRatio: number;
  goalReached: boolean;
}

const WaterContext = createContext<WaterContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

function buildInitialState(): AppState {
  const todayKey = getLocalDateKey();
  return {
    config: DEFAULT_CONFIG,
    log: {},
    todayKey,
  };
}

export function WaterProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(waterReducer, undefined, buildInitialState);

  // Load from localStorage on mount
  useEffect(() => {
    const config = getConfig();
    const log = getLog();
    const todayKey = getLocalDateKey();
    dispatch({
      type: 'LOAD_STATE',
      state: { config, log, todayKey },
    });
  }, []);

  // Derived values
  const todayEntries = state.log[state.todayKey] ?? [];
  const todayTotal = sumEntries(todayEntries);
  const fillRatio = Math.min(todayTotal / (state.config.dailyGoalMl || 2500), 1);
  const goalReached = todayTotal >= state.config.dailyGoalMl;

  const value: WaterContextValue = {
    state,
    dispatch,
    todayTotal,
    fillRatio,
    goalReached,
  };

  return <WaterContext.Provider value={value}>{children}</WaterContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useWater(): WaterContextValue {
  const ctx = useContext(WaterContext);
  if (!ctx) {
    throw new Error('useWater must be used within a WaterProvider');
  }
  return ctx;
}
