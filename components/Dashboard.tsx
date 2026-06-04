'use client';

import { useFocusStats } from '@/hooks/useFocusStats';
import { formatTime } from '@/utils/youtube';
import { 
  Clock, Trophy, Flame, Play, GraduationCap, ShieldCheck, CheckCircle2, 
  History, Sparkles, Calendar, BookOpen 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProps {
  stats: ReturnType<typeof useFocusStats>;
  onResumeLecture: (videoId: string, recordId: string) => void;
}

const badgeIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap: GraduationCap,
  ShieldCheck: ShieldCheck,
  Flame: Flame,
  Trophy: Trophy,
};

export default function Dashboard({ stats, onResumeLecture }: DashboardProps) {
  const { 
    history, streaks, badges, totalStudyHours, 
    totalCompletedLectures, focusScore, getCalendarData, resetStats 
  } = stats;

  const calendarData = getCalendarData();

  // Generate last 35 days for heatmap
  const generateHeatmapDays = () => {
    const days = [];
    const today = new Date();
    // Start 34 days ago to have exactly 35 days (5 weeks)
    for (let i = 34; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const secondsStudied = calendarData[dateStr] || 0;
      days.push({
        date: d,
        dateStr,
        seconds: secondsStudied,
        minutes: Math.round(secondsStudied / 60)
      });
    }
    return days;
  };

  const heatmapDays = generateHeatmapDays();

  // Determine heatmap color based on study minutes
  const getHeatmapColor = (minutes: number) => {
    if (minutes === 0) return 'bg-zinc-800 border-zinc-700/50';
    if (minutes < 15) return 'bg-violet-900/60 border-violet-800/30';
    if (minutes < 45) return 'bg-violet-700 border-violet-600/40 text-white';
    if (minutes < 90) return 'bg-violet-500 border-violet-400/40 text-white';
    return 'bg-violet-400 border-violet-300/40 text-white';
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Hours */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="p-6 rounded-2xl border border-white/5 bg-white/3 backdrop-blur-md flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Study Time</span>
            <div className="text-3xl font-bold text-white">{totalStudyHours}h</div>
            <div className="text-xs text-violet-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Total focus time
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Clock className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Completed Lectures */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="p-6 rounded-2xl border border-white/5 bg-white/3 backdrop-blur-md flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Completed</span>
            <div className="text-3xl font-bold text-white">{totalCompletedLectures}</div>
            <div className="text-xs text-violet-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Finished lectures
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Current Streak */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="p-6 rounded-2xl border border-white/5 bg-white/3 backdrop-blur-md flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Streak</span>
            <div className="text-3xl font-bold text-white">{streaks.currentStreak} days</div>
            <div className="text-xs text-violet-400 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> Longest: {streaks.longestStreak} days
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <Flame className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Focus Score */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="p-6 rounded-2xl border border-white/5 bg-white/3 backdrop-blur-md flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Focus Score</span>
            <div className="text-3xl font-bold text-white">{focusScore}%</div>
            <div className="text-xs text-violet-400 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Completion rate
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Calendar Heatmap & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Heatmap */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold border-b border-white/5 pb-3">
            <Calendar className="w-5 h-5 text-violet-400" />
            <h2>Study Calendar (Last 5 Weeks)</h2>
          </div>
          
          <div className="flex flex-col items-center justify-center py-4">
            {/* Heatmap Grid */}
            <div className="grid grid-cols-7 gap-2.5">
              {heatmapDays.map((day, idx) => {
                const dayLabel = day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                return (
                  <div
                    key={idx}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg border flex flex-col items-center justify-center text-[10px] transition-all hover:scale-105 group relative ${getHeatmapColor(day.minutes)}`}
                  >
                    <span className="font-semibold">{day.date.getDate()}</span>
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:block z-20 w-36 px-2.5 py-1.5 text-center text-xs bg-slate-900 border border-white/10 rounded-lg shadow-xl text-slate-300 pointer-events-none">
                      <div className="font-medium text-white">{dayLabel}</div>
                      <div>{day.minutes} mins studied</div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Legend */}
            <div className="flex items-center gap-2 mt-6 text-xs text-slate-400 self-end">
              <span>Less</span>
              <div className="w-3.5 h-3.5 rounded bg-zinc-800 border border-zinc-700/50" />
              <div className="w-3.5 h-3.5 rounded bg-violet-900/60 border border-violet-800/30" />
              <div className="w-3.5 h-3.5 rounded bg-violet-700 border border-violet-600/40" />
              <div className="w-3.5 h-3.5 rounded bg-violet-500 border border-violet-400/40" />
              <div className="w-3.5 h-3.5 rounded bg-violet-400 border border-violet-300/40" />
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Achievements / Badges */}
        <div className="p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold border-b border-white/5 pb-3">
            <Trophy className="w-5 h-5 text-violet-400" />
            <h2>Focus Achievements</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 h-full max-h-[220px] overflow-y-auto pr-1">
            {badges.map((badge) => {
              const IconComponent = badgeIconMap[badge.icon] || Trophy;
              const isUnlocked = !!badge.unlockedAt;

              return (
                <div
                  key={badge.id}
                  className={`p-3 rounded-xl border flex flex-col items-center text-center gap-2 transition-all ${
                    isUnlocked
                      ? 'bg-violet-500/10 border-violet-500/20 text-white'
                      : 'bg-zinc-900/40 border-white/5 opacity-40 text-slate-500'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isUnlocked ? 'bg-violet-500/20 text-violet-400' : 'bg-zinc-800 text-slate-600'}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-tight">{badge.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-tight">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Study History & Resume Section */}
      <div className="p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <History className="w-5 h-5 text-violet-400" />
            <h2>Study History & Resume Logs</h2>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => {
                if (confirm("Are you sure you want to reset all your stats and study history?")) {
                  resetStats();
                }
              }}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 cursor-pointer"
            >
              Reset All Stats
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-center gap-2">
            <History className="w-8 h-8 opacity-40" />
            <p className="text-sm">No lectures started yet. Input a YouTube link above to begin!</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {history.map((record) => {
              const watchPercent = record.duration > 0 
                ? Math.min(100, Math.round((record.watchedTime / record.duration) * 100))
                : 0;

              return (
                <div
                  key={record.id}
                  className="p-4 rounded-xl border border-white/5 bg-zinc-900/50 hover:bg-zinc-900/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm truncate">{record.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>Started: {record.date}</span>
                      <span>•</span>
                      <span>Watched: {formatTime(record.watchedTime)} / {formatTime(record.duration)}</span>
                      {record.completed ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium text-[10px]">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium text-[10px]">
                          Incomplete
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full max-w-md h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-2">
                      <div 
                        className={`h-full ${record.completed ? 'bg-emerald-500' : 'bg-violet-500'}`} 
                        style={{ width: `${watchPercent}%` }} 
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-slate-300">{watchPercent}%</span>
                    <button
                      onClick={() => onResumeLecture(record.videoId, record.id)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
                        record.completed
                          ? 'bg-zinc-800 hover:bg-zinc-700 text-slate-200 border-white/5'
                          : 'bg-violet-600 hover:bg-violet-500 text-white border-violet-500/25 shadow-lg shadow-violet-600/10'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {record.completed ? 'Replay' : 'Resume'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
