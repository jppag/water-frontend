'use client';

import React, { useState } from 'react';
import { WaterProvider } from '../context/WaterContext';
import { useWater } from '../context/WaterContext';
import WaterBottle from '../components/WaterBottle';
import PresetPill from '../components/PresetPill';
import PlusButton from '../components/PlusButton';
import NavBar from '../components/NavBar';
import ConfigModal from '../components/ConfigModal';
import CustomAmountModal from '../components/CustomAmountModal';
import HistoryModal from '../components/HistoryModal';

function Dashboard() {
  const { state } = useWater();
  const [configOpen, setConfigOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <>
      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '-10%',
            width: '50%',
            height: '50%',
            background: 'radial-gradient(circle, rgba(13,231,242,0.1) 0%, transparent 65%)',
            borderRadius: '50%',
            filter: 'blur(120px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-20%',
            right: '-10%',
            width: '60%',
            height: '60%',
            background: 'radial-gradient(circle, rgba(79,170,254,0.1) 0%, transparent 65%)',
            borderRadius: '50%',
            filter: 'blur(150px)',
          }}
        />
      </div>

      {/* Nav — fixed top-right */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          padding: '32px',
          zIndex: 50,
          display: 'flex',
          gap: '8px',
        }}
      >
        <NavBar
          onHistoryClick={() => setHistoryOpen(true)}
          onConfigClick={() => setConfigOpen(true)}
        />
      </div>

      {/* Main layout */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 16px',
          maxWidth: '480px',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          {/* Daily Goal header */}
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '1.875rem',
                color: 'var(--color-text-primary)',
                letterSpacing: '0.01em',
                margin: 0,
              }}
            >
              Daily Goal
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 500,
                fontSize: '0.9rem',
                color: 'var(--color-text-secondary)',
                marginTop: 4,
                marginBottom: 0,
              }}
            >
              {state.config.dailyGoalMl.toLocaleString()} ml
            </p>
          </div>

          {/* Bottle */}
          <div style={{ marginBottom: 64 }}>
            <WaterBottle />
          </div>

          {/* Preset pills + plus button */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              flexWrap: 'wrap',
              width: '100%',
            }}
          >
            {state.config.presets.map((amount, i) => (
              <PresetPill key={i} amount={amount} />
            ))}
            <PlusButton onClick={() => setCustomOpen(true)} />
          </div>
        </div>
      </main>

      {/* Modals */}
      <ConfigModal isOpen={configOpen} onClose={() => setConfigOpen(false)} />
      <CustomAmountModal isOpen={customOpen} onClose={() => setCustomOpen(false)} />
      <HistoryModal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
    </>
  );
}

export default function Home() {
  return (
    <WaterProvider>
      <Dashboard />
    </WaterProvider>
  );
}
