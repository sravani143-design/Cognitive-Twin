import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, RotateCcw, Award, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SpatialMemoryGameProps {
  difficultyMultiplier?: number;
  onComplete: (score: number, metricsUpdate: { memory: number; spatial: number }) => void;
  onExit?: () => void;
}

export const SpatialMemoryGame: React.FC<SpatialMemoryGameProps> = ({
  difficultyMultiplier = 1.0,
  onComplete,
  onExit
}) => {
  const [gameState, setGameState] = useState<'intro' | 'showing' | 'recalling' | 'finished'>('intro');
  const [level, setLevel] = useState(1);
  const maxLevel = 5;

  const [sequence, setSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [activeCell, setActiveCell] = useState<number | null>(null);

  const [score, setScore] = useState(0);
  const [maxSpanAchieved, setMaxSpanAchieved] = useState(3);
  const [mistakes, setMistakes] = useState(0);

  const gridSize = 9; // 3x3 grid (cells 0 to 8)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startLevel = (currentLevel: number) => {
    setUserSequence([]);
    setGameState('showing');
    setActiveCell(null);

    // Sequence length starts at 3 and grows with level
    const seqLength = 2 + currentLevel;
    const newSeq: number[] = [];
    for (let i = 0; i < seqLength; i++) {
      newSeq.push(Math.floor(Math.random() * gridSize));
    }
    setSequence(newSeq);

    // Playback sequence
    let step = 0;
    const intervalTime = Math.max(450, 750 / (1 + (currentLevel - 1) * 0.15));

    const playStep = () => {
      if (step < newSeq.length) {
        setActiveCell(newSeq[step]);
        timerRef.current = setTimeout(() => {
          setActiveCell(null);
          step++;
          timerRef.current = setTimeout(playStep, 250);
        }, intervalTime);
      } else {
        setActiveCell(null);
        setGameState('recalling');
      }
    };

    // Small initial delay before first flash
    timerRef.current = setTimeout(playStep, 600);
  };

  const startGame = () => {
    setLevel(1);
    setScore(0);
    setMistakes(0);
    setMaxSpanAchieved(3);
    startLevel(1);
  };

  const handleCellClick = (cellIndex: number) => {
    if (gameState !== 'recalling') return;

    // Flash tapped cell briefly
    setActiveCell(cellIndex);
    setTimeout(() => setActiveCell(null), 200);

    const nextExpected = sequence[userSequence.length];
    const newUserSeq = [...userSequence, cellIndex];
    setUserSequence(newUserSeq);

    if (cellIndex === nextExpected) {
      // Correct tap
      if (newUserSeq.length === sequence.length) {
        // Completed this level!
        const levelPoints = 100 * level;
        setScore(prev => prev + levelPoints);
        setMaxSpanAchieved(Math.max(maxSpanAchieved, sequence.length));

        if (level < maxLevel) {
          setLevel(prev => prev + 1);
          setTimeout(() => startLevel(level + 1), 800);
        } else {
          finishGame(level, mistakes);
        }
      }
    } else {
      // Mistake made
      setMistakes(prev => prev + 1);
      if (mistakes >= 1) {
        // End game on 2 mistakes
        finishGame(level, mistakes + 1);
      } else {
        // Re-try current level
        setTimeout(() => startLevel(level), 900);
      }
    }
  };

  const finishGame = (finalLevel: number, finalMistakes: number) => {
    setGameState('finished');
    const memoryDelta = Math.min(18, Math.max(5, finalLevel * 3.5));
    const spatialDelta = Math.min(16, Math.max(4, finalLevel * 3));

    onComplete(score, {
      memory: Math.round(memoryDelta),
      spatial: Math.round(spatialDelta)
    });

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-accent-blue/10 border border-accent-blue/20 text-accent-blue">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-primary">Spatial Matrix Working Memory</h3>
            <p className="text-xs text-muted font-mono">Hippocampal Visuospatial Sequence Recall</p>
          </div>
        </div>

        {gameState !== 'intro' && gameState !== 'finished' && (
          <div className="flex items-center gap-4 text-xs font-mono text-muted">
            <span>Level <strong className="text-primary">{level}</strong>/{maxLevel}</span>
            <span>Span: <strong className="text-accent-blue">{sequence.length} cells</strong></span>
          </div>
        )}
      </div>

      {/* Intro Screen */}
      {gameState === 'intro' && (
        <div className="py-8 text-center space-y-6">
          <div className="max-w-md mx-auto space-y-3">
            <h4 className="text-xl font-medium text-primary">Corsi Visuospatial Sequence</h4>
            <p className="text-xs text-secondary leading-relaxed">
              Observe the matrix as neural nodes illuminate sequentially. Once playback finishes, 
              <strong> reproduce the exact pattern</strong> in the order shown. Working memory span correlates directly with fluid analytical reasoning.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-[180px] mx-auto p-3 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div 
                key={i} 
                className={cn(
                  "w-10 h-10 rounded-xl transition-all border border-black/5",
                  i === 4 ? "bg-accent-blue text-white flex items-center justify-center font-bold text-xs" : "bg-white/60 dark:bg-black/20"
                )}
              >
                {i === 4 && "•"}
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-accent-blue hover:bg-accent-blue/90 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Initiate Memory Calibration
            </button>
          </div>
        </div>
      )}

      {/* Showing / Recalling Screen */}
      {(gameState === 'showing' || gameState === 'recalling') && (
        <div className="py-4 space-y-6 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className={cn(
              "text-xs font-mono uppercase tracking-widest px-3 py-1 rounded-full",
              gameState === 'showing' 
                ? "bg-amber-500/10 text-amber-600 border border-amber-500/20" 
                : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
            )}>
              {gameState === 'showing' ? "Memorize Sequence..." : "Your Turn: Tap the Sequence"}
            </span>
          </div>

          {/* 3x3 Matrix Grid */}
          <div className="grid grid-cols-3 gap-3.5 max-w-[280px] mx-auto p-4 bg-white/40 dark:bg-black/15 rounded-3xl border border-white/60 shadow-inner">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => {
              const isActive = activeCell === index;
              return (
                <motion.button
                  key={index}
                  whileHover={gameState === 'recalling' ? { scale: 1.05 } : {}}
                  whileTap={gameState === 'recalling' ? { scale: 0.95 } : {}}
                  onClick={() => handleCellClick(index)}
                  disabled={gameState !== 'recalling'}
                  className={cn(
                    "w-20 h-20 rounded-2xl transition-all duration-150 flex items-center justify-center border shadow-sm relative overflow-hidden",
                    gameState === 'recalling' ? "cursor-pointer" : "cursor-default",
                    isActive 
                      ? "bg-accent-blue text-white border-accent-blue shadow-lg shadow-accent-blue/30 scale-105" 
                      : "bg-white/80 dark:bg-black/30 border-black/5 hover:border-accent-blue/30"
                  )}
                >
                  <span className={cn(
                    "w-3 h-3 rounded-full transition-all",
                    isActive ? "bg-white scale-125" : "bg-black/10 dark:bg-white/10"
                  )} />
                </motion.button>
              );
            })}
          </div>

          {/* Progress indicators */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {sequence.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "w-2.5 h-2.5 rounded-full transition-all",
                  i < userSequence.length ? "bg-accent-blue" : "bg-black/10 dark:bg-white/10"
                )}
              />
            ))}
          </div>
        </div>
      )}

      {/* Finished Screen */}
      {gameState === 'finished' && (
        <div className="py-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-accent-blue/10 border border-accent-blue/20 text-accent-blue flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-2xl font-serif italic text-primary">Working Memory Calibrated</h4>
            <p className="text-xs text-muted font-mono mt-1">Spatial hippocampal buffer evaluated</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Peak Span</span>
              <span className="text-xl font-bold font-mono text-primary">
                {maxSpanAchieved} Nodes
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Level Reached</span>
              <span className="text-xl font-bold font-mono text-primary">
                {level} / {maxLevel}
              </span>
            </div>

            <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5">
              <span className="text-[10px] font-mono uppercase text-muted block">Score</span>
              <span className="text-xl font-bold font-mono text-accent-blue">
                +{score} XP
              </span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-2xl max-w-md mx-auto text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 text-left">
            <Sparkles className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>
              <strong>Twin Sync:</strong> Visuospatial working memory updated (+14 Memory Capacity, +11 Spatial Encoding).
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
                className="px-6 py-2.5 bg-accent-blue text-white rounded-full text-xs font-bold uppercase tracking-wider hover:brightness-105 transition-all shadow-sm cursor-pointer"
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
