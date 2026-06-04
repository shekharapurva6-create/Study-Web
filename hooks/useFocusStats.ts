'use client';

import { useLocalStorage } from './useLocalStorage';

export interface StudyRecord {
  id: string;
  videoId: string;
  title: string;
  duration: number; // in seconds
  watchedTime: number; // in seconds
  date: string; // ISO date string YYYY-MM-DD
  timestamp: number; // epoch
  completed: boolean;
}

export interface Streaks {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

const DEFAULT_BADGES: Badge[] = [
  {
    id: 'first_lecture',
    title: 'First Step',
    description: 'Completed your first study lecture.',
    icon: 'GraduationCap',
    unlockedAt: null
  },
  {
    id: 'focus_5h',
    title: 'Focus Master (5h)',
    description: 'Spent a total of 5 hours studying lectures.',
    icon: 'ShieldCheck',
    unlockedAt: null
  },
  {
    id: 'streak_7d',
    title: 'Unstoppable (7 Days)',
    description: 'Maintained a 7-day study streak.',
    icon: 'Flame',
    unlockedAt: null
  },
  {
    id: 'streak_30d',
    title: 'Consistency King (30 Days)',
    description: 'Maintained a 30-day study streak.',
    icon: 'Trophy',
    unlockedAt: null
  }
];

export function useFocusStats() {
  const [history, setHistory, historyMounted] = useLocalStorage<StudyRecord[]>('focustube_history', []);
  const [streaks, setStreaks, streaksMounted] = useLocalStorage<Streaks>('focustube_streaks', {
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: null
  });
  const [badges, setBadges, badgesMounted] = useLocalStorage<Badge[]>('focustube_badges', DEFAULT_BADGES);

  const isMounted = historyMounted && streaksMounted && badgesMounted;

  // Add a new study session when starting a video
  const addLectureStart = (videoId: string, title: string, duration: number): string => {
    const id = Math.random().toString(36).substring(2, 9);
    const todayStr = new Date().toISOString().split('T')[0];
    
    const newRecord: StudyRecord = {
      id,
      videoId,
      title: title || 'Untitled Lecture',
      duration: duration || 0,
      watchedTime: 0,
      date: todayStr,
      timestamp: Date.now(),
      completed: false
    };

    setHistory(prev => [newRecord, ...prev]);
    return id;
  };

  // Update progress of an active lecture
  const updateLectureProgress = (id: string, watchedTime: number, completed: boolean) => {
    let newlyCompleted = false;

    setHistory(prev => {
      return prev.map(record => {
        if (record.id === id) {
          // If transitioning to completed
          if (completed && !record.completed) {
            newlyCompleted = true;
          }
          return {
            ...record,
            watchedTime: Math.max(record.watchedTime, Math.round(watchedTime)),
            completed: record.completed || completed
          };
        }
        return record;
      });
    });

    if (newlyCompleted) {
      updateStreaksAndCheckBadges();
    }
  };

  // Calculate statistics
  const totalStudyTimeSeconds = history.reduce((sum, record) => sum + record.watchedTime, 0);
  const totalStudyHours = parseFloat((totalStudyTimeSeconds / 3600).toFixed(2));
  
  const totalCompletedLectures = history.filter(r => r.completed).length;
  const totalStartedLectures = history.length;
  
  const focusScore = totalStartedLectures > 0 
    ? Math.round((totalCompletedLectures / totalStartedLectures) * 100) 
    : 100;

  // Internal helper to update streaks and badges
  const updateStreaksAndCheckBadges = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    let nextStreaks = { ...streaks };

    if (streaks.lastStudyDate === todayStr) {
      // Already completed a lecture today, streak remains unchanged
    } else if (streaks.lastStudyDate === yesterdayStr) {
      // Completed yesterday, extend the streak
      const newStreak = streaks.currentStreak + 1;
      nextStreaks = {
        currentStreak: newStreak,
        longestStreak: Math.max(streaks.longestStreak, newStreak),
        lastStudyDate: todayStr
      };
      setStreaks(nextStreaks);
    } else {
      // Streak broken or brand new
      nextStreaks = {
        currentStreak: 1,
        longestStreak: Math.max(streaks.longestStreak, 1),
        lastStudyDate: todayStr
      };
      setStreaks(nextStreaks);
    }

    // Now check for any new achievements
    checkAchievements(nextStreaks);
  };

  // Check achievements and unlock badges
  const checkAchievements = (currentStreaks: Streaks) => {
    // We get updated stats
    const updatedHistory = history; 
    // Wait, history state update is async, so we base calculations on current active stats plus the new completed one
    const completedCount = updatedHistory.filter(r => r.completed).length + 1; // plus the one that triggered this
    const studyTimeSeconds = updatedHistory.reduce((sum, r) => sum + r.watchedTime, 0);
    const studyHours = studyTimeSeconds / 3600;

    let unlockedIds: string[] = [];

    setBadges(prevBadges => {
      return prevBadges.map(badge => {
        if (badge.unlockedAt) return badge;

        let shouldUnlock = false;
        if (badge.id === 'first_lecture' && completedCount >= 1) {
          shouldUnlock = true;
        } else if (badge.id === 'focus_5h' && studyHours >= 5) {
          shouldUnlock = true;
        } else if (badge.id === 'streak_7d' && currentStreaks.longestStreak >= 7) {
          shouldUnlock = true;
        } else if (badge.id === 'streak_30d' && currentStreaks.longestStreak >= 30) {
          shouldUnlock = true;
        }

        if (shouldUnlock) {
          unlockedIds.push(badge.id);
          return {
            ...badge,
            unlockedAt: new Date().toISOString()
          };
        }
        return badge;
      });
    });

    return unlockedIds;
  };

  // Get study session calendar data (last 14 days, or grouped by date)
  const getCalendarData = () => {
    const data: { [date: string]: number } = {};
    history.forEach(record => {
      const dateStr = record.date;
      data[dateStr] = (data[dateStr] || 0) + record.watchedTime;
    });
    return data;
  };

  const resetStats = () => {
    setHistory([]);
    setStreaks({ currentStreak: 0, longestStreak: 0, lastStudyDate: null });
    setBadges(DEFAULT_BADGES);
  };

  return {
    isMounted,
    history,
    streaks,
    badges,
    totalStudyHours,
    totalCompletedLectures,
    focusScore,
    addLectureStart,
    updateLectureProgress,
    getCalendarData,
    resetStats
  };
}
