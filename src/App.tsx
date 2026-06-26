import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Ghost, ShieldAlert } from 'lucide-react';
import { ViewType, GameSettings, GameStats } from './types';
import MainMenu from './components/MainMenu';
import OptionsMenu from './components/OptionsMenu';
import GameCanvas from './components/GameCanvas';
import LegendModal from './components/LegendModal';
import { startMusic, stopMusic, setMusicVolume, setSFXVolume } from './utils/audio';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<ViewType>('LAUNCHER');
  const [isLegendOpen, setIsLegendOpen] = useState(false);

  // Persistence Key strings
  const SETTINGS_LOCAL_KEY = 'dansai_adventure_settings_v1';
  const STATS_LOCAL_KEY = 'dansai_adventure_stats_v1';

  // Game Settings State
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_LOCAL_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Sync audio levels with synthesizer state on first load
        setMusicVolume(parsed.musicVolume ?? 0.3);
        setSFXVolume(parsed.sfxVolume ?? 0.5);
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse settings from localstorage', e);
    }
    // Default standard configuration
    return {
      keyBindings: {
        left: 'A',
        right: 'D',
        jump: 'Space',
        dash: 'Shift'
      },
      showOnScreenButtons: true,
      enableMusic: true,
      enableSFX: true,
      musicVolume: 0.3,
      sfxVolume: 0.5
    };
  });

  // Player Stats State
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_LOCAL_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse stats', e);
    }
    return {
      highScore: 0,
      amuletsCollected: 0,
      totalGames: 0
    };
  });

  // Monitor first click interaction to start background ambient music (browser policy protection)
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (settings.enableMusic && currentView !== 'GAME') {
        startMusic();
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [settings.enableMusic, currentView]);

  // Handle music state when switching tabs/views
  useEffect(() => {
    if (settings.enableMusic) {
      // In game canvas, let game loop/screen handle focus or simply keep loop playing
      startMusic();
    } else {
      stopMusic();
    }
    return () => stopMusic();
  }, [settings.enableMusic, currentView]);

  // Persist Settings
  const handleSaveSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    localStorage.setItem(SETTINGS_LOCAL_KEY, JSON.stringify(newSettings));
  };

  // Persist stats updates
  const handleUpdateStats = (newStats: GameStats) => {
    setStats(newStats);
    localStorage.setItem(STATS_LOCAL_KEY, JSON.stringify(newStats));
  };

  const handleToggleMusic = () => {
    const nextVal = !settings.enableMusic;
    const updated = { ...settings, enableMusic: nextVal };
    handleSaveSettings(updated);
    if (nextVal) {
      startMusic();
    } else {
      stopMusic();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] text-zinc-100 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans select-none">
      
      {/* 1. BACKGROUND DECORATIONS (Floating spirits and eerie red/yellow mist) */}
      <div className="absolute top-10 left-10 text-red-500/20 pointer-events-none animate-bounce" style={{ animationDuration: '4s' }}>
        <Ghost className="w-10 h-10 blur-[1px]" />
      </div>
      <div className="absolute bottom-10 right-10 text-yellow-500/20 pointer-events-none animate-bounce" style={{ animationDuration: '6s' }}>
        <Ghost className="w-12 h-12 blur-[1.5px]" />
      </div>
      <div className="absolute top-1/2 right-12 text-orange-500/10 pointer-events-none animate-pulse">
        <Sparkles className="w-8 h-8" />
      </div>

      {/* Spooky/Vibrant Header for the full App frame */}
      <header className="mb-6 text-center z-10">
        <div className="flex items-center justify-center gap-2 text-red-500 font-mono text-xs tracking-widest uppercase mb-1">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
          <span>DAN SAI CULTURAL FESTIVAL PREVIEW</span>
        </div>
      </header>

      {/* 2. MAIN TRANSITION ROUTER VIEWPORTS */}
      <main className="w-full max-w-4xl flex justify-center items-center z-10 min-h-[500px]">
        <AnimatePresence mode="wait">
          {currentView === 'LAUNCHER' && (
            <motion.div
              key="launcher"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <MainMenu
                settings={settings}
                stats={stats}
                onSelectPlay={() => setCurrentView('GAME')}
                onSelectOptions={() => setCurrentView('OPTIONS')}
                onSelectLegend={() => setIsLegendOpen(true)}
                onToggleMusic={handleToggleMusic}
              />
            </motion.div>
          )}

          {currentView === 'OPTIONS' && (
            <motion.div
              key="options"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <OptionsMenu
                settings={settings}
                onSave={handleSaveSettings}
                onBack={() => setCurrentView('LAUNCHER')}
              />
            </motion.div>
          )}

          {currentView === 'GAME' && (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full h-[600px] flex flex-col"
            >
              <GameCanvas
                settings={settings}
                stats={stats}
                onUpdateStats={handleUpdateStats}
                onExit={() => setCurrentView('LAUNCHER')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Cultural Info Footnote & Copyright of Dan Sai */}
      <footer className="mt-8 text-center text-zinc-600 text-xs font-sans tracking-wide space-y-1">
        <p>จัดทำเพื่อสืบสานและแนะนำงานประเพณีบุญหลวงและการละเล่นผีตาโขน อำเภอด่านซ้าย จังหวัดเลย</p>
        <p className="font-mono text-[10px] text-zinc-700">© 2026 Dan Sai Adventure. All Rights Reserved.</p>
      </footer>

      {/* 3. MODAL FOR LORE/LEGEND */}
      <LegendModal
        isOpen={isLegendOpen}
        onClose={() => setIsLegendOpen(false)}
      />
    </div>
  );
}
