import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shuffle, RotateCcw, Award, Sparkles, Zap, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface TaskSwitchGameProps {
  difficultyMultiplier?: number;
  onComplete: (score: number, metricsUpdate: { abstract: number; speed: number }) => void;
  onExit?: () => void;
}

interface StimulusItem {
  letter: string;   // A, E, I, U (vowel) or G, K, M, R (consonant)
  digit: number;    // 2, 4, 6, 8 (even) or 3, 5, 7, 9 (odd)
  rule: 'number' | 'letter'; // which rule applies this trial
  isSwitch: boolean; // whether rule shifted from previous trial
}

const VOWELS = ['A', 'E', 'I', 'U'];
const CONSONANTS = ['G', 'K', 'M', 'R'];
const EVENS = [2, 4, 6, 8];
const ODDS = [3, 5, 7, 9];

export const TaskSwitchGame: React.FC<TaskSwitchGameProps> = ({
  difficultyMultiplier = 1.0,
  onComplete,
  onExit
}) => {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'finished'>('intro');
  const [trialCount, setTrialCount] = useState(0);
  const totalTrials = 12;

  const [currentStimulus, setCurrentStimulus] = useState<StimulusItem | null>(null);
  const [lastRule, setLastRule] = useState<'number' | 'letter'>('number');
  const [reactionTimes, setReactionTimes] = useState<{ switch: number[]; repeat: number[] }>({
    switch: [],
    repeat: []
  });

  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);

  const trialStartTime = useRef<number>(0);

  const generateTrial = useCallback((prevRule: 'number' | 'letter'): StimulusItem => {
    // 50% chance of switching rule
    const rule: 'number' | 'letter' = Math.random() < 0.5 ? 'number' : 'letter';
    const isSwitch = rule !== prevRule;

    const isVowel = Math.random() < 0.5;
    const letter = isVowel 
      ? VOWELS[Math.floor(Math.random() * VOWELS.length)]
      : CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)];

    const isEven = Math.random() < 0.5;
    const digit = isEven 
      ? EVENS[Math.floor(Math.random() * EVENS.length)]
      : ODDS[Math.floor(Math.random() * ODDS.length)];

    return { letter, digit, rule, isSwitch };
  }, []);

  const startGame = () => {
    setTrialCount(1);
    setScore(0);
    setCorrectCount(0);
    setReactionTimes({ switch: [], repeat: [] });
    setGameState('playing');
    const firstRule: 'number' | 'letter' = 'number';
    setLastRule(firstRule);
    const stimulus = generateTrial(firstRule);
    setCurrentStimulus(stimulus);
    trialStartTime.current = Date.now();
  };

  const handleAnswer = (choice: 'even' | 'odd' | 'vowel' | 'consonant') => {
    if (gameState !== 'playing' || !currentStimulus) return;

    const rt = Date.now() - trialStartTime.current;
    let isCorrect = false;

    if (currentStimulus.rule === 'number') {
      const isEven = currentStimulus.digit % 2 === 0;
      isCorrect = (choice === 'even' && isEven) || (choice === 'odd' && !isEven);
    } else {
      const isVowel = VOWELS.includes(currentStimulus.letter);
      isCorrect = (choice === 'vowel' && isVowel) || (choice === 'consonant' && !isVowel);
    }

    // Record RT for switch cost calculation
    if (currentStimulus.isSwitch) {
      setReactionTimes(prev => ({ ...prev, switch: [...prev.switch, rt] }));
    } else {
      setReactionTimes(prev => ({ ...prev, repeat: [...prev.repeat, rt] }));
    }

    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      const speedBonus = Math.max(0, Math.round((1400 - rt) / 10));
      setScore(prev => prev + 60 + speedBonus);
      setLastResult('correct');
    } else {
      setLastResult('wrong');
    }

    if (trialCount >= totalTrials) {
      finishGame(isCorrect ? correctCount + 1 : correctCount);
    } else {
      setTrialCount(prev => prev + 1);
      const nextRule = currentStimulus.rule;
      setLastRule(nextRule);
      const nextStimulus = generateTrial(nextRule);
      setCurrentStimulus(nextStimulus);
      trialStartTime.current = Date.now();
    }
  };

  const finishGame = (finalCorrect: number) => {
    setGameState('finished');
    const accuracy = Math.round((finalCorrect / totalTrials) * 100);

    const abstractDelta = Math.min(18, Math.max(4, Math.round(accuracy * 0.16)));
    const speedDelta = Math.min(15, Math.max(4, Math.round(accuracy * 0.12)));

    onComplete(score, {
      abstract: abstractDelta,
      speed: speedDelta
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
          <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-600">
            <Shuffle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-primary">Synaptic Rule-Shift Agility</h3>
            <p className="text-xs text-muted font-mono">Cognitive Flexibility & Schema Suppression</p>
          </div>
        </div>

        {gameState === 'playing' && (
          <div className="flex items-center gap-4 text-xs font-mono text-muted">
            <span>Trial <strong className="text-primary">{trialCount}</strong>/{totalTrials}</span>
            <span>Score: <strong className="text-purple-600">{score} XP</strong></span>
          </div>
        )}
      </div>

      {/* Intro Screen */}
      {gameState === 'intro' && (
        <div className="py-8 text-center space-y-6">
          <div className="max-w-md mx-auto space-y-3">
            <h4 className="text-xl font-medium text-primary">Task-Switching Challenge</h4>
            <p className="text-xs text-secondary leading-relaxed">
              Pairs of letters and numbers (e.g. <strong>"E 4"</strong>) will appear. 
              Watch the <strong>active rule banner</strong>! It will unpredictably shift between 
              <em>"Judge the Number"</em> and <em>"Judge the Letter"</em>. Suppress previous instructions and respond with agility.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-center">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
              <span className="text-[10px] font-bold text-purple-600 uppercase block">Rule: Number</span>
              <span className="text-xs font-medium text-primary">Even vs. Odd</span>
            </div>
            <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-2xl">
              <span className="text-[10px] font-bold text-sky-600 uppercase block">Rule: Letter</span>
              <span className="text-xs font-medium text-primary">Vowel vs. Consonant</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Start Flexibility Exercise
            </button>
          </div>
        </div>
      )}

      {/* Playing Screen */}
      {gameState === 'playing' && currentStimulus && (
        <div className="py-6 space-y-6 text-center">
          {/* Active Rule Banner */}
          <div className={cn(
            "p-3 rounded-2xl border transition-all inline-block px-8",
            currentStimulus.rule === 'number'
              ? "bg-purple-500/10 border-purple-500/30 text-purple-700"
              : "bg-sky-500/10 border-sky-500/30 text-sky-700"
          )}>
            <span className="text-[10px] font-mono uppercase tracking-widest block opacity-75">
              Active Rule {currentStimulus.isSwitch ? "• [RULE SWITCH!]" : "• [Repeated]"}
            </span>
            <strong className="text-base font-bold">
              {currentStimulus.rule === 'number' ? "IS THE NUMBER EVEN OR ODD?" : "IS THE LETTER A VOWEL OR CONSONANT?"}
            </strong>
          </div>

          {/* Stimulus Display */}
          <div className="h-28 flex items-center justify-center p-6 bg-white/40 dark:bg-black/15 rounded-3xl border border-white/60 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={trialCount + currentStimulus.letter + currentStimulus.digit}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.05, opacity: 0 }}
                className="text-5xl font-black font-mono tracking-widest text-primary"
              >
                {currentStimulus.letter} {currentStimulus.digit}
              </motion.div>
            </AnimatePresence>

            {lastResult && (
              <motion.div
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="absolute top-2 right-4 flex items-center gap-1 text-[11px] font-mono font-bold"
              >
                {lastResult === 'correct' ? (
                  <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Correct</span>
                ) : (
                  <span className="text-rose-500 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Inaccurate</span>
                )}
              </motion.div>
            )}
          </div>

          {/* Action Choice Buttons Depending on Rule */}
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            {currentStimulus.rule === 'number' ? (
              <>
                <button
                  onClick={() => handleAnswer('even')}
                  className="py-4 bg-white/70 hover:bg-white text-secondary hover:text-primary rounded-2xl border border-black/10 font-bold text-sm tracking-wide shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Even
                </button>
                <button
                  onClick={() => handleAnswer('odd')}
                  className="py-4 bg-white/70 hover:bg-white text-secondary hover:text-primary rounded-2xl border border-black/10 font-bold text-sm tracking-wide shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Odd
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleAnswer('vowel')}
                  className="py-4 bg-white/70 hover:bg-white text-secondary hover:text-primary rounded-2xl border border-black/10 font-bold text-sm tracking-wide shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Vowel
                </button>
                <button
                  onClick={() => handleAnswer('consonant')}
                  className="py-4 bg-white/70 hover:bg-white text-secondary hover:text-primary rounded-2xl border border-black/10 font-bold text-sm tracking-wide shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Consonant
                </button>
              </>
            )}
          </div>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto pt-2">
            <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-600 rounded-full transition-all duration-300"
                style={{ width: `${(trialCount / totalTrials) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Finished Screen */}
      {gameState === 'finished' && (
        <div className="py-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-purple-500/10 border border-purple-500/20 text-purple-600 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-2xl font-serif italic text-primary">Cognitive Flexibility Calibrated</h4>
            <p className="text-xs text-muted font-mono mt-1">Anterior cingulate set-shifting assessed</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Accuracy</span>
              <span className="text-xl font-bold font-mono text-primary">
                {Math.round((correctCount / totalTrials) * 100)}%
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Trials</span>
              <span className="text-xl font-bold font-mono text-primary">
                {totalTrials}
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Score</span>
              <span className="text-xl font-bold font-mono text-purple-600">
                +{score} XP
              </span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-2xl max-w-md mx-auto text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 text-left">
            <Sparkles className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>
              <strong>Twin Sync:</strong> Cognitive set-shifting updated (+14 Abstract Flexibility, +10 Processing Speed).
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
                className="px-6 py-2.5 bg-purple-600 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:brightness-105 transition-all shadow-sm cursor-pointer"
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
