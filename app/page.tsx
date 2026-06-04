'use client';

import { useRouter } from 'next/navigation';
import LandingHero from '@/components/LandingHero';
import Dashboard from '@/components/Dashboard';
import { useFocusStats } from '@/hooks/useFocusStats';
import { Tv, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const router = useRouter();
  const stats = useFocusStats();

  const handleStartStudy = (videoId: string) => {
    // Navigate to study page
    router.push(`/study?v=${videoId}`);
  };

  const handleResumeLecture = (videoId: string, recordId: string) => {
    // Navigate to study page and pass the active record ID to resume progress
    router.push(`/study?v=${videoId}&resume=${recordId}`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="border-b border-white/5 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/25">
              <Tv className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="font-extrabold text-white tracking-tight text-lg">Focus<span className="text-violet-400">Tube</span></span>
              <span className="text-[9px] block text-slate-500 font-mono leading-none tracking-wider uppercase font-semibold">Study Workspace</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-slate-400 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-violet-400" />
              Learn Smart
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col items-center">
        {/* Landing Hero Section */}
        <section className="w-full border-b border-white/5 py-8 bg-gradient-to-b from-slate-950 to-slate-950/50">
          <LandingHero onStart={handleStartStudy} />
        </section>

        {/* Dashboard Analytics Section */}
        <section className="w-full py-12 bg-slate-950/20">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-2 mb-6"
            >
              <div className="w-7 h-7 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-bold text-white">Your Focus Workspace</h2>
            </motion.div>
          </div>

          {!stats.isMounted ? (
            <div className="max-w-6xl mx-auto px-4 flex justify-center py-20">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                <span className="text-xs font-semibold tracking-wider uppercase">Loading stats...</span>
              </div>
            </div>
          ) : (
            <Dashboard stats={stats} onResumeLecture={handleResumeLecture} />
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} FocusTube. Distraction-Free Study Space.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 transition-colors">Study Smart</span>
            <span>•</span>
            <span className="hover:text-slate-400 transition-colors">Lock Distractions</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
