'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useWater } from '../context/WaterContext';
import { formatMl } from '../lib/utils';

const BOTTLE_WIDTH = 280;
const BOTTLE_HEIGHT = 500;
const BOTTLE_RADIUS = 40;

export default function WaterBottle() {
  const { fillRatio, goalReached, todayTotal } = useWater();

  const fillPercent = `${Math.min(fillRatio * 100, 100)}%`;

  return (
    <div
      style={{
        position: 'relative',
        width: BOTTLE_WIDTH,
        height: BOTTLE_HEIGHT,
        borderRadius: BOTTLE_RADIUS,
        border: `2px solid ${goalReached ? 'rgba(13,231,242,0.4)' : 'rgba(255,255,255,0.08)'}`,
        background: 'rgba(9,12,21,0.5)',
        overflow: 'hidden',
        boxShadow: goalReached
          ? 'inset 0 0 40px rgba(0,0,0,0.5), 0 0 48px rgba(13,231,242,0.25)'
          : 'inset 0 0 40px rgba(0,0,0,0.5), 0 0 32px rgba(0,242,254,0.1)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      role="img"
      aria-label={`Water bottle: ${Math.round(fillRatio * 100)}% full. Today's intake: ${formatMl(todayTotal)} ml.`}
    >
      {/* Water fill — spring-animated height */}
      <motion.div
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}
        animate={{ height: fillPercent }}
        transition={{ type: 'spring', stiffness: 100, damping: 15, mass: 1 }}
      >
        {/* Wave 1 – slow, behind */}
        <div
          className="wave-slow"
          style={{
            position: 'absolute',
            top: -24,
            left: 0,
            width: '200%',
            height: 48,
            opacity: 0.7,
            zIndex: 1,
          }}
        >
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '100%' }}
          >
            <path
              d="M0 60 C300 0,300 120,600 60 C900 0,900 120,1200 60 L1200 120 L0 120 Z"
              fill="#4faafe"
            />
          </svg>
        </div>

        {/* Wave 2 – fast, front */}
        <div
          className="wave-fast"
          style={{
            position: 'absolute',
            top: -16,
            left: 0,
            width: '200%',
            height: 48,
            zIndex: 2,
          }}
        >
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '100%' }}
          >
            <defs>
              <linearGradient id="wg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0de7f2" />
                <stop offset="100%" stopColor="#4faafe" />
              </linearGradient>
            </defs>
            <path
              d="M0 60 C300 120,300 0,600 60 C900 120,900 0,1200 60 L1200 120 L0 120 Z"
              fill="url(#wg)"
            />
          </svg>
        </div>

        {/* Liquid body */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(to bottom, #4faafe, #005c97)',
            zIndex: 1,
          }}
        />
      </motion.div>

      {/* Amount text overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 30,
          pointerEvents: 'none',
        }}
        aria-live="polite"
        aria-atomic="true"
      >
        <div style={{ textAlign: 'center', textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              fontSize: '3rem',
              color: '#fff',
              lineHeight: 1,
            }}
          >
            {formatMl(todayTotal)}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 500,
              fontSize: '1.5rem',
              color: 'rgba(255,255,255,0.8)',
              marginLeft: 8,
            }}
          >
            ml
          </span>
        </div>
      </div>

      {/* Glass reflection – left strip */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          bottom: 16,
          width: 16,
          borderRadius: 9999,
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.2), transparent)',
          zIndex: 40,
          pointerEvents: 'none',
        }}
      />
      {/* Glass reflection – right strip */}
      <div
        style={{
          position: 'absolute',
          top: 32,
          right: 24,
          width: 8,
          height: 128,
          borderRadius: 9999,
          background: 'rgba(255,255,255,0.1)',
          zIndex: 40,
          pointerEvents: 'none',
          filter: 'blur(1px)',
        }}
      />
    </div>
  );
}
