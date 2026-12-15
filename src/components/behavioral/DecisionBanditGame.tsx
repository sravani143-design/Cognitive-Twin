import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, RotateCcw, Award, Sparkles, AlertCircle, ShieldCheck, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DecisionBanditGameProps {
  difficultyMultiplier?: number;
  onComplete: (score: number, metricsUpdate: { logic: number; risk: number }) => void;
  onExit?: () => void;
}

interface BanditArm {
  id: string;
  name: string;
  type: 'Conservative' | 'Balanced' | 'Volatile Exploration';
  meanPayout: number;
  variance: number;
  colorClass: string;
  history: number[];
}

export const DecisionBanditGame: React.FC<DecisionBanditGameProps> = ({
  difficultyMultiplier = 1.0,
  onComplete,
  onExit
}) => {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'finished'>('intro');
  const [round, setRound] = useState(1);
  const totalRounds = 10;
  const [totalYield, setTotalYield] = useState(0);
  const [lastPayout, setLastPayout] = useState<{ armId: string; amount: number } | null>(null);

  // Bandit arms with randomized true expected values per session
  const [arms, setArms] = useState<BanditArm[]>([
    {
      id: 'arm_a',
      name: 'Channel Alpha',
      type: 'Conservative',
      meanPayout: 45,
      variance: 10,
      colorClass: 'border-emerald-400 text-emerald-600 bg-emerald-500/10',
      history: []
    },
    {
      id: 'arm_b',
      name: 'Channel Beta',
      type: 'Balanced',
      meanPayout: 65,
      variance: 25,
      colorClass: 'border-accent-purple text-accent-purple bg-accent-purple/10',
      history: []
    },
    {
      id: 'arm_c',
      name: 'Channel Gamma',
      type: 'Volatile Exploration',
      meanPayout: 80,
      variance: 45,
      colorClass: 'border-amber-400 text-amber-600 bg-amber-500/10',
      history: []
    }
  ]);

  const startGame = () => {
    // Randomize underlying means slightly so each session tests genuine inference
    const randomizedArms: BanditArm[] = [
      {
        id: 'arm_a',
        name: 'Channel Alpha',
        type: 'Conservative',
        meanPayout: Math.floor(Math.random() * 15) + 40, // 40-55
        variance: 8,
        colorClass: 'border-emerald-400 text-emerald-600 bg-emerald-500/10',
        history: []
      },
      {
        id: 'arm_b',
        name: 'Channel Beta',
        type: 'Balanced',
        meanPayout: Math.floor(Math.random() * 20) + 55, // 55-75
        variance: 22,
        colorClass: 'border-accent-purple text-accent-purple bg-accent-purple/10',
        history: []
      },
      {
        id: 'arm_c',
        name: 'Channel Gamma',
        type: 'Volatile Exploration',
        meanPayout: Math.floor(Math.random() * 30) + 60, // 60-90
        variance: 40,
        colorClass: 'border-amber-400 text-amber-600 bg-amber-500/10',
        history: []
      }
    ];

    setArms(randomizedArms);
    setRound(1);
    setTotalYield(0);
    setLastPayout(null);
    setGameState('playing');
  };

  const pullArm = (armId: string) => {
    if (gameState !== 'playing') return;

    const arm = arms.find(a => a.id === armId);
    if (!arm) return;

    // Gaussian-like randomized payout
    const noise = (Math.random() - 0.5) * arm.variance * 2;
    const payout = Math.max(5, Math.round(arm.meanPayout + noise));

    const updatedArms = arms.map(a => {
      if (a.id === armId) {
        return { ...a, history: [...a.history, payout] };
      }
      return a;
    });

    const newTotal = totalYield + payout;
    setTotalYield(newTotal);
    setLastPayout({ armId, amount: payout });
    setArms(updatedArms);

    if (round >= totalRounds) {
      finishGame(updatedArms, newTotal);
    } else {
      setRound(prev => prev + 1);
    }
  };

  const finishGame = (finalArms: BanditArm[], finalYield: number) => {
    setGameState('finished');

    // Calculate exploration efficiency
    const pullsPerArm = finalArms.map(a => a.history.length);
    const maxMean = Math.max(...finalArms.map(a => a.meanPayout));
    const theoreticalMax = maxMean * totalRounds;
    const efficiency = Math.min(100, Math.round((finalYield / theoreticalMax) * 100));

    // Logic and Risk adjustments
    const logicDelta = Math.min(18, Math.max(4, Math.round(efficiency * 0.15)));
    const riskDelta = pullsPerArm[2] > 2 ? 14 : 8; // Rewarded for measured exploration

    onComplete(finalYield, {
      logic: logicDelta,
      risk: riskDelta
    });

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  return (
    <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-primary">Bayesian Bandit Decision Engine</h3>
            <p className="text-xs text-muted font-mono">Exploration vs Exploitation Trade-off Under Risk</p>
          </div>
        </div>

        {gameState === 'playing' && (
          <div className="flex items-center gap-4 text-xs font-mono text-muted">
            <span>Decision <strong className="text-primary">{round}</strong>/{totalRounds}</span>
            <span>Yield: <strong className="text-emerald-600">{totalYield} pts</strong></span>
          </div>
        )}
      </div>

      {/* Intro Screen */}
      {gameState === 'intro' && (
        <div className="py-8 text-center space-y-6">
          <div className="max-w-md mx-auto space-y-3">
            <h4 className="text-xl font-medium text-primary">Multi-Armed Strategic Bandit</h4>
            <p className="text-xs text-secondary leading-relaxed">
              You have <strong>10 decision rounds</strong> to maximize cumulative cognitive return across 3 probability channels. 
              Each channel has an unknown distribution of rewards. Learn quickly, test assumptions, and shift capital to the highest-yielding opportunity.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-left">
            <div className="p-3 bg-white/50 rounded-2xl border border-black/5 space-y-1">
              <span className="text-[10px] font-bold text-emerald-600 uppercase block">Low Volatility</span>
              <p className="text-[11px] text-muted">Reliable, stable payouts with minimal variance.</p>
            </div>
            <div className="p-3 bg-white/50 rounded-2xl border border-black/5 space-y-1">
              <span className="text-[10px] font-bold text-accent-purple uppercase block">Balanced</span>
              <p className="text-[11px] text-muted">Moderate upside with reasonable consistency.</p>
            </div>
            <div className="p-3 bg-white/50 rounded-2xl border border-black/5 space-y-1">
              <span className="text-[10px] font-bold text-amber-600 uppercase block">High Beta</span>
              <p className="text-[11px] text-muted">Wide swings, potential jackpot or shallow returns.</p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Start Decision Rounds
            </button>
          </div>
        </div>
      )}

      {/* Playing Screen */}
      {gameState === 'playing' && (
        <div className="py-4 space-y-6">
          {lastPayout && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-2xl text-center text-xs text-emerald-700 dark:text-emerald-300 font-mono"
            >
              Round {round - 1} result: <strong>+{lastPayout.amount} Points</strong> yielded!
            </motion.div>
          )}

          {/* Decision Arms */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {arms.map((arm) => {
              const pulls = arm.history.length;
              const avg = pulls > 0 
                ? Math.round(arm.history.reduce((a, b) => a + b, 0) / pulls) 
                : 0;

              return (
                <div
                  key={arm.id}
                  className={cn(
                    "p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-4 bg-white/60 dark:bg-black/15 shadow-sm"
                  )}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-muted block">{arm.type}</span>
                    <h4 className="text-base font-bold text-primary">{arm.name}</h4>
                  </div>

                  <div className="py-2 space-y-1 bg-white/50 dark:bg-black/20 p-3 rounded-2xl border border-black/5">
                    <div className="flex justify-between text-[10px] font-mono text-muted">
                      <span>Explored:</span>
                      <strong className="text-primary">{pulls} times</strong>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-muted">
                      <span>Sample Avg:</span>
                      <strong className="text-primary">{pulls > 0 ? `${avg} pts` : 'Unknown'}</strong>
                    </div>
                  </div>

                  {/* Past pulls sparkline dots */}
                  <div className="flex items-center gap-1 h-4 overflow-hidden">
                    {arm.history.map((h, i) => (
                      <span
                        key={i}
                        title={`${h} pts`}
                        className="w-2.5 h-2.5 rounded-full bg-accent-purple/60"
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => pullArm(arm.id)}
                    className="w-full py-3 bg-primary hover:bg-primary/90 text-main rounded-2xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer shadow-sm"
                  >
                    Allocate Decision
                  </button>
                </div>
              );
            })}
          </div>

          {/* Progress Indicator */}
          <div className="max-w-md mx-auto pt-2">
            <div className="flex justify-between text-[10px] font-mono text-muted mb-1">
              <span>Decision Horizon</span>
              <span>{totalRounds - round + 1} remaining</span>
            </div>
            <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${(round / totalRounds) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Finished Screen */}
      {gameState === 'finished' && (
        <div className="py-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-2xl font-serif italic text-primary">Decision Calibration Complete</h4>
            <p className="text-xs text-muted font-mono mt-1">Bayesian exploration-exploitation efficiency computed</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Total Yield</span>
              <span className="text-xl font-bold font-mono text-primary">
                {totalYield} pts
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Efficiency</span>
              <span className="text-xl font-bold font-mono text-primary">
                {Math.round((totalYield / 750) * 100)}%
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Score</span>
              <span className="text-xl font-bold font-mono text-amber-600">
                +{totalYield} XP
              </span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-2xl max-w-md mx-auto text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 text-left">
            <Sparkles className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>
              <strong>Twin Sync:</strong> Probabilistic risk calibration updated (+15 Logic Reasoning, +12 Risk Tolerance Calibration).
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={startGame}
              className="px-6 py-2.5 bg-white/80 hover:bg-white text-secondary rounded-full text-xs font-bold uppercase tracking-wider border border-black/10 transition-all flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Re-calibrate
            </button>
            {onExit && (
              <button
                onClick={onExit}
                className="px-6 py-2.5 bg-amber-500 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:brightness-105 transition-all shadow-sm cursor-pointer"
              >
                Back to Lab
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
