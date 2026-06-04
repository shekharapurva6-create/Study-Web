'use client';

import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings, Check, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PomodoroTimerProps {
  autoStart?: boolean;
}

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export default function PomodoroTimer({ autoStart = false }: PomodoroTimerProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Custom configurations
  const [customFocus, setCustomFocus] = useState(25);
  const [customShortBreak, setCustomShortBreak] = useState(5);
  const [customLongBreak, setCustomLongBreak] = useState(15);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Default duration per mode
  const getModeDuration = (m: TimerMode) => {
    switch (m) {
      case 'focus': return customFocus;
      case 'shortBreak': return customShortBreak;
      case 'longBreak': return customLongBreak;
    }
  };

  // Reset timer when mode changes
  const resetTimer = (newMode: TimerMode = mode) => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    const duration = getModeDuration(newMode);
    setMinutes(duration);
    setSeconds(0);
  };

  useEffect(() => {
    resetTimer(mode);
  }, [mode, customFocus, customShortBreak, customLongBreak]);

  // Handle auto start
  useEffect(() => {
    if (autoStart && mode === 'focus') {
      setIsActive(true);
    }
  }, [autoStart]);

  // Main countdown logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (minutes > 0) {
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          // Timer finished!
          playChime();
          handleCompletion();
        }
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, minutes, seconds]);

  const handleCompletion = () => {
    setIsActive(false);
    if (mode === 'focus') {
      if (confirm("Focus session complete! Take a break?")) {
        setMode('shortBreak');
      } else {
        resetTimer('focus');
      }
    } else {
      if (confirm("Break finished! Get back to study?")) {
        setMode('focus');
      } else {
        resetTimer('focus');
      }
    }
  };

  // Play double chime using Web Audio API (completely asset-free)
  const playChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;

      const playTone = (freq: number, time: number, dur: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(0.3, time + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + dur);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);
      };

      // Play chime chord
      playTone(880, now, 0.8); // A5
      playTone(1320, now + 0.15, 1.2); // E6
    } catch (e) {
      console.error("Audio Context could not play chime:", e);
    }
  };

  // Toggle active state
  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  // Settings form submission
  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSettings(false);
    resetTimer(mode);
  };

  // Calculate circular SVG progress
  const totalSeconds = getModeDuration(mode) * 60;
  const remainingSeconds = minutes * 60 + seconds;
  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;

  // SVG parameters
  const radius = 70;
  const stroke = 5;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="w-full p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md flex flex-col items-center gap-6 relative">
      {/* Settings Toggle */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-white/5"
      >
        <Settings className="w-4 h-4" />
      </button>

      {/* Title */}
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        {mode === 'focus' ? 'Focus Session' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
      </h3>

      <div className="relative flex items-center justify-center">
        {/* Settings View */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 bg-slate-950/95 border border-white/10 rounded-xl z-20 p-4 flex flex-col justify-center text-left"
            >
              <form onSubmit={saveSettings} className="space-y-3.5">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Set Durations (Mins)</h4>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-medium">Focus</label>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={customFocus}
                      onChange={(e) => setCustomFocus(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-lg py-1 px-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-medium">Short</label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={customShortBreak}
                      onChange={(e) => setCustomShortBreak(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-lg py-1 px-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-medium">Long</label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={customLongBreak}
                      onChange={(e) => setCustomLongBreak(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-lg py-1 px-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="flex-1 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Circular SVG Timer */}
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          <circle
            stroke="rgba(255, 255, 255, 0.04)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <motion.circle
            stroke={mode === 'focus' ? '#8b5cf6' : '#10b981'}
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            transition={{ strokeDashoffset: { type: 'tween', duration: 1, ease: 'linear' } }}
          />
        </svg>

        {/* Digital Time Inside Circle */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </span>
          <button 
            onClick={playChime}
            className="text-[10px] text-slate-500 hover:text-slate-400 mt-1 flex items-center gap-0.5"
            title="Test Chime Sound"
          >
            <Bell className="w-3 h-3" /> Chime
          </button>
        </div>
      </div>

      {/* Mode Switches */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-white/5 border border-white/5 w-full">
        {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              mode === m
                ? m === 'focus'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-600/10'
                  : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-slate-400 hover:text-white hover:bg-white/2'
            }`}
          >
            {m === 'focus' ? 'Focus' : m === 'shortBreak' ? 'Short' : 'Long'}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 w-full">
        <button
          onClick={toggleTimer}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-all cursor-pointer shadow-lg active:scale-[0.98] ${
            isActive
              ? 'bg-amber-600/15 border border-amber-500/20 text-amber-400 hover:bg-amber-600/25 shadow-amber-500/5'
              : 'bg-white hover:bg-slate-100 text-slate-950 shadow-white/5'
          }`}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4 fill-current" /> Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" /> Start
            </>
          )}
        </button>

        <button
          onClick={() => resetTimer()}
          className="p-3.5 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer active:scale-95"
          title="Reset timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
