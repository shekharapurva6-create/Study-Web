'use client';

import { useState, useEffect } from 'react';
import { getYouTubeId } from '@/utils/youtube';
import { Youtube, ArrowRight, BookOpen, Clock, ShieldAlert, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LandingHeroProps {
  onStart: (videoId: string) => void;
}

const MOTIVATIONAL_QUOTES = [
  "Focus is a muscle, and you are building it right now.",
  "Your future self will thank you for the work you do today.",
  "Eliminate distractions, elevate your mind.",
  "Deep work is the superpower of the 21st century.",
  "The secret of getting ahead is getting started.",
  "Success isn't given. It's earned. In the classroom, in the library, in the focus room."
];

export default function LandingHero({ onStart }: LandingHeroProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Rotate quotes every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please paste a YouTube lecture URL first.');
      return;
    }

    const videoId = getYouTubeId(url);
    if (!videoId) {
      setError('Invalid YouTube link. Please make sure you are pasting a valid video link.');
      return;
    }

    onStart(videoId);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-4 flex flex-col items-center justify-center text-center">
      {/* Badge / Announcement */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 text-violet-300 text-xs font-medium mb-8 backdrop-blur-sm"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
        Focus Lock Active
      </motion.div>

      {/* Main Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-violet-300 mb-6"
      >
        Distraction-Free <br />
        <span className="bg-gradient-to-r from-violet-400 to-indigo-500 text-transparent bg-clip-text">
          YouTube Study Room
        </span>
      </motion.h1>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-slate-400 sm:text-lg max-w-2xl mb-8 leading-relaxed"
      >
        Paste a YouTube lecture link, lock your study session, and watch without recommendations, comments, or related videos until you finish.
      </motion.p>

      {/* URL Input Form */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        onSubmit={handleSubmit}
        className="w-full max-w-2xl mb-6 relative"
      >
        <div className="relative flex items-center p-2 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl focus-within:border-violet-500/50 focus-within:ring-2 focus-within:ring-violet-500/20 transition-all duration-300">
          <div className="pl-3 text-slate-400">
            <Youtube className="w-5 h-5 text-violet-400" />
          </div>
          <input
            type="text"
            placeholder="Paste YouTube Lecture Link (e.g. https://www.youtube.com/watch?v=...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-transparent border-0 py-3 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-0 text-sm sm:text-base"
          />
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-violet-500/20 transition-all duration-200 active:scale-95 text-sm sm:text-base whitespace-nowrap cursor-pointer"
          >
            Start Lecture <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute left-0 right-0 -bottom-14 flex items-center gap-2 p-3 mt-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs sm:text-sm text-left backdrop-blur-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      {/* Motivational Quotes */}
      <div className="h-12 flex items-center justify-center mt-8">
        <AnimatePresence mode="wait">
          <motion.p
            key={quoteIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="text-xs sm:text-sm italic text-slate-500 max-w-xl"
          >
            &ldquo;{MOTIVATIONAL_QUOTES[quoteIndex]}&rdquo;
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Feature Pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 w-full max-w-3xl"
      >
        <div className="p-5 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md text-left flex flex-col gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/15">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-sm sm:text-base">Focus Lock Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Hides recommendations, sidebars, comments, and blocks leaving until the lecture is 95% complete.
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md text-left flex flex-col gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/15">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-sm sm:text-base">Built-in Pomodoro</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Integrated study/break timer to keep your productivity high and keep your brain rested.
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md text-left flex flex-col gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/15">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-sm sm:text-base">Ambient Sounds</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Procedural rain, ocean, and white noise to mask room noises and boost deep concentration.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
