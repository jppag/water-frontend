'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { History, Settings } from 'lucide-react';

interface NavBarProps {
  onHistoryClick: () => void;
  onConfigClick: () => void;
}

function IconButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      aria-label={label}
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: 'var(--color-text-secondary)',
        flexShrink: 0,
      }}
    >
      {children}
    </motion.button>
  );
}

export default function NavBar({ onHistoryClick, onConfigClick }: NavBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: '0 4px',
      }}
    >
      <IconButton onClick={onHistoryClick} label="View history">
        <History size={20} />
      </IconButton>

      {/* App title */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: '1.1rem',
          color: 'var(--color-text-primary)',
          letterSpacing: '-0.01em',
          background: 'linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        Daily Water
      </div>

      <IconButton onClick={onConfigClick} label="Open settings">
        <Settings size={20} />
      </IconButton>
    </div>
  );
}
