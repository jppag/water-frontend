'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { useWater } from '../context/WaterContext';
import { getLastNDates, getDayLabel, getWeekLabel, getMondayKey, sumEntries, formatMl } from '../lib/utils';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ViewMode = 'daily' | 'weekly';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

interface ChartEntry {
  label: string;
  total: number;
  isToday: boolean;
}

// Custom animated bar shape
function AnimatedBar(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  index?: number;
}) {
  const { x = 0, y = 0, width = 0, height = 0, fill, index = 0 } = props;

  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={fill}
      rx={4}
      initial={{ scaleY: 0, originY: 1 }}
      animate={{ scaleY: 1 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 20,
        delay: index * 0.05,
      }}
      style={{ transformOrigin: `${x + width / 2}px ${y + height}px` }}
    />
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'rgba(9,12,21,0.95)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '12px',
        padding: '10px 14px',
        fontFamily: 'var(--font-label)',
        fontSize: '12px',
        color: 'var(--color-text-primary)',
      }}
    >
      <p style={{ margin: '0 0 4px', color: 'var(--color-text-secondary)' }}>{label}</p>
      <p style={{ margin: 0, color: 'var(--color-accent-start)', fontWeight: 700 }}>
        {formatMl(payload[0].value)} ml
      </p>
    </div>
  );
}

export default function HistoryModal({ isOpen, onClose }: HistoryModalProps) {
  const { state } = useWater();
  const isMobile = useIsMobile();
  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Escape to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Build chart data
  const chartData = useMemo((): ChartEntry[] => {
    const todayKey = state.todayKey;

    if (viewMode === 'daily') {
      const dates = getLastNDates(7);
      return dates
        .filter((d) => state.log[d] !== undefined || d === todayKey)
        .map((dateKey) => ({
          label: getDayLabel(dateKey),
          total: sumEntries(state.log[dateKey] ?? []),
          isToday: dateKey === todayKey,
        }));
    } else {
      // Weekly: last 8 weeks
      const weekMap = new Map<string, number>();
      const weekLabelMap = new Map<string, string>();

      // Get all date keys from log + last 8 weeks
      const dates = getLastNDates(56); // 8 weeks
      for (const dateKey of dates) {
        const mondayKey = getMondayKey(dateKey);
        const existing = weekMap.get(mondayKey) ?? 0;
        const dayTotal = sumEntries(state.log[dateKey] ?? []);
        weekMap.set(mondayKey, existing + dayTotal);
        if (!weekLabelMap.has(mondayKey)) {
          weekLabelMap.set(mondayKey, getWeekLabel(dateKey));
        }
      }

      const sortedKeys = Array.from(weekMap.keys()).sort();
      const todayMondayKey = getMondayKey(todayKey);

      return sortedKeys
        .filter((k) => (weekMap.get(k) ?? 0) > 0 || k === todayMondayKey)
        .map((k) => ({
          label: weekLabelMap.get(k) ?? k,
          total: weekMap.get(k) ?? 0,
          isToday: k === todayMondayKey,
        }));
    }
  }, [state.log, state.todayKey, viewMode]);

  const modalInitial = isMobile ? { y: '100%' } : { opacity: 0, x: 20 };
  const modalAnimate = isMobile ? { y: 0 } : { opacity: 1, x: 0 };
  const modalExit = isMobile ? { y: '100%' } : { opacity: 0, x: 20 };
  const modalTransition = isMobile
    ? { type: 'spring' as const, damping: 25, stiffness: 200 }
    : { duration: 0.4, ease: 'easeOut' as const };

  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Scrim */}
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'var(--color-scrim)',
              zIndex: 50,
            }}
          />

          {/* Modal */}
          <div
            style={{
              position: 'fixed',
              zIndex: 51,
              ...(isMobile
                ? { bottom: 0, left: 0, right: 0, maxHeight: '90dvh' }
                : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '520px', maxWidth: 'calc(100vw - 32px)' }),
            }}
          >
          <motion.div
            key="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
            initial={modalInitial}
            animate={modalAnimate}
            exit={modalExit}
            transition={modalTransition}
            style={{
              borderRadius: isMobile ? '24px 24px 0 0' : '24px',
              background: 'rgba(9,12,21,0.92)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid var(--color-border)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.12) inset, 0 24px 64px rgba(0,0,0,0.6)',
            }}
          >
            {/* Drag handle (mobile) */}
            {isMobile && (
              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '12px', paddingBottom: '4px' }}>
                <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
              </div>
            )}

            <div style={{ padding: '24px', overflowY: 'auto', maxHeight: isMobile ? 'calc(90dvh - 28px)' : 'none' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h2
                  id="history-modal-title"
                  style={{
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    color: 'var(--color-text-primary)',
                    margin: 0,
                  }}
                >
                  History
                </h2>
                <button
                  onClick={onClose}
                  aria-label="Close history"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '1px solid var(--color-border)',
                    background: 'transparent',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Toggle */}
              <div
                style={{
                  display: 'flex',
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--color-border)',
                  padding: '3px',
                  marginBottom: '24px',
                  width: 'fit-content',
                }}
              >
                {(['daily', 'weekly'] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    style={{
                      padding: '6px 20px',
                      borderRadius: 'var(--radius-pill)',
                      border: 'none',
                      background: viewMode === mode
                        ? 'linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))'
                        : 'transparent',
                      color: viewMode === mode ? '#000' : 'var(--color-text-secondary)',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      minHeight: '36px',
                    }}
                    aria-pressed={viewMode === mode}
                  >
                    {mode === 'daily' ? 'Daily' : 'Weekly'}
                  </button>
                ))}
              </div>

              {/* Chart */}
              {chartData.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '40px 0',
                    color: 'var(--color-text-secondary)',
                    fontFamily: 'var(--font-label)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                  }}
                >
                  No data yet. Start logging water to see your history!
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
                    barCategoryGap="30%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{
                        fontFamily: 'var(--font-label)',
                        fontSize: 11,
                        fontWeight: 600,
                        fill: 'var(--color-text-secondary)',
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{
                        fontFamily: 'var(--font-label)',
                        fontSize: 10,
                        fill: 'var(--color-text-secondary)',
                      }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}L` : `${v}`}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    />
                    <ReferenceLine
                      y={state.config.dailyGoalMl}
                      stroke="rgba(13,231,242,0.4)"
                      strokeDasharray="4 4"
                      label={{
                        value: 'Goal',
                        position: 'insideTopRight',
                        fontFamily: 'var(--font-label)',
                        fontSize: 10,
                        fill: 'rgba(13,231,242,0.6)',
                      }}
                    />
                    <Bar
                      dataKey="total"
                      radius={[4, 4, 0, 0]}
                      shape={(props: {
                        x?: number;
                        y?: number;
                        width?: number;
                        height?: number;
                        index?: number;
                        isToday?: boolean;
                        fill?: string;
                      }) => (
                        <AnimatedBar
                          {...props}
                          fill={props.isToday ? '#0de7f2' : 'rgba(79,170,254,0.5)'}
                        />
                      )}
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.isToday ? '#0de7f2' : 'rgba(79,170,254,0.5)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}

              {/* Legend */}
              <div style={{ display: 'flex', gap: '16px', marginTop: '12px', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: '#0de7f2' }} />
                  <span style={{ fontFamily: 'var(--font-label)', fontSize: '0.65rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Today</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(79,170,254,0.5)' }} />
                  <span style={{ fontFamily: 'var(--font-label)', fontSize: '0.65rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Past days</span>
                </div>
              </div>
            </div>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(content, document.body);
}
