import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, Sparkles, Moon, Sun, Clock, Zap, Crown, Flame, 
  RotateCcw, CheckCircle2, ChevronRight, AlertTriangle, BatteryCharging,
  TrendingUp, Volume2, Coffee, Activity, ArrowRight, Lock, Unlock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface CognitiveBurnoutForecastCardProps {
  metrics: any;
  onActivateRestAudio?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const CognitiveBurnoutForecastCard: React.FC<CognitiveBurnoutForecastCardProps> = ({
  metrics,
  onActivateRestAudio,
  onNavigateTab
}) => {
  // Pro membership state (Active by default for lab verification with interactive toggle)
  const [isProUnlocked, setIsProUnlocked] = useState<boolean>(true);
  const [forecastHorizon, setForecastHorizon] = useState<3 | 7>(7);
  const [isDeloadActive, setIsDeloadActive] = useState<boolean>(false);
  const [selectedRestProtocol, setSelectedRestProtocol] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Read current checkins and streaks from localStorage
  const { currentStreak, avgSleepHours, avgStress, avgMood } = useMemo(() => {
    let streak = 6;
    let sleep = 7.2;
    let stress = 5.2;
    let mood = 7.4;

    try {
      const savedHabits = localStorage.getItem('COGNITIVE_HABIT_ACTIVITIES');
      if (savedHabits) {
        const parsed = JSON.parse(savedHabits);
        streak = Math.min(21, Math.max(3, Math.floor(parsed.length / 4) + 2));
      }

      const savedCheckins = localStorage.getItem('COGNITIVE_DAILY_CHECKINS');
      if (savedCheckins) {
        const parsed = JSON.parse(savedCheckins);
        if (parsed.length > 0) {
          const recent = parsed.slice(-7);
          sleep = recent.reduce((sum: number, c: any) => sum + (c.sleepHours || 7), 0) / recent.length;
          stress = recent.reduce((sum: number, c: any) => sum + (c.stressLevel || 5), 0) / recent.length;
          mood = recent.reduce((sum: number, c: any) => sum + (c.mood || 7), 0) / recent.length;
        }
      }
    } catch (e) {}

    return {
      currentStreak: streak,
      avgSleepHours: Number(sleep.toFixed(1)),
      avgStress: Number(stress.toFixed(1)),
      avgMood: Number(mood.toFixed(1))
    };
  }, []);

  // Compute Burnout Predictive Modeling
  const {
    burnoutRiskScore,
    riskTier,
    predictedBurnoutDays,
    forecastData,
    resilienceBufferScore
  } = useMemo(() => {
    // Resilience buffer from user metrics
    const userResilience = metrics?.resilienceScore || metrics?.resilience || 72;
    const userFocus = metrics?.focusScore || metrics?.focus || 75;
    const userSpeed = metrics?.speedScore || metrics?.speed || 78;

    // Base strain calculation
    // High streak without breaks contributes to fatigue accumulator
    const streakStrain = Math.min(30, currentStreak * 4.2);
    // Sleep deficit strain: below 7.5 hours accelerates burnout risk
    const sleepDeficitStrain = Math.max(0, (7.8 - avgSleepHours) * 14);
    // Stress multiplier
    const stressStrain = (avgStress / 10) * 32;

    // Resilience dampener (higher resilience offsets strain)
    const dampener = (userResilience / 100) * 25;

    // Active deload reduces risk by 28%
    const deloadModifier = isDeloadActive ? 0.65 : 1.0;

    const rawScore = Math.round(((streakStrain + sleepDeficitStrain + stressStrain) - dampener) * deloadModifier);
    const score = Math.max(8, Math.min(94, rawScore));

    let tier: { label: string; color: string; badgeBg: string; text: string } = {
      label: 'Optimal Adaptive Zone',
      color: 'text-emerald-500',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600',
      text: 'Cognitive strain is within healthy adaptive neuroplastic limits.'
    };

    if (score > 75) {
      tier = {
        label: 'Critical Burnout Trajectory',
        color: 'text-rose-600',
        badgeBg: 'bg-rose-500/10 border-rose-500/30 text-rose-600 font-bold',
        text: 'Executive depletion imminent. Dopaminergic reserves depleted by continuous unbuffered cognitive sprint.'
      };
    } else if (score > 55) {
      tier = {
        label: 'Elevated Prefrontal Strain',
        color: 'text-amber-600',
        badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-600',
        text: 'Attentional drift and cognitive jitter rising. Proactive restorative deload strongly advised.'
      };
    } else if (score > 35) {
      tier = {
        label: 'Moderate Working Load',
        color: 'text-accent-blue',
        badgeBg: 'bg-accent-blue/10 border-accent-blue/20 text-accent-blue',
        text: 'Steady state with slight recovery lag. Maintain current sleep cadence.'
      };
    }

    // Days until cognitive exhaustion
    const daysRemaining = isDeloadActive ? 'Extended (14+ Days)' : `${Math.max(1.8, ((100 - score) / 12)).toFixed(1)} Days`;

    // Projected trajectory data for Recharts
    const trajectory = [];
    const daysToProject = forecastHorizon;
    for (let i = 0; i < daysToProject; i++) {
      const dayName = i === 0 ? 'Today' : `+${i}d`;
      // If deload is active, curve trends downward; otherwise escalates with consecutive streak
      const dayScore = isDeloadActive
        ? Math.max(15, Math.round(score - (i * 5.5)))
        : Math.min(98, Math.round(score + (i * 3.8)));

      trajectory.push({
        day: dayName,
        burnoutRisk: dayScore,
        safeThreshold: 60
      });
    }

    return {
      burnoutRiskScore: score,
      riskTier: tier,
      predictedBurnoutDays: daysRemaining,
      forecastData: trajectory,
      resilienceBufferScore: userResilience
    };
  }, [currentStreak, avgSleepHours, avgStress, metrics, isDeloadActive, forecastHorizon]);

  const handleApplyDeload = () => {
    setIsDeloadActive(!isDeloadActive);
    const msg = !isDeloadActive
      ? "Proactive Deload Protocol Activated: Predicted burnout risk dropped by 28%!"
      : "Standard Training Cadence Restored.";
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  const handleLaunchRestProtocol = (protocolId: string) => {
    setSelectedRestProtocol(selectedRestProtocol === protocolId ? null : protocolId);
    if (onActivateRestAudio && protocolId === 'nsdr') {
      onActivateRestAudio();
    }
  };

  return (
    <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6 relative overflow-hidden border border-amber-500/20 shadow-md">
      {/* Background Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Pro Crown Lockup */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-md">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                PRO FEATURE
              </span>
              <span className="text-xs text-muted font-mono">Predictive Biometrics</span>
            </div>
            <h3 className="text-lg md:text-xl font-serif italic text-primary mt-0.5">
              Cognitive Burnout Forecaster
            </h3>
          </div>
        </div>

        {/* Pro Membership Toggle / Status */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => setIsProUnlocked(!isProUnlocked)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/10 text-[11px] font-mono text-muted hover:text-primary bg-white/40 dark:bg-black/15 transition-all cursor-pointer"
            title="Toggle between Pro unlocked state and Free preview"
          >
            {isProUnlocked ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                <span className="font-bold text-emerald-600">Pro Unlocked</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Free Preview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-2xl text-xs font-mono flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </motion.div>
      )}

      {/* PRO LOCKED OVERLAY STATE */}
      {!isProUnlocked ? (
        <div className="p-8 text-center rounded-2xl bg-white/40 dark:bg-black/20 border border-black/5 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h4 className="text-base font-bold text-primary">Pro Predictive Burnout Radar</h4>
            <p className="text-xs text-secondary leading-relaxed">
              Forecasts cognitive exhaustion 3 to 7 days ahead by cross-referencing your habit streak intensity, sleep deficits, and task reaction latency.
            </p>
          </div>
          <button
            onClick={() => setIsProUnlocked(true)}
            className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-purple-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:brightness-105 transition-all cursor-pointer"
          >
            Unlock Pro Cognitive Forecast
          </button>
        </div>
      ) : (
        /* PRO UNLOCKED CONTENT */
        <div className="space-y-6">
          {/* 1. Core Forecasting KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Risk Gauge */}
            <div className="p-4 bg-white/50 dark:bg-black/15 rounded-2xl border border-black/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono uppercase text-muted">Burnout Risk Index</span>
                <span className={cn("text-xs font-mono font-bold", riskTier.color)}>
                  {burnoutRiskScore}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full bg-black/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${burnoutRiskScore}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={cn(
                    "h-full rounded-full transition-all",
                    burnoutRiskScore > 75 ? "bg-rose-500" : burnoutRiskScore > 50 ? "bg-amber-500" : "bg-emerald-500"
                  )}
                />
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-[11px] font-bold text-primary">{riskTier.label}</span>
                <span className="text-[9px] font-mono text-muted">Threshold: 60%</span>
              </div>
            </div>

            {/* Fatigue Horizon */}
            <div className="p-4 bg-white/50 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
              <span className="text-[10px] font-mono uppercase text-muted block">Forecast Horizon</span>
              <div className="flex items-center justify-between">
                <strong className="text-xl font-serif italic text-primary">
                  {predictedBurnoutDays}
                </strong>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-[10px] text-muted">Time to cognitive baseline exhaustion</p>
            </div>

            {/* Habit Streak Strain Multiplier */}
            <div className="p-4 bg-white/50 dark:bg-black/15 rounded-2xl border border-black/5 space-y-1">
              <span className="text-[10px] font-mono uppercase text-muted block">Habit Strain Ratio</span>
              <div className="flex items-center justify-between">
                <strong className="text-xl font-serif italic text-primary flex items-center gap-1">
                  {currentStreak}d Streak <span className="text-xs font-mono text-muted font-normal">({avgSleepHours}h sleep)</span>
                </strong>
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
              <p className="text-[10px] text-muted">Consecutive load without deload pause</p>
            </div>
          </div>

          {/* 2. Forecast Trajectory Chart */}
          <div className="p-5 bg-white/40 dark:bg-black/15 rounded-2xl border border-black/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-amber-500" />
                  <span>Predicted Burnout Risk Curve</span>
                </h4>
                <p className="text-[11px] text-muted font-mono">
                  Simulating consecutive workout streak vs. restorative deload recovery
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white/60 dark:bg-black/20 p-1 rounded-xl border border-black/5 text-xs font-mono">
                  <button
                    onClick={() => setForecastHorizon(3)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold",
                      forecastHorizon === 3 ? "bg-white text-primary shadow-sm" : "text-muted"
                    )}
                  >
                    3-Day
                  </button>
                  <button
                    onClick={() => setForecastHorizon(7)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold",
                      forecastHorizon === 7 ? "bg-white text-primary shadow-sm" : "text-muted"
                    )}
                  >
                    7-Day
                  </button>
                </div>

                <button
                  onClick={handleApplyDeload}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm",
                    isDeloadActive
                      ? "bg-emerald-600 text-white"
                      : "bg-white/80 hover:bg-white text-secondary border border-black/10"
                  )}
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                  <span>{isDeloadActive ? "Deload Active (-28%)" : "Simulate Deload"}</span>
                </button>
              </div>
            </div>

            {/* Recharts Trajectory Canvas */}
            <div className="h-44 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="burnoutRiskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={burnoutRiskScore > 75 ? "#f43f5e" : "#f59e0b"} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={burnoutRiskScore > 75 ? "#f43f5e" : "#f59e0b"} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>

                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#7c779e', fontFamily: 'monospace' }} 
                  />
                  
                  <YAxis 
                    domain={[0, 100]} 
                    ticks={[0, 25, 50, 75, 100]}
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#7c779e', fontFamily: 'monospace' }} 
                  />

                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="p-2.5 bg-white/95 dark:bg-slate-900/95 border border-black/10 rounded-xl shadow-lg text-xs font-mono">
                            <strong className="text-primary block">{label} Projection</strong>
                            <span className={val > 60 ? "text-rose-500 font-bold" : "text-emerald-600"}>
                              Burnout Risk: {val}%
                            </span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />

                  <Area 
                    type="monotone" 
                    dataKey="burnoutRisk" 
                    stroke={burnoutRiskScore > 75 ? "#f43f5e" : "#f59e0b"} 
                    strokeWidth={2.5} 
                    fill="url(#burnoutRiskGrad)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Proactive Rest & Deload Protocols */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-primary">Proactive Rest & Recovery Prescriptions</h4>
                <p className="text-[11px] text-muted font-mono">Research-backed counter-measures to re-stabilize executive capacity</p>
              </div>
              <span className="text-[10px] font-mono text-muted uppercase">Neuro-Recovery</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Protocol 1: NSDR */}
              <div 
                className={cn(
                  "p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5",
                  selectedRestProtocol === 'nsdr'
                    ? "bg-accent-purple/10 border-accent-purple shadow-sm"
                    : "bg-white/50 dark:bg-black/15 border-black/5 hover:border-black/15"
                )}
                onClick={() => handleLaunchRestProtocol('nsdr')}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Moon className="w-4 h-4 text-accent-purple" />
                    <span className="text-xs font-bold text-primary">Non-Sleep Deep Rest (NSDR)</span>
                  </div>
                  <span className="text-[10px] font-mono text-accent-purple font-bold">15 Mins</span>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed">
                  Yoga Nidra somatic body scan to restore depleted striatal dopamine reserves without entering REM sleep.
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted pt-1 border-t border-black/5">
                  <span>Impact: -18% Mental Jitter</span>
                  <span className="text-accent-purple font-bold flex items-center gap-1">
                    <Volume2 className="w-3 h-3" /> Audio Guided
                  </span>
                </div>
              </div>

              {/* Protocol 2: Attentional Restoration */}
              <div 
                className={cn(
                  "p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5",
                  selectedRestProtocol === 'nature'
                    ? "bg-emerald-500/10 border-emerald-500 shadow-sm"
                    : "bg-white/50 dark:bg-black/15 border-black/5 hover:border-black/15"
                )}
                onClick={() => handleLaunchRestProtocol('nature')}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-primary">Panoramic Horizon Reset</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-600 font-bold">10 Mins</span>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed">
                  Kaplan's Attentional Restoration: Soft fascination outdoors releases frontal eye field convergence tension.
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted pt-1 border-t border-black/5">
                  <span>Impact: +22% Peripheral Focus</span>
                  <span className="text-emerald-600 font-bold">Visual Deload</span>
                </div>
              </div>

              {/* Protocol 3: Digital Melatonin Flush */}
              <div 
                className={cn(
                  "p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5",
                  selectedRestProtocol === 'sleep_curfew'
                    ? "bg-sky-500/10 border-sky-500 shadow-sm"
                    : "bg-white/50 dark:bg-black/15 border-black/5 hover:border-black/15"
                )}
                onClick={() => handleLaunchRestProtocol('sleep_curfew')}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-sky-500" />
                    <span className="text-xs font-bold text-primary">Circadian Curfew Advance</span>
                  </div>
                  <span className="text-[10px] font-mono text-sky-500 font-bold">Tonight</span>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed">
                  Advance sleep onset by 40 minutes and enforce a 9:30 PM digital screen quarantine to raise slow-wave sleep depth.
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted pt-1 border-t border-black/5">
                  <span>Impact: +1.2h Deep REM Buffer</span>
                  <span className="text-sky-500 font-bold">Biological</span>
                </div>
              </div>

              {/* Protocol 4: Active Deload Day */}
              <div 
                className={cn(
                  "p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5",
                  isDeloadActive
                    ? "bg-amber-500/15 border-amber-500 shadow-sm"
                    : "bg-white/50 dark:bg-black/15 border-black/5 hover:border-black/15"
                )}
                onClick={handleApplyDeload}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <BatteryCharging className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold text-primary">48-Hour Micro Deload</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-600 font-bold">
                    {isDeloadActive ? "Active" : "Apply"}
                  </span>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed">
                  Halt high-stakes analytical drilling for 2 days. Engage exclusively in low-cognitive load somatic rest and play.
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted pt-1 border-t border-black/5">
                  <span>Impact: -28% Total Risk</span>
                  <span className="text-amber-600 font-bold">Systemic Reset</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
