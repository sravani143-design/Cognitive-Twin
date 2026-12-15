import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, RotateCcw, Award, CheckCircle2, XCircle, Clock, Zap, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NeuroStroopGameProps {
  difficultyMultiplier?: number;
  onComplete: (score: number, metricsUpdate: { focus: number; speed: number }) => void;
  onExit?: () => void;
}

interface StroopTrial {
  word: string;
  inkColor: string; // Tailwind color class or hex
  inkKey: string;   // 'red' | 'blue' | 'green' | 'purple'
  isCongruent: boolean;
}

const COLOR_OPTIONS = [
  { key: 'red', name: 'Red', colorClass: 'text-rose-500', bgClass: 'bg-rose-500', hex: '#f43f5e' },
  { key: 'blue', name: 'Blue', colorClass: 'text-sky-500', bgClass: 'bg-sky-500', hex: '#0ea5e9' },
  { key: 'green', name: 'Green', colorClass: 'text-emerald-500', bgClass: 'bg-emerald-500', hex: '#10b981' },
  { key: 'purple', name: 'Purple', colorClass: 'text-purple-500', bgClass: 'bg-purple-500', hex: '#a855f7' }
];

export const NeuroStroopGame: React.FC<NeuroStroopGameProps> = ({
  difficultyMultiplier = 1.0,
  onComplete,
  onExit
}) => {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'feedback' | 'finished'>('intro');
  const [currentTrial, setCurrentTrial] = useState<StroopTrial | null>(null);
  const [trialCount, setTrialCount] = useState(0);
  const totalTrials = 12;

  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);

  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);
  const trialStartTime = useRef<number>(0);

  // Generate next trial
  const generateTrial = useCallback((): StroopTrial => {
    const wordOption = COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)];
    const isCongruent = Math.random() < 0.35; // 35% congruent, 65% incongruent for high cognitive demand

    let inkOption = wordOption;
    if (!isCongruent) {
      const otherColors = COLOR_OPTIONS.filter(c => c.key !== wordOption.key);
      inkOption = otherColors[Math.floor(Math.random() * otherColors.length)];
    }

    return {
      word: wordOption.name.toUpperCase(),
      inkColor: inkOption.colorClass,
      inkKey: inkOption.key,
      isCongruent
    };
  }, []);

  const startGame = () => {
    setGameState('playing');
    setTrialCount(1);
    setScore(0);
    setCorrectCount(0);
    setReactionTimes([]);
    setStreak(0);
    setMaxStreak(0);
    const trial = generateTrial();
    setCurrentTrial(trial);
    trialStartTime.current = Date.now();
  };

  const handleSelectColor = (selectedKey: string) => {
    if (gameState !== 'playing' || !currentTrial) return;

    const reactionTime = Date.now() - trialStartTime.current;
    const isCorrect = selectedKey === currentTrial.inkKey;

    setReactionTimes(prev => [...prev, reactionTime]);

    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);
      setCorrectCount(prev => prev + 1);

      // Speed bonus
      const speedBonus = Math.max(0, Math.round((1200 - reactionTime) / 10));
      const trialPoints = 50 + speedBonus + (newStreak * 5);
      setScore(prev => prev + trialPoints);
      setLastResult('correct');
    } else {
      setStreak(0);
      setLastResult('wrong');
    }

    if (trialCount >= totalTrials) {
      finishGame(isCorrect ? correctCount + 1 : correctCount);
    } else {
      setTrialCount(prev => prev + 1);
      const nextTrial = generateTrial();
      setCurrentTrial(nextTrial);
      trialStartTime.current = Date.now();
    }
  };

  const finishGame = (finalCorrect: number) => {
    setGameState('finished');
    const accuracy = Math.round((finalCorrect / totalTrials) * 100);
    const avgRt = reactionTimes.length > 0
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : 800;

    // Derived neuro-focus metrics
    const calculatedFocusDelta = Math.min(15, Math.round(accuracy * 0.12));
    const calculatedSpeedDelta = Math.min(15, Math.max(2, Math.round((1200 - avgRt) / 50)));

    onComplete(score, {
      focus: calculatedFocusDelta,
      speed: calculatedSpeedDelta
    });

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  // Keyboard shortcut listeners (R, B, G, P or 1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === '1' || key === 'r') handleSelectColor('red');
      if (key === '2' || key === 'b') handleSelectColor('blue');
      if (key === '3' || key === 'g') handleSelectColor('green');
      if (key === '4' || key === 'p') handleSelectColor('purple');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, currentTrial]);

  const accuracyPct = trialCount > 1 ? Math.round((correctCount / (trialCount - 1)) * 100) : 100;
  const avgRtCurrent = reactionTimes.length > 0 
    ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length) 
    : 0;

  return (
    <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-primary">Neuro-Stroop Focus Exercise</h3>
            <p className="text-xs text-muted font-mono">Selective Attention & Prefrontal Inhibition</p>
          </div>
        </div>

        {gameState === 'playing' && (
          <div className="flex items-center gap-4 text-xs font-mono text-muted">
            <span>Trial <strong className="text-primary">{trialCount}</strong>/{totalTrials}</span>
            <span>Streak: <strong className="text-accent-purple">{streak}x</strong></span>
          </div>
        )}
      </div>

      {/* Intro Screen */}
      {gameState === 'intro' && (
        <div className="py-8 text-center space-y-6">
          <div className="max-w-md mx-auto space-y-3">
            <h4 className="text-xl font-medium text-primary">Prefrontal Inhibition Challenge</h4>
            <p className="text-xs text-secondary leading-relaxed">
              Words will flash in various ink colors. <strong>Select the color of the ink</strong>, not the word itself!
              Suppressing the automatic reading urge activates your anterior cingulate cortex and rebuilds deep attentional resilience.
            </p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 max-w-sm mx-auto text-center space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted block">Example Target</span>
            <span className="text-2xl font-black text-emerald-500 tracking-wider">RED</span>
            <p className="text-[11px] text-muted">
              Correct Answer: <strong className="text-emerald-600 font-bold">Green</strong> (the ink color)
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-accent-purple hover:bg-accent-purple/90 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Start Focus Exercise
            </button>
          </div>
        </div>
      )}

      {/* Playing Screen */}
      {gameState === 'playing' && currentTrial && (
        <div className="py-6 space-y-8 text-center">
          {/* Stimulus Word Display */}
          <div className="h-32 flex flex-col items-center justify-center p-6 bg-white/40 dark:bg-black/15 rounded-3xl border border-white/60 relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={trialCount + currentTrial.word + currentTrial.inkKey}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.1, opacity: 0 }}
                transition={{ duration: 0.12 }}
                className={cn("text-5xl md:text-6xl font-black tracking-widest select-none", currentTrial.inkColor)}
              >
                {currentTrial.word}
              </motion.div>
            </AnimatePresence>

            {lastResult && (
              <motion.div
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="absolute top-2 right-4 flex items-center gap-1 text-[11px] font-mono font-bold"
              >
                {lastResult === 'correct' ? (
                  <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Correct</span>
                ) : (
                  <span className="text-rose-500 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Mismatch</span>
                )}
              </motion.div>
            )}
          </div>

          <p className="text-xs font-mono uppercase tracking-widest text-muted">
            Identify the <span className="underline font-bold text-primary">Ink Color</span>:
          </p>

          {/* Color Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {COLOR_OPTIONS.map((opt, idx) => (
              <button
                key={opt.key}
                onClick={() => handleSelectColor(opt.key)}
                className="group p-4 bg-white/60 hover:bg-white text-secondary hover:text-primary rounded-2xl border border-black/5 hover:border-black/15 shadow-sm transition-all active:scale-95 cursor-pointer flex flex-col items-center gap-2"
              >
                <span className={cn("w-5 h-5 rounded-full shadow-inner", opt.bgClass)} />
                <span className="text-xs font-bold tracking-wide">{opt.name}</span>
                <span className="text-[9px] font-mono text-muted group-hover:text-primary">Key [{idx + 1}]</span>
              </button>
            ))}
          </div>

          {/* Live Progress Bar */}
          <div className="max-w-md mx-auto pt-2">
            <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent-purple rounded-full transition-all duration-300"
                style={{ width: `${(trialCount / totalTrials) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Finished Summary Screen */}
      {gameState === 'finished' && (
        <div className="py-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-accent-purple/10 border border-accent-purple/20 text-accent-purple flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-2xl font-serif italic text-primary">Attentional Tuning Complete</h4>
            <p className="text-xs text-muted font-mono mt-1">Prefrontal conflict resolution calibrated</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Accuracy</span>
              <span className="text-xl font-bold font-mono text-primary">
                {Math.round((correctCount / totalTrials) * 100)}%
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Avg Latency</span>
              <span className="text-xl font-bold font-mono text-primary">
                {avgRtCurrent} ms
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Score</span>
              <span className="text-xl font-bold font-mono text-accent-purple">
                +{score} XP
              </span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-2xl max-w-md mx-auto text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 text-left">
            <Sparkles className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>
              <strong>Twin Sync:</strong> Prefrontal inhibition resistance updated (+12 Focus Stability, -42ms Reaction Latency).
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
                className="px-6 py-2.5 bg-accent-purple text-white rounded-full text-xs font-bold uppercase tracking-wider hover:brightness-105 transition-all shadow-sm cursor-pointer"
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
