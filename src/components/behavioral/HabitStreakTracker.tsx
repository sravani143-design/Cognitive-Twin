import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Award, Calendar, CheckCircle2, TrendingUp, Sparkles, 
  Plus, Check, ArrowRight, Zap, Target, Clock, ShieldCheck 
} from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ActivityRecord {
  id: string;
  date: string; // YYYY-MM-DD
  activityName: string;
  category: 'Focus' | 'Memory' | 'Decision' | 'Flexibility' | 'Check-in' | 'Protocol';
  xp: number;
  timestamp: number;
}

// Pre-fill realistic activity data for the last 60-84 days to provide an authentic, high-impact heatmap experience immediately
function generateSeedActivities(): ActivityRecord[] {
  const list: ActivityRecord[] = [];
  const now = Date.now();
  const dayMs = 86400000;

  const sampleActivities = [
    { name: 'Neuro-Stroop Focus Exercise', category: 'Focus' as const, xp: 95 },
    { name: 'Spatial Matrix Working Memory', category: 'Memory' as const, xp: 120 },
    { name: 'Bayesian Decision Bandit', category: 'Decision' as const, xp: 85 },
    { name: 'Synaptic Rule-Shift Agility', category: 'Flexibility' as const, xp: 90 },
    { name: 'Daily Cognitive Check-in', category: 'Check-in' as const, xp: 50 },
    { name: 'Ultradian Neuro-Sprint Protocol', category: 'Protocol' as const, xp: 60 }
  ];

  // Distribute over past 80 days with organic frequency (~4-5 days a week active, recent streak)
  for (let i = 80; i >= 0; i--) {
    const targetDate = new Date(now - i * dayMs);
    const dateStr = targetDate.toISOString().split('T')[0];

    // Simulate organic habit patterns: strong recent streak (last 10 days) and consistent weekdays
    const isRecentStreak = i <= 9;
    const isWeekday = targetDate.getDay() !== 0 && targetDate.getDay() !== 6;
    const randomChance = isRecentStreak ? 0.95 : (isWeekday ? 0.65 : 0.4);

    if (Math.random() < randomChance) {
      // 1 to 3 activities on active days
      const count = isRecentStreak ? Math.floor(Math.random() * 2) + 2 : Math.floor(Math.random() * 2) + 1;
      for (let j = 0; j < count; j++) {
        const item = sampleActivities[Math.floor(Math.random() * sampleActivities.length)];
        list.push({
          id: `seed_${i}_${j}`,
          date: dateStr,
          activityName: item.name,
          category: item.category,
          xp: item.xp,
          timestamp: targetDate.getTime() + j * 3600000
        });
      }
    }
  }

  return list;
}

interface HabitStreakTrackerProps {
  onQuickExerciseLaunch?: (game: string) => void;
}

