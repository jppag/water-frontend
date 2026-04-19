'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useWater } from '../context/WaterContext';

interface CustomAmountModalProps {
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

export default function CustomAmountModal({ isOpen, onClose }: CustomAmountModalProps) {
  const { dispatch } = useWater();
  const isMobile = useIsMobile();
  const [value, setValue] = useState('');
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setValue('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const amount = parseInt(value, 10);
  const isValid = !isNaN(amount) && amount > 0;

  const handleAdd = () => {
    if (isValid) {
      dispatch({ type: 'ADD_WATER', amount });
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isValid) handleAdd();
  };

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
                ? { bottom: 0, left: 0, right: 0 }
                : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '400px', maxWidth: 'calc(100vw - 32px)' }),
            }}
          >
            <motion.div
              key="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="custom-modal-title"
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

              <div style={{ padding: '24px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                  <h2
                    id="custom-modal-title"
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontWeight: 700,
                      fontSize: '1.25rem',
                      color: 'var(--color-text-primary)',
                      margin: 0,
                    }}
                  >
                    Custom Amount
                  </h2>
                  <button
                    onClick={onClose}
                    aria-label="Close custom amount"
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

                {/* Number input */}
                <div style={{ marginBottom: '28px' }}>
                  <div style={{ position: 'relative' }}>
                    <input
                      ref={inputRef}
                      type="number"
                      min={1}
                      max={9999}
                      step={1}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="0"
                      aria-label="Water amount in ml"
                      style={{
                        width: '100%',
                        padding: '16px 56px 16px 20px',
                        borderRadius: '16px',
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-surface)',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        color: 'var(--color-text-primary)',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: '2rem',
                        textAlign: 'center',
                        outline: 'none',
                        boxSizing: 'border-box',
                        appearance: 'textfield',
                        MozAppearance: 'textfield',
                      } as React.CSSProperties}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        right: '20px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        fontFamily: 'var(--font-label)',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        color: 'var(--color-text-secondary)',
                        letterSpacing: '0.06em',
                        pointerEvents: 'none',
                      }}
                    >
                      ml
                    </span>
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
                    onClick={handleAdd}
                    whileTap={{ scale: 0.97 }}
                    whileHover={{ opacity: isValid ? 0.9 : 1 }}
                    disabled={!isValid}
                    style={{
                      flex: 2,
                      padding: '12px',
                      borderRadius: 'var(--radius-pill)',
                      border: 'none',
                      background: isValid
                        ? 'linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))'
                        : 'rgba(255,255,255,0.1)',
                      color: isValid ? '#000' : 'var(--color-text-secondary)',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: 700,
                      fontSize: '15px',
                      cursor: isValid ? 'pointer' : 'not-allowed',
                      minHeight: '48px',
                      boxShadow: isValid ? 'var(--glow-cta)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Add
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
