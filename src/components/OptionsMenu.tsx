import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Keyboard, Radio, RotateCcw, ArrowLeft, Smartphone, Gamepad2 } from 'lucide-react';
import { GameSettings, KeyBindings } from '../types';
import { playClick, setMusicVolume, setSFXVolume } from '../utils/audio';

interface OptionsMenuProps {
  settings: GameSettings;
  onSave: (settings: GameSettings) => void;
  onBack: () => void;
}

export default function OptionsMenu({ settings, onSave, onBack }: OptionsMenuProps) {
  const [currentSettings, setCurrentSettings] = useState<GameSettings>({ ...settings });
  const [bindingKey, setBindingKey] = useState<keyof KeyBindings | null>(null);

  // Keyboard capture for binding keys
  useEffect(() => {
    if (!bindingKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      let keyName = e.key;
      
      // Normalize key labels
      if (keyName === ' ') keyName = 'Space';
      if (keyName === 'ArrowLeft') keyName = '←';
      if (keyName === 'ArrowRight') keyName = '→';
      if (keyName === 'ArrowUp') keyName = '↑';
      if (keyName === 'ArrowDown') keyName = '↓';
      
      const updatedBindings = {
        ...currentSettings.keyBindings,
        [bindingKey]: keyName
      };

      const updatedSettings = {
        ...currentSettings,
        keyBindings: updatedBindings
      };

      setCurrentSettings(updatedSettings);
      onSave(updatedSettings);
      setBindingKey(null);
      playClick();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bindingKey, currentSettings, onSave]);

  const toggleMusic = () => {
    playClick();
    const nextVal = !currentSettings.enableMusic;
    const updated = { ...currentSettings, enableMusic: nextVal };
    setCurrentSettings(updated);
    onSave(updated);
  };

  const toggleSFX = () => {
    const nextVal = !currentSettings.enableSFX;
    const updated = { ...currentSettings, enableSFX: nextVal };
    setCurrentSettings(updated);
    onSave(updated);
    if (nextVal) {
      setTimeout(() => playClick(), 50);
    }
  };

  const handleMusicVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    const updated = { ...currentSettings, musicVolume: vol };
    setCurrentSettings(updated);
    onSave(updated);
    setMusicVolume(vol);
  };

  const handleSFXVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    const updated = { ...currentSettings, sfxVolume: vol };
    setCurrentSettings(updated);
    onSave(updated);
    setSFXVolume(vol);
  };

  const toggleOnScreenButtons = () => {
    playClick();
    const nextVal = !currentSettings.showOnScreenButtons;
    const updated = { ...currentSettings, showOnScreenButtons: nextVal };
    setCurrentSettings(updated);
    onSave(updated);
  };

  const handleResetDefaults = () => {
    playClick();
    const defaultSettings: GameSettings = {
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
    setCurrentSettings(defaultSettings);
    onSave(defaultSettings);
    setMusicVolume(0.3);
    setSFXVolume(0.5);
  };

  const handleBack = () => {
    playClick();
    onBack();
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Visual highlights */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-600/10 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl pointer-events-none"></div>

      {/* Title */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-yellow-500 animate-pulse" />
          <h2 className="text-2xl font-bold text-white tracking-wide font-sans">
            ตั้งค่าการบังคับ & ตัวเลือก
          </h2>
        </div>
        <button
          id="back-menu-top-btn"
          onClick={handleBack}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ย้อนกลับ
        </button>
      </div>

      <div className="space-y-6">
        {/* Section 1: Keyboard Customization */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-red-500 font-semibold mb-1">
            <Keyboard className="w-4 h-4" />
            <span>ปรับแต่งปุ่มบังคับตัวละคร (คีย์บอร์ด)</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'เคลื่อนที่ซ้าย (Left)', key: 'left' as keyof KeyBindings, desc: 'เดินไปทางซ้าย' },
              { label: 'เคลื่อนที่ขวา (Right)', key: 'right' as keyof KeyBindings, desc: 'เดินไปทางขวา' },
              { label: 'กระโดด (Jump)', key: 'jump' as keyof KeyBindings, desc: 'กระโดดข้ามสิ่งกีดขวาง' },
              { label: 'พุ่งตัว (Dash)', key: 'dash' as keyof KeyBindings, desc: 'พุ่งไปข้างหน้าอย่างรวดเร็ว' },
            ].map((item) => (
              <div key={item.key} className="bg-zinc-900/60 border border-zinc-800/80 p-3 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="text-xs text-zinc-400">{item.label}</div>
                  <div className="text-[10px] text-zinc-500 mb-2">{item.desc}</div>
                </div>
                <button
                  id={`bind-btn-${item.key}`}
                  onClick={() => {
                    playClick();
                    setBindingKey(item.key);
                  }}
                  className={`w-full py-2 px-3 rounded-lg text-sm font-semibold transition ${
                    bindingKey === item.key
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-zinc-800 text-yellow-400 hover:bg-zinc-750 hover:text-yellow-300'
                  }`}
                >
                  {bindingKey === item.key ? 'กดปุ่มที่ต้องการ...' : currentSettings.keyBindings[item.key]}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: On-screen buttons layout (Touch controls) */}
        <div className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5 text-yellow-500" />
            <div>
              <div className="text-sm font-semibold text-white">แสดงปุ่มบังคับบนหน้าจอสีดำ</div>
              <div className="text-xs text-zinc-400">ปุ่มแบบสัมผัส (Virtual Controls) สำหรับหน้าจอสัมผัส/ทดสอบ</div>
            </div>
          </div>
          <button
            id="toggle-onscreen-btn"
            onClick={toggleOnScreenButtons}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition duration-300 focus:outline-none ${
              currentSettings.showOnScreenButtons ? 'bg-yellow-500' : 'bg-zinc-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-black transition duration-300 ${
                currentSettings.showOnScreenButtons ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Section 3: Audio settings */}
        <div className="space-y-4 bg-zinc-900/40 border border-zinc-800 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-yellow-500 font-semibold">
            <Radio className="w-4 h-4" />
            <span>ระบบเสียงดนตรี & เอฟเฟกต์</span>
          </div>

          {/* Music */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <button
                id="toggle-music-btn"
                onClick={toggleMusic}
                className="flex items-center gap-1.5 text-zinc-300 hover:text-white"
              >
                {currentSettings.enableMusic ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                <span>ดนตรีประกอบ (Music Loop)</span>
              </button>
              <span className="text-zinc-500 font-mono">{Math.round(currentSettings.musicVolume * 100)}%</span>
            </div>
            <input
              id="music-volume-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.musicVolume}
              onChange={handleMusicVolChange}
              disabled={!currentSettings.enableMusic}
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500 disabled:opacity-30"
            />
          </div>

          {/* SFX */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <button
                id="toggle-sfx-btn"
                onClick={toggleSFX}
                className="flex items-center gap-1.5 text-zinc-300 hover:text-white"
              >
                {currentSettings.enableSFX ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                <span>เอฟเฟกต์เสียง (Sound Effects)</span>
              </button>
              <span className="text-zinc-500 font-mono">{Math.round(currentSettings.sfxVolume * 100)}%</span>
            </div>
            <input
              id="sfx-volume-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={currentSettings.sfxVolume}
              onChange={handleSFXVolChange}
              disabled={!currentSettings.enableSFX}
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500 disabled:opacity-30"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <button
            id="reset-default-btn"
            onClick={handleResetDefaults}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white transition text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4 text-zinc-400" /> ตั้งค่าเริ่มต้น
          </button>
          
          <button
            id="back-menu-bottom-btn"
            onClick={handleBack}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-sm font-semibold shadow-lg shadow-red-900/20 hover:shadow-red-800/30 transition text-center"
          >
            บันทึกและกลับสู่เมนู
          </button>
        </div>
      </div>
    </div>
  );
}
