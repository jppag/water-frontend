'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

interface Particle {
  id: number;
  size: number;
  targetY: number;
  offsetX: number;
}

interface PlusButtonProps {
  onClick: () => void;
}

let particleId = 0;

export default function PlusButton({ onClick }: PlusButtonProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  const handlePress = useCallback(() => {
    onClick();

    const count = Math.floor(Math.random() * 3) + 3;
    const newParticles: Particle[] = Array.from({ length: count }, () => ({
      id: ++particleId,
      size: Math.random() * 8 + 6,
      targetY: -(Math.random() * 40 + 40),
      offsetX: (Math.random() - 0.5) * 40,
    }));

    setParticles((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id))
      );
    }, 700);
  }, [onClick]);

  return (
    <div className="relative flex items-center justify-center" style={{ flexShrink: 0 }}>
      <motion.button
        onClick={handlePress}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px 20px',
          borderRadius: 'var(--radius-pill)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          color: 'var(--color-accent-start)',
          cursor: 'pointer',
          minWidth: '52px',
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
        aria-label="Add custom amount"
      >
        <Plus size={20} />
      </motion.button>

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
