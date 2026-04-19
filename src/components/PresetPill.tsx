'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWater } from '../context/WaterContext';
import { formatMl } from '../lib/utils';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  targetY: number;
  offsetX: number;
}

interface PresetPillProps {
  amount: number;
}

let particleId = 0;

export default function PresetPill({ amount }: PresetPillProps) {
  const { dispatch } = useWater();
  const [particles, setParticles] = useState<Particle[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handlePress = useCallback(() => {
    dispatch({ type: 'ADD_WATER', amount });

    // Create 3–5 bubble particles
    const count = Math.floor(Math.random() * 3) + 3;
    const newParticles: Particle[] = Array.from({ length: count }, () => ({
      id: ++particleId,
      x: 0,
      y: 0,
      size: Math.random() * 8 + 6, // 6–14px
      targetY: -(Math.random() * 40 + 40), // -40 to -80px
      offsetX: (Math.random() - 0.5) * 40, // ±20px
    }));

    setParticles((prev) => [...prev, ...newParticles]);

    // Remove after animation completes
    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id))
      );
    }, 700);
  }, [amount, dispatch]);

  return (
    <div className="relative flex items-center justify-center">
      <motion.button
        ref={buttonRef}
        onClick={handlePress}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '12px 20px',
          borderRadius: 'var(--radius-pill)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          color: 'var(--color-text-primary)',
          fontFamily: 'var(--font-ui)',
          fontWeight: 700,
          fontSize: '15px',
          cursor: 'pointer',
          minWidth: '120px',
          minHeight: '48px',
          flexShrink: 0,
          userSelect: 'none',
          WebkitTapHighlightColor: 'transparent',
          position: 'relative',
          overflow: 'visible',
        }}
        whileHover={{
          backgroundColor: 'rgba(255,255,255,0.08)',
          borderColor: 'rgba(255,255,255,0.15)',
        }}
        aria-label={`Add ${amount} ml`}
      >
        <span style={{ color: 'var(--color-accent-start)', fontSize: '18px', lineHeight: 1 }}>+</span>
        <span>{formatMl(amount)} ml</span>
      </motion.button>

      {/* Bubble particles */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0.7, x: p.offsetX, y: 0, scale: 1 }}
            animate={{ opacity: 0, x: p.offsetX + (Math.random() - 0.5) * 20, y: p.targetY, scale: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, rgba(13,231,242,0.9), rgba(79,170,254,0.5))',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
