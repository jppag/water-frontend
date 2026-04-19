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
        {/* Top-left glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '-15%',
            width: '60vw',
            height: '60vw',
            background: 'radial-gradient(circle, rgba(13,231,242,0.06) 0%, transparent 65%)',
            borderRadius: '50%',
          }}
        />
        {/* Bottom-right glow */}
        <div
          style={{
            position: 'absolute',
            bottom: '-20%',
            right: '-15%',
            width: '55vw',
            height: '55vw',
            background: 'radial-gradient(circle, rgba(79,170,254,0.05) 0%, transparent 65%)',
            borderRadius: '50%',
          }}
        />
        {/* Center subtle glow */}
        <div
          style={{
            position: 'absolute',
            top: '40%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '40vw',
            height: '40vw',
            background: 'radial-gradient(circle, rgba(13,231,242,0.03) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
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
        {/* Nav */}
        <div style={{ width: '100%', paddingTop: '24px', paddingBottom: '8px' }}>
          <NavBar
            onHistoryClick={() => setHistoryOpen(true)}
            onConfigClick={() => setConfigOpen(true)}
          />
        </div>

        {/* Spacer */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '36px', width: '100%', paddingBottom: '40px' }}>
          {/* Bottle */}
          <WaterBottle />

          {/* Preset pills + plus button */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              gap: '10px',
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              paddingBottom: '4px',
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
