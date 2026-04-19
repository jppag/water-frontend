'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useWater } from '../context/WaterContext';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

export default function ConfigModal({ isOpen, onClose }: ConfigModalProps) {
  const { state, dispatch } = useWater();
  const isMobile = useIsMobile();

  const [goal, setGoal] = useState(String(state.config.dailyGoalMl));
  const [presets, setPresets] = useState<[string, string, string]>(
    state.config.presets.map(String) as [string, string, string]
  );
  const [errors, setErrors] = useState<{ goal?: string; presets?: (string | undefined)[] }>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync form values when modal opens
  useEffect(() => {
    if (isOpen) {
      setGoal(String(state.config.dailyGoalMl));
      setPresets(state.config.presets.map(String) as [string, string, string]);
      setErrors({});
    }
  }, [isOpen, state.config]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const validate = () => {
    const newErrors: { goal?: string; presets?: (string | undefined)[] } = {};
    const goalNum = Number(goal);
    if (!Number.isInteger(goalNum) || goalNum < 500 || goalNum > 5000) {
      newErrors.goal = 'Enter a whole number between 500 and 5000 ml';
    }
    const presetErrors = presets.map((p) => {
      const n = Number(p);
      if (!Number.isInteger(n) || n < 50 || n > 2000) {
        return 'Enter a whole number between 50 and 2000 ml';
      }
      return undefined;
    });
    if (presetErrors.some(Boolean)) {
      newErrors.presets = presetErrors;
    }
    return newErrors;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    dispatch({ type: 'SET_GOAL', goal: Number(goal) });
    dispatch({
      type: 'SET_PRESETS',
      presets: [Number(presets[0]), Number(presets[1]), Number(presets[2])],
    });
    onClose();
  };

  const modalInitial = isMobile ? { y: '100%' } : { opacity: 0, x: 20 };
  const modalAnimate = isMobile ? { y: 0 } : { opacity: 1, x: 0 };
  const modalExit = isMobile ? { y: '100%' } : { opacity: 0, x: 20 };
  const modalTransition = isMobile
    ? { type: 'spring' as const, damping: 25, stiffness: 200 }
    : { duration: 0.4, ease: 'easeOut' as const };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '12px',
    border: '1px solid var(--color-border)',
    background: 'rgba(255,255,255,0.04)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-ui)',
    fontSize: '16px',
    fontWeight: 500,
    outline: 'none',
  };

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
                : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '440px', maxWidth: 'calc(100vw - 32px)' }),
            }}
          >
          <motion.div
            key="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="config-modal-title"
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
              overflow: 'hidden',
            }}
          >
            {/* Drag handle (mobile) */}
            {isMobile && (
              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '12px', paddingBottom: '4px' }}>
                <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
              </div>
            )}

            <div style={{ padding: '24px', overflowY: 'auto', maxHeight: isMobile ? 'calc(90dvh - 28px)' : 'auto' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h2
                  id="config-modal-title"
                  style={{
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    color: 'var(--color-text-primary)',
                    margin: 0,
                  }}
                >
                  Settings
                </h2>
                <button
                  onClick={onClose}
                  aria-label="Close settings"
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

              {/* Daily Goal */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  htmlFor="daily-goal"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-label)',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    color: 'var(--color-text-secondary)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Daily Goal (ml)
                </label>
                <input
                  id="daily-goal"
                  type="number"
                  inputMode="numeric"
                  min={500}
                  max={5000}
                  value={goal}
                  onChange={(e) => {
                    setGoal(e.target.value);
                    setErrors((prev) => ({ ...prev, goal: undefined }));
                  }}
                  style={inputStyle}
                />
                {errors.goal && (
                  <p style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '4px', fontFamily: 'var(--font-label)' }}>
                    {errors.goal}
                  </p>
                )}
              </div>

              {/* Presets */}
              <div style={{ marginBottom: '28px' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-label)',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    color: 'var(--color-text-secondary)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: '12px',
                    marginTop: 0,
                  }}
                >
                  Quick-Add Presets (ml)
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {presets.map((val, i) => (
                    <div key={i}>
                      <label
                        htmlFor={`preset-${i}`}
                        style={{
                          display: 'block',
                          fontFamily: 'var(--font-label)',
                          fontWeight: 600,
                          fontSize: '0.65rem',
                          color: 'var(--color-text-secondary)',
                          marginBottom: '4px',
                        }}
                      >
                        Preset {i + 1}
                      </label>
                      <input
                        id={`preset-${i}`}
                        type="number"
                        inputMode="numeric"
                        min={50}
                        max={2000}
                        value={val}
                        onChange={(e) => {
                          const newPresets = [...presets] as [string, string, string];
                          newPresets[i] = e.target.value;
                          setPresets(newPresets);
                          setErrors((prev) => ({
                            ...prev,
                            presets: prev.presets?.map((err, idx) => idx === i ? undefined : err),
                          }));
                        }}
                        style={inputStyle}
                      />
                      {errors.presets?.[i] && (
                        <p style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '4px', fontFamily: 'var(--font-label)' }}>
                          {errors.presets[i]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={onClose}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: 'var(--radius-pill)',
                    border: '1px solid var(--color-border)',
                    background: 'transparent',
                    color: 'var(--color-text-secondary)',
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 600,
                    fontSize: '15px',
                    cursor: 'pointer',
                    minHeight: '48px',
                  }}
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleSave}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ opacity: 0.9 }}
                  style={{
                    flex: 2,
                    padding: '12px',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    background: 'linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))',
                    color: '#000',
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 700,
                    fontSize: '15px',
                    cursor: 'pointer',
                    minHeight: '48px',
                    boxShadow: 'var(--glow-cta)',
                  }}
                >
                  Save
                </motion.button>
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
