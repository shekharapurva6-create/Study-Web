'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useFocusStats } from '@/hooks/useFocusStats';
import { formatTime } from '@/utils/youtube';
import YoutubePlayer from '@/components/YoutubePlayer';
import PomodoroTimer from '@/components/PomodoroTimer';
import AmbientSounds from '@/components/AmbientSounds';
import TodoPanel from '@/components/TodoPanel';
import NotesPanel from '@/components/NotesPanel';
import { 
  Lock, Unlock, ArrowLeft, Maximize, Minimize, Timer, 
  Music, FileText, CheckSquare, ShieldAlert, Sparkles, BookOpen 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

function StudyRoomContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const stats = useFocusStats();

  const videoId = searchParams.get('v');
  const resumeRecordId = searchParams.get('resume');

  const [activeRecordId, setActiveRecordId] = useState<string | null>(resumeRecordId);
  const [lectureTitle, setLectureTitle] = useState('Study Lecture');
  
  // Progress states
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [percentWatched, setPercentWatched] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [initialSeekTime, setInitialSeekTime] = useState(0);
  
  // UI states
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'timer' | 'sounds' | 'notes' | 'tasks'>('timer');
  const [showExitWarning, setShowExitWarning] = useState(false);

  // Avoid running start multiple times
  const startInitializedRef = useRef(false);

  // If resuming, fetch previously watched time to pass to Player
  useEffect(() => {
    if (resumeRecordId && stats.isMounted && !startInitializedRef.current) {
      const record = stats.history.find(r => r.id === resumeRecordId);
      if (record) {
        setInitialSeekTime(record.watchedTime);
        setPercentWatched(Math.round((record.watchedTime / record.duration) * 100));
        setLectureTitle(record.title);
        if (record.completed) {
          setIsCompleted(true);
        }
        startInitializedRef.current = true;
      }
    }
  }, [resumeRecordId, stats.isMounted, stats.history]);

  // Handle progress updates from YouTube Player
  const handlePlayerProgress = (currentSecs: number, totalSecs: number, percent: number) => {
    setCurrentTime(currentSecs);
    setDuration(totalSecs);
    setPercentWatched(percent);

    // If stats is mounted, create record or update
    if (stats.isMounted && videoId) {
      // 1. Lazy initialize study record if not created
      if (!activeRecordId && !startInitializedRef.current) {
        startInitializedRef.current = true;
        const newId = stats.addLectureStart(videoId, lectureTitle, totalSecs);
        setActiveRecordId(newId);
      } else if (activeRecordId) {
        // 2. Update record progress in local storage
        stats.updateLectureProgress(activeRecordId, currentSecs, percent >= 95);
      }
    }
  };

  // Title callback from Youtube Player
  const handleTitleReady = (title: string) => {
    setLectureTitle(title);
    
    // Update active record title if already created
    if (activeRecordId && stats.isMounted) {
      // It will update title on next progress ticks, but let's make sure it's saved in state
    }
  };

  // Completion trigger (>= 95%)
  const handleVideoCompleted = () => {
    if (!isCompleted) {
      setIsCompleted(true);
      
      // Celebrate with confetti explosion
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  };

  // Warn on refresh or tab close
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isCompleted) {
        const message = 'Focus Lock is active! Leaving now resets your progress. Complete 95% of the video to unlock exit.';
        e.preventDefault();
        e.returnValue = message;
        return message;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isCompleted]);

  // Fullscreen toggle API
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error(`Fullscreen error: ${err.message}`);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Monitor manual escape from fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleExitClick = () => {
    if (isCompleted) {
      router.push('/');
    } else {
      setShowExitWarning(true);
    }
  };

  if (!videoId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-950">
        <ShieldAlert className="w-12 h-12 text-red-500 mb-4 animate-bounce" />
        <h2 className="text-xl font-bold text-white mb-2">No Lecture Found</h2>
        <p className="text-slate-400 text-sm mb-6">Please paste a YouTube link from the landing page first.</p>
        <button
          onClick={() => router.push('/')}
          className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors cursor-pointer"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between relative overflow-x-hidden">
      {/* Header Room controls */}
      <header className="border-b border-white/5 bg-slate-950/40 backdrop-blur-md py-4 px-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Back button wrapped with Lock validation */}
            <button
              onClick={handleExitClick}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-xs font-semibold cursor-pointer ${
                isCompleted
                  ? 'bg-zinc-900 border-white/5 text-slate-300 hover:text-white hover:bg-zinc-800'
                  : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Leave Room</span>
            </button>
          </div>

          <div className="flex-1 min-w-0 max-w-xl text-center hidden md:block">
            <h1 className="text-sm font-bold text-white truncate px-4">{lectureTitle}</h1>
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1 mt-0.5">
              <BookOpen className="w-3.5 h-3.5 text-violet-400/80" /> Study Room Session
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl border border-white/5 bg-zinc-900/50 hover:bg-zinc-900 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Study Mode'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            {/* Lock status pill */}
            <div className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all ${
              isCompleted
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-violet-500/10 border-violet-500/20 text-violet-400'
            }`}>
              {isCompleted ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exit Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                  <span>Focus Locked ({percentWatched}%)</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:py-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Left Column: Player & Video Progress */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <YoutubePlayer
            videoId={videoId}
            initialWatchedTime={initialSeekTime}
            onProgress={handlePlayerProgress}
            onCompleted={handleVideoCompleted}
            onTitleReady={handleTitleReady}
          />

          {/* Video Metadata & Progress Tracker */}
          <div className="p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-bold text-white text-base leading-snug max-w-md truncate md:max-w-none">
                {lectureTitle}
              </h2>
              <div className="text-xs font-mono text-slate-400">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>

            {/* Watch Progress Tracker */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Watch Completion Goal (95%)</span>
                <span className="font-bold text-white">{percentWatched}%</span>
              </div>
              
              <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden relative">
                <div 
                  className={`h-full transition-all duration-300 ${
                    isCompleted ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-violet-600 to-indigo-500'
                  }`} 
                  style={{ width: `${percentWatched}%` }} 
                />
                
                {/* 95% Target Line Marker */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-red-400/60 z-10" 
                  style={{ left: '95%' }}
                  title="95% Completion Marker"
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>0% started</span>
                <span className="text-red-400 font-semibold">95% completion target to leave</span>
                <span>100% finished</span>
              </div>
            </div>

            {/* Achievement notice */}
            {isCompleted && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2.5"
              >
                <Sparkles className="w-5 h-5 animate-pulse shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block">Lecture Completed! 🎉</span>
                  Exit unlocked. You can now leave the study room safely, updating your statistics.
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: Tabbed Control Panel (Pomodoro, Ambient, Notes, Todos) */}
        <div className="flex flex-col gap-4 h-full">
          {/* Tab Selection */}
          <div className="flex p-1.5 rounded-2xl bg-white/5 border border-white/5 gap-1 shrink-0">
            <button
              onClick={() => setActiveTab('timer')}
              className={`flex-1 py-2 px-1 rounded-xl text-slate-400 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                activeTab === 'timer' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/15' : 'hover:bg-white/2'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Timer</span>
            </button>
            <button
              onClick={() => setActiveTab('sounds')}
              className={`flex-1 py-2 px-1 rounded-xl text-slate-400 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                activeTab === 'sounds' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/15' : 'hover:bg-white/2'
              }`}
            >
              <Music className="w-4 h-4" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Sounds</span>
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-2 px-1 rounded-xl text-slate-400 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                activeTab === 'notes' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/15' : 'hover:bg-white/2'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Notes</span>
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex-1 py-2 px-1 rounded-xl text-slate-400 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                activeTab === 'tasks' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/15' : 'hover:bg-white/2'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Tasks</span>
            </button>
          </div>

          {/* Active Tab Panel Content */}
          <div className="flex-1 flex flex-col min-h-0">
            {activeTab === 'timer' && <PomodoroTimer />}
            {activeTab === 'sounds' && <AmbientSounds />}
            {activeTab === 'notes' && (
              <NotesPanel 
                recordId={activeRecordId || resumeRecordId || 'new'} 
                lectureTitle={lectureTitle} 
              />
            )}
            {activeTab === 'tasks' && <TodoPanel />}
          </div>
        </div>

      </main>

      {/* Accidental Exit Warning Modal */}
      <AnimatePresence>
        {showExitWarning && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full p-6 rounded-2xl border border-red-500/20 bg-zinc-950 shadow-2xl flex flex-col items-center text-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                <Lock className="w-6 h-6" />
              </div>
              
              <h3 className="text-lg font-bold text-white">Study Session Locked</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                You have only completed <span className="text-violet-400 font-bold">{percentWatched}%</span> of this study lecture. You must reach <span className="text-red-400 font-bold">95%</span> before you can unlock the exit.
              </p>
              
              <p className="text-[10px] text-slate-500 italic">
                Focus Lock is designed to prevent distraction and build focus. Stay committed!
              </p>

              <button
                onClick={() => setShowExitWarning(false)}
                className="w-full mt-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-lg shadow-violet-500/10 cursor-pointer"
              >
                Return to Studying
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="py-4 text-center text-[10px] text-slate-600 border-t border-white/5 shrink-0 bg-slate-950/20">
        FocusTube Distraction-Free Study Space. Stay locked, study focused.
      </footer>
    </div>
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
        <span className="text-xs font-semibold uppercase tracking-wider">Opening Study Room...</span>
      </div>
    }>
      <StudyRoomContent />
    </Suspense>
  );
}
