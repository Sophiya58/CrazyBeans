import React from 'react';
import { motion } from 'motion/react';
import { Play, Settings2, BookOpen, Volume2, VolumeX, Shield, Award, HelpCircle } from 'lucide-react';
import { GameSettings, GameStats } from '../types';
import { playClick } from '../utils/audio';

interface MainMenuProps {
  settings: GameSettings;
  stats: GameStats;
  onSelectPlay: () => void;
  onSelectOptions: () => void;
  onSelectLegend: () => void;
  onToggleMusic: () => void;
}

export default function MainMenu({
  settings,
  stats,
  onSelectPlay,
  onSelectOptions,
  onSelectLegend,
  onToggleMusic
}: MainMenuProps) {

  const handleAction = (cb: () => void) => {
    playClick();
    cb();
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-12 bg-zinc-950/40 border border-zinc-800/80 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden backdrop-blur-md">
      
      {/* Absolute positioning background glow elements */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-yellow-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Left side: Animated Logo & Title */}
      <div className="flex-1 flex flex-col items-center text-center space-y-6">
        {/* Centered Logo Frame with responsive scaling */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative group cursor-pointer w-48 h-48 md:w-56 md:h-56 flex items-center justify-center bg-black/50 border border-zinc-800/80 rounded-full p-4 overflow-hidden shadow-[0_0_25px_rgba(239,68,68,0.15)]"
        >
          {/* Pulsating back glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 via-transparent to-yellow-600/10 rounded-full animate-pulse"></div>

          <img
            src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/logo_fj2ctz.png"
            alt="Dan Sai Adventure Logo"
            onError={(e) => {
              // Try fallback in case space encoding %20 was used by Cloudinary
              e.currentTarget.src = "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/%20logo_fj2ctz.png";
            }}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain relative z-10 transition-transform duration-300 group-hover:scale-110"
          />
        </motion.div>

        {/* Title Group - Google Font Kanit */}
        <div className="space-y-1.5 z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-3xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-red-500 via-yellow-400 to-orange-500 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(239,68,68,0.2)] font-sans"
          >
            Dan Sai Adventure
          </motion.h1>
          <p className="text-zinc-400 text-xs md:text-sm font-light tracking-wide font-sans">
            การผจญภัยผีตาโขนด่านซ้าย เมืองเลย ยามราตรี
          </p>
        </div>
      </div>

      {/* Right side: Interactive Menu Interface */}
      <div className="w-full md:w-80 flex flex-col justify-center space-y-6 z-10">
        
        {/* Stats and controller quick review summary */}
        <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-500" />
            <div className="flex flex-col">
              <span className="text-zinc-500 font-sans">สถิติสูงสุด:</span>
              <span className="text-white font-bold font-mono text-sm">{stats.highScore} เมตร</span>
            </div>
          </div>
          <div className="border-l border-zinc-800 pl-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-red-500" />
            <div className="flex flex-col">
              <span className="text-zinc-500 font-sans">เครื่องรางสะสม:</span>
              <span className="text-white font-bold font-mono text-sm">{stats.amuletsCollected}</span>
            </div>
          </div>
        </div>

        {/* Action Button Navigation List */}
        <div className="space-y-3">
          {/* Start Game */}
          <button
            id="menu-play-btn"
            onClick={() => handleAction(onSelectPlay)}
            className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 hover:from-red-500 hover:via-orange-500 hover:to-yellow-500 text-white font-bold text-base transition-all duration-300 shadow-lg shadow-red-950/20 hover:shadow-red-800/40 transform hover:scale-[1.02] flex items-center justify-center gap-2.5 font-sans"
          >
            <Play className="w-5 h-5 fill-white text-white" />
            <span>เข้าเล่นเกมผจญภัย</span>
          </button>

          {/* Options / Control Bindings */}
          <button
            id="menu-options-btn"
            onClick={() => handleAction(onSelectOptions)}
            className="w-full py-3.5 px-5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-yellow-400 hover:text-yellow-300 font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2.5 font-sans"
          >
            <Settings2 className="w-4 h-4" />
            <span>ตั้งค่าการควบคุม & การบังคับ</span>
          </button>

          {/* Lore/History */}
          <button
            id="menu-legend-btn"
            onClick={() => handleAction(onSelectLegend)}
            className="w-full py-3.5 px-5 rounded-2xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-2.5 font-sans"
          >
            <BookOpen className="w-4 h-4 text-red-400" />
            <span>เปิดอ่านตำนานผีตาโขน</span>
          </button>
        </div>

        {/* Footer controls & Ambient sound toggles */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-900 text-xs text-zinc-500 font-sans">
          <div className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-zinc-600" />
            <span>ควบคุม: {settings.keyBindings.left}/{settings.keyBindings.right} เคลื่อนที่</span>
          </div>
          
          <button
            id="menu-audio-toggle"
            onClick={onToggleMusic}
            className="p-2 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white transition flex items-center gap-1"
          >
            {settings.enableMusic ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px]">เปิดเพลง</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-zinc-600" />
                <span className="text-[10px]">ปิดเพลง</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
