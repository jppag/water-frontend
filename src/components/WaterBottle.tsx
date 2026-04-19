'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';
import { useWater } from '../context/WaterContext';
import { formatMl } from '../lib/utils';

const BOTTLE_WIDTH = 120;
const BOTTLE_HEIGHT = 280;
const WAVE_BASELINE_AMPLITUDE = 8;
const WAVE_GOAL_AMPLITUDE = 14;

export default function WaterBottle() {
  const { fillRatio, goalReached, todayTotal, state } = useWater();

  // Spring-driven fill level (0–1)
  const springFill = useSpring(fillRatio, {
    stiffness: 100,
    damping: 15,
    mass: 1,
  });

  useEffect(() => {
    springFill.set(fillRatio);
  }, [fillRatio, springFill]);

  // The fillable area: y from ~60 (top of liquid zone) to ~260 (bottom)
  const FILL_TOP = 60;
  const FILL_BOTTOM = 260;
  const FILL_HEIGHT = FILL_BOTTOM - FILL_TOP; // 200

  // Animate wave offset for scrolling effect
  const animFrameRef = useRef<number>(0);
  const wave1Ref = useRef<SVGPathElement>(null);
  const wave2Ref = useRef<SVGPathElement>(null);
  const fillRatioRef = useRef(fillRatio);
  const goalRef = useRef(goalReached);

  useEffect(() => {
    fillRatioRef.current = fillRatio;
  }, [fillRatio]);

  useEffect(() => {
    goalRef.current = goalReached;
  }, [goalReached]);

  useEffect(() => {
    let startTime: number | null = null;
    const fillHeight = FILL_HEIGHT;

    function animate(timestamp: number) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;

      const t1 = (elapsed % 4000) / 4000; // 4s cycle
      const t2 = (elapsed % 5000) / 5000; // 5s cycle opposite

      const amplitude = goalRef.current ? WAVE_GOAL_AMPLITUDE : WAVE_BASELINE_AMPLITUDE;

      // Get current spring value
      const currentFill = fillRatioRef.current;
      const yPos = FILL_BOTTOM - currentFill * fillHeight;

      // Build wave paths
      const W = BOTTLE_WIDTH;
      const buildWave = (t: number, dir: number) => {
        const offset = dir * t * W * 2;
        const a = amplitude;
        return (
          `M -${W} ${yPos} ` +
          `Q ${-W / 2 + offset} ${yPos - a} ${0 + offset} ${yPos} ` +
          `Q ${W / 2 + offset} ${yPos + a} ${W + offset} ${yPos} ` +
          `Q ${W * 1.5 + offset} ${yPos - a} ${W * 2 + offset} ${yPos} ` +
          `L ${W * 2 + offset} ${FILL_BOTTOM} L -${W} ${FILL_BOTTOM} Z`
        );
      };

      if (wave1Ref.current) wave1Ref.current.setAttribute('d', buildWave(t1, 1));
      if (wave2Ref.current) wave2Ref.current.setAttribute('d', buildWave(t2, -1));

      animFrameRef.current = requestAnimationFrame(animate);
    }

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fillColorTop = '#0de7f2';
  const fillColorBottom = '#4faafe';
  const fillOpacity = goalReached ? 0.85 : 0.65;

  return (
    <div
      className="relative flex flex-col items-center"
      role="img"
      aria-label={`Water bottle: ${Math.round(fillRatio * 100)}% full. Today's intake: ${formatMl(todayTotal)} ml of ${formatMl(state.config.dailyGoalMl)} ml goal.`}
    >
      {/* Ambient glow behind bottle */}
      {goalReached && (
        <motion.div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(13,231,242,0.25) 0%, transparent 70%)',
            filter: 'blur(20px)',
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      )}

      <motion.div
        animate={goalReached ? { filter: ['brightness(1)', 'brightness(1.2)', 'brightness(1)'] } : { filter: 'brightness(1)' }}
        transition={goalReached ? { duration: 0.4, ease: 'easeOut' } : {}}
      >
        <svg
          width={BOTTLE_WIDTH}
          height={BOTTLE_HEIGHT}
          viewBox={`0 0 ${BOTTLE_WIDTH} ${BOTTLE_HEIGHT}`}
          overflow="visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="bottle-clip">
              {/* Bottle silhouette for clipping the liquid */}
              <path d={getBottlePath()} />
            </clipPath>
            <linearGradient id="fill-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillColorTop} stopOpacity={fillOpacity} />
              <stop offset="100%" stopColor={fillColorBottom} stopOpacity={fillOpacity + 0.1} />
            </linearGradient>
            <linearGradient id="bottle-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
            </linearGradient>
          </defs>

          {/* Bottle body fill */}
          <path
            d={getBottlePath()}
            fill="url(#bottle-gradient)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1}
          />

          {/* Liquid fill clipped to bottle shape */}
          <g clipPath="url(#bottle-clip)">
            <rect
              x="0"
              y={0}
              width={BOTTLE_WIDTH}
              height={BOTTLE_HEIGHT}
              fill="url(#fill-gradient)"
            />
            {/* Wave 1 */}
            <path
              ref={wave1Ref}
              fill="rgba(13,231,242,0.3)"
            />
            {/* Wave 2 */}
            <path
              ref={wave2Ref}
              fill="rgba(79,170,254,0.2)"
            />
          </g>

          {/* Bottle outline */}
          <path
            d={getBottlePath()}
            fill="none"
            stroke={goalReached ? '#0de7f2' : 'rgba(255,255,255,0.2)'}
            strokeWidth={goalReached ? 1.5 : 1}
          />

          {/* Bottle cap */}
          <rect
            x={40}
            y={8}
            width={40}
            height={20}
            rx={6}
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth={1}
          />
        </svg>
      </motion.div>

      {/* Counter */}
      <div className="mt-6 text-center">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            fontWeight: 700,
            color: goalReached ? 'var(--color-accent-start)' : 'var(--color-text-primary)',
            lineHeight: 1,
            letterSpacing: '-0.02em',
          }}
          aria-live="polite"
          aria-atomic="true"
        >
          {formatMl(todayTotal)}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-label)',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--color-text-secondary)',
            marginTop: '4px',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          / {formatMl(state.config.dailyGoalMl)} ml
        </div>
        {goalReached && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              fontFamily: 'var(--font-label)',
              fontSize: '0.7rem',
              fontWeight: 600,
              color: 'var(--color-accent-start)',
              marginTop: '6px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            ✓ Goal Reached!
          </motion.div>
        )}
      </div>
    </div>
  );
}

function getBottlePath(): string {
  // Bottle SVG path: neck at top, body widens below
  return (
    'M 40 8 ' +        // top-left of neck (below cap)
    'L 40 28 ' +        // left side of neck
    'Q 30 40 25 55 ' + // shoulder curve left
    'L 18 255 ' +       // left body side
    'Q 18 268 30 268 ' + // bottom-left curve
    'L 90 268 ' +       // bottom
    'Q 102 268 102 255 ' + // bottom-right curve
    'L 95 55 ' +        // right body side
    'Q 90 40 80 28 ' + // shoulder curve right
    'L 80 8 Z'          // top-right of neck
  );
}