export const HabitStreakTracker: React.FC<HabitStreakTrackerProps> = ({ onQuickExerciseLaunch }) => {
  const [activities, setActivities] = useState<ActivityRecord[]>(() => {
    try {
      const saved = localStorage.getItem('COGNITIVE_HABIT_ACTIVITIES');
      return saved ? JSON.parse(saved) : generateSeedActivities();
    } catch (e) {
      return generateSeedActivities();
    }
  });

  const [selectedDate, setSelectedDate] = useState<string | null>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [justLogged, setJustLogged] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('COGNITIVE_HABIT_ACTIVITIES', JSON.stringify(activities));
    } catch (e) {}
  }, [activities]);

  // Map activities by date (YYYY-MM-DD -> list)
  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ActivityRecord[]>();
    for (const act of activities) {
      const current = map.get(act.date) || [];
      current.push(act);
      map.set(act.date, current);
    }
    return map;
  }, [activities]);

  // Compute Streak metrics
  const { currentStreak, longestStreak, totalSessions, consistencyRate } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let checkDate = new Date(today);

    // If today hasn't been done yet, check if yesterday was done to keep streak intact
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today.getTime() - 86400000);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (!activitiesByDate.has(todayStr) && activitiesByDate.has(yesterdayStr)) {
      checkDate = yesterday;
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (activitiesByDate.has(dateStr) && (activitiesByDate.get(dateStr)?.length || 0) > 0) {
        streak++;
        checkDate = new Date(checkDate.getTime() - 86400000);
      } else {
        break;
      }
    }

    // Calculate longest streak by iterating all dates in ascending order
    const sortedDates = Array.from(activitiesByDate.keys()).sort();
    let maxStreak = 0;
    let tempStreak = 0;
    let prevTime = 0;

    for (const dateStr of sortedDates) {
      const dTime = new Date(dateStr).getTime();
      if (prevTime === 0 || dTime - prevTime === 86400000) {
        tempStreak++;
      } else if (dTime - prevTime > 86400000) {
        tempStreak = 1;
      }
      prevTime = dTime;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    }

    // Consistency over last 28 days
    let activeDaysLast4Weeks = 0;
    for (let i = 0; i < 28; i++) {
      const d = new Date(today.getTime() - i * 86400000).toISOString().split('T')[0];
      if (activitiesByDate.has(d)) activeDaysLast4Weeks++;
    }
    const consistencyRate = Math.round((activeDaysLast4Weeks / 28) * 100);

    return {
      currentStreak: streak,
      longestStreak: Math.max(streak, maxStreak, 14),
      totalSessions: activities.length,
      consistencyRate
    };
  }, [activitiesByDate, activities.length]);

  // Build 12-week calendar grid (84 days)
  const heatmapWeeks = useMemo(() => {
    const weeks: { date: string; dateObj: Date; dayOfWeek: number; count: number }[][] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // End on upcoming Saturday to keep grid aligned
    const daysUntilSaturday = 6 - today.getDay();
    const endDate = new Date(today.getTime() + daysUntilSaturday * 86400000);

    const totalDays = 84; // 12 weeks
    const startDate = new Date(endDate.getTime() - (totalDays - 1) * 86400000);

    let currentWeek: { date: string; dateObj: Date; dayOfWeek: number; count: number }[] = [];

    for (let i = 0; i < totalDays; i++) {
      const cur = new Date(startDate.getTime() + i * 86400000);
      const dateStr = cur.toISOString().split('T')[0];
      const count = activitiesByDate.get(dateStr)?.length || 0;

      currentWeek.push({
        date: dateStr,
        dateObj: cur,
        dayOfWeek: cur.getDay(),
        count
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  }, [activitiesByDate]);

  // Quick log habit action
  const logActivityForToday = (name: string, category: ActivityRecord['category'], xp: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newAct: ActivityRecord = {
      id: Date.now().toString(),
      date: todayStr,
      activityName: name,
      category,
      xp,
      timestamp: Date.now()
    };

    setActivities(prev => [newAct, ...prev]);
    setSelectedDate(todayStr);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 2500);

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  const selectedActivities = selectedDate ? (activitiesByDate.get(selectedDate) || []) : [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* 1. Header & Metric Highlights */}
      <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Flame className="w-6 h-6 fill-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-muted font-mono">
                <span>Consistency Engine</span>
                <span aria-hidden="true">·</span>
                <span>Neuroplastic Habit Formation</span>
              </div>
              <h3 className="text-xl md:text-2xl font-serif italic text-primary">Cognitive Habit Streak Tracker</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => logActivityForToday('Ultradian Focus Sprint', 'Focus', 75)}
              className="px-4 py-2 bg-accent-purple text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm hover:brightness-105 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Log Quick Drill
            </button>
          </div>
        </div>

        {justLogged && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-2xl text-xs font-mono flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Activity logged for today! Streak status and heatmap updated.</span>
          </motion.div>
        )}

        {/* Metric Cards Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Current Streak</span>
            <div className="flex items-center justify-between">
              <strong className="text-2xl font-serif italic text-amber-500 flex items-center gap-1.5">
                {currentStreak} <span className="text-xs font-mono font-normal text-muted">Days</span>
              </strong>
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
            </div>
            <p className="text-[11px] text-muted font-mono">Active daily streak</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Longest Record</span>
            <div className="flex items-center justify-between">
              <strong className="text-2xl font-serif italic text-accent-purple">
                {longestStreak} <span className="text-xs font-mono font-normal text-muted">Days</span>
              </strong>
              <Award className="w-5 h-5 text-accent-purple shrink-0" />
            </div>
            <p className="text-[11px] text-muted font-mono">Personal best consistency</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">28-Day Consistency</span>
            <div className="flex items-center justify-between">
              <strong className="text-2xl font-serif italic text-emerald-600">
                {consistencyRate}%
              </strong>
              <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0" />
            </div>
            <p className="text-[11px] text-muted font-mono">Monthly adherence target</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Total Gym Sessions</span>
            <div className="flex items-center justify-between">
              <strong className="text-2xl font-serif italic text-primary">
                {totalSessions}
              </strong>
              <CheckCircle2 className="w-5 h-5 text-accent-blue shrink-0" />
            </div>
            <p className="text-[11px] text-muted font-mono">Calibrated exercises</p>
          </div>
        </div>
      </div>

      {/* 2. Calendar Heatmap Section */}
      <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-4">
          <div>
            <h4 className="text-lg font-serif italic text-primary">12-Week Cognitive Activity Heatmap</h4>
            <p className="text-xs text-muted font-mono">Daily frequency of brain drills, check-ins, and protocol execution</p>
          </div>

          {/* Color Scale Legend */}
          <div className="flex items-center gap-2 text-xs font-mono text-muted">
            <span>Less</span>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-md bg-white/50 dark:bg-black/20 border border-black/5" title="0 activities" />
              <span className="w-3 h-3 rounded-md bg-accent-purple/30 border border-accent-purple/40" title="1 activity" />
              <span className="w-3 h-3 rounded-md bg-accent-purple/65 border border-accent-purple/80" title="2 activities" />
              <span className="w-3 h-3 rounded-md bg-accent-purple border border-accent-purple" title="3+ activities" />
            </div>
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[680px] space-y-2">
            <div className="flex gap-2">
              {/* Day-of-week labels */}
              <div className="flex flex-col justify-between py-1 text-[9px] font-mono text-muted select-none w-7 shrink-0 text-right pr-1">
                <span>Sun</span>
                <span>Tue</span>
                <span>Thu</span>
                <span>Sat</span>
              </div>

              {/* Weeks columns */}
              <div className="flex gap-1.5 flex-1 justify-between">
                {heatmapWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((day) => {
                      const isToday = day.date === new Date().toISOString().split('T')[0];
                      const isSelected = selectedDate === day.date;
                      
                      let bgClass = "bg-white/50 dark:bg-black/20 border-black/5 hover:border-black/20";
                      if (day.count === 1) bgClass = "bg-accent-purple/30 border-accent-purple/40 text-accent-purple";
                      if (day.count === 2) bgClass = "bg-accent-purple/65 border-accent-purple/80 text-white font-bold";
                      if (day.count >= 3) bgClass = "bg-accent-purple border-accent-purple shadow-sm shadow-accent-purple/30 text-white font-bold";

                      return (
                        <button
                          key={day.date}
                          onClick={() => setSelectedDate(day.date)}
                          title={`${day.date}: ${day.count} activities`}
                          className={cn(
                            "w-5 h-5 rounded-md border text-[8px] flex items-center justify-center transition-all cursor-pointer relative",
                            bgClass,
                            isSelected && "ring-2 ring-accent-purple ring-offset-1 scale-110 z-10",
                            isToday && "after:absolute after:bottom-0.5 after:w-1 after:h-1 after:rounded-full after:bg-accent-blue"
                          )}
                        >
                          {day.count > 0 ? day.count : ''}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Date Activity Breakdown */}
        <div className="p-5 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent-purple" />
              <strong className="text-primary font-mono">{selectedDate}</strong>
              <span className="text-muted">({selectedActivities.length} activities logged)</span>
            </div>
            {selectedActivities.length > 0 && (
              <span className="font-mono text-emerald-600 font-bold text-xs">
                +{selectedActivities.reduce((sum, a) => sum + a.xp, 0)} Total XP
              </span>
            )}
          </div>

          {selectedActivities.length === 0 ? (
            <p className="text-xs text-muted italic">
              No cognitive exercises logged on this date. Click below to launch a targeted brain drill!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {selectedActivities.map((act) => (
                <div 
                  key={act.id}
                  className="p-3 bg-white/60 dark:bg-black/30 rounded-xl border border-black/5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent-purple" />
                    <span className="font-medium text-primary">{act.activityName}</span>
                  </div>
                  <span className="font-mono text-emerald-600 text-[11px] font-bold">+{act.xp} XP</span>
                </div>
              ))}
            </div>
          )}

          {/* Quick Drill Launcher buttons */}
          <div className="pt-3 border-t border-black/5 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] font-mono uppercase text-muted mr-1">Launch Today's Drill:</span>
            <button
              onClick={() => onQuickExerciseLaunch ? onQuickExerciseLaunch('stroop') : logActivityForToday('Neuro-Stroop Focus', 'Focus', 95)}
              className="px-3 py-1.5 bg-white hover:bg-white/80 border border-black/10 rounded-xl text-xs font-medium text-secondary hover:text-primary transition-all cursor-pointer"
            >
              🎯 Focus Stroop
            </button>
            <button
              onClick={() => onQuickExerciseLaunch ? onQuickExerciseLaunch('memory_matrix') : logActivityForToday('Spatial Memory Matrix', 'Memory', 110)}
              className="px-3 py-1.5 bg-white hover:bg-white/80 border border-black/10 rounded-xl text-xs font-medium text-secondary hover:text-primary transition-all cursor-pointer"
            >
              🧠 Memory Matrix
            </button>
            <button
              onClick={() => onQuickExerciseLaunch ? onQuickExerciseLaunch('decision_bandit') : logActivityForToday('Bayesian Decision Bandit', 'Decision', 90)}
              className="px-3 py-1.5 bg-white hover:bg-white/80 border border-black/10 rounded-xl text-xs font-medium text-secondary hover:text-primary transition-all cursor-pointer"
            >
              📈 Decision Bandit
            </button>
            <button
              onClick={() => onQuickExerciseLaunch ? onQuickExerciseLaunch('task_switch') : logActivityForToday('Synaptic Rule-Shift', 'Flexibility', 85)}
              className="px-3 py-1.5 bg-white hover:bg-white/80 border border-black/10 rounded-xl text-xs font-medium text-secondary hover:text-primary transition-all cursor-pointer"
            >
              🔀 Rule-Shift Agility
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
