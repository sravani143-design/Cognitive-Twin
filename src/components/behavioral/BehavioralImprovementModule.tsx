import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, Target, Zap, Clock, Sparkles, BookOpen, CheckCircle2, ChevronRight, 
  RotateCcw, Sliders, Shield, Award, Users, Download, Upload, Play, Filter,
  Activity, ArrowRight, Check, RefreshCw, BarChart3, Shuffle, TrendingUp
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { 
  analyzeTwinTraits, 
  RESEARCH_BACKED_SUGGESTIONS, 
  SCALABILITY_PRESETS,
  BehavioralSuggestion, 
  ScalabilityProfile 
} from './behavioralAnalysis';
import { NeuroStroopGame } from './NeuroStroopGame';
import { SpatialMemoryGame } from './SpatialMemoryGame';
import { DecisionBanditGame } from './DecisionBanditGame';
import { TaskSwitchGame } from './TaskSwitchGame';
import { DailyCheckInView } from './DailyCheckInView';
import { HabitStreakTracker } from './HabitStreakTracker';
import { hasValidKey } from '../../services/geminiService';

interface BehavioralImprovementModuleProps {
  metrics: any;
  insights?: any;
  onUpdateMetrics?: (updater: (prev: any) => any) => void;
  onNavigateTab?: (tab: string) => void;
}

export const BehavioralImprovementModule: React.FC<BehavioralImprovementModuleProps> = ({
  metrics,
  insights,
  onUpdateMetrics,
  onNavigateTab
}) => {
  // Navigation tabs within this module
  const [activeView, setActiveView] = useState<'suggestions' | 'games' | 'checkin' | 'streaks' | 'scalability'>('suggestions');
  
  // Selected category filter for suggestions
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(null);

  // Active game mode
  const [activeGame, setActiveGame] = useState<'stroop' | 'memory_matrix' | 'decision_bandit' | 'task_switch' | null>(null);

  // Adopted habits state persisted in localStorage
  const [adoptedHabits, setAdoptedHabits] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('COGNITIVE_TWIN_ADOPTED_HABITS');
      return saved ? JSON.parse(saved) : ['attn_ultradian_sprints'];
    } catch (e) {
      return ['attn_ultradian_sprints'];
    }
  });

  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('COGNITIVE_TWIN_HABIT_STEPS');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  // Scalability state
  const [selectedPresetId, setSelectedPresetId] = useState<string>('personal_adaptive');
  const [routineDuration, setRoutineDuration] = useState<'micro' | 'standard' | 'deep'>('standard');
  const [difficultyLevel, setDifficultyLevel] = useState<number>(2); // 1 to 4
  const [aiEngineMode, setAiEngineMode] = useState<'hybrid' | 'heuristic'>('hybrid');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Session XP and exercise history
  const [trainingHistory, setTrainingHistory] = useState<{ id: string; name: string; score: number; date: string }[]>(() => {
    try {
      const saved = localStorage.getItem('COGNITIVE_TRAINING_HISTORY');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('COGNITIVE_TWIN_ADOPTED_HABITS', JSON.stringify(adoptedHabits));
    } catch (e) {}
  }, [adoptedHabits]);

  useEffect(() => {
    try {
      localStorage.setItem('COGNITIVE_TWIN_HABIT_STEPS', JSON.stringify(completedSteps));
    } catch (e) {}
  }, [completedSteps]);

  useEffect(() => {
    try {
      localStorage.setItem('COGNITIVE_TRAINING_HISTORY', JSON.stringify(trainingHistory));
    } catch (e) {}
  }, [trainingHistory]);

  // Run trait analysis engine
  const analysis = analyzeTwinTraits(metrics);
  const currentPreset = SCALABILITY_PRESETS.find(p => p.id === selectedPresetId) || SCALABILITY_PRESETS[0];

  // Filter suggestions
  const displayedSuggestions = analysis.recommendedSuggestions.filter(s => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'focus' && s.category === 'Focus & Attention') return true;
    if (categoryFilter === 'memory' && s.category === 'Working Memory') return true;
    if (categoryFilter === 'decision' && s.category === 'Decision-Making') return true;
    if (categoryFilter === 'flexibility' && s.category === 'Cognitive Flexibility') return true;
    if (categoryFilter === 'resilience' && s.category === 'Stress & Resilience') return true;
    return false;
  });

  const toggleAdoptHabit = (suggestionId: string) => {
    setAdoptedHabits(prev => {
      const exists = prev.includes(suggestionId);
      if (exists) return prev.filter(id => id !== suggestionId);
      return [...prev, suggestionId];
    });

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  const toggleStep = (stepId: string) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  const handleExerciseComplete = (
    gameName: string, 
    score: number, 
    metricsDelta: Record<string, number>
  ) => {
    // Record in history
    const entry = {
      id: Date.now().toString(),
      name: gameName,
      score,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setTrainingHistory(prev => [entry, ...prev.slice(0, 19)]);

    // Update parent metrics if updater function is provided
    if (onUpdateMetrics) {
      onUpdateMetrics((prev: any) => {
        const next = { ...prev };
        if (metricsDelta.focus) next.focusScore = Math.min(100, (next.focusScore || 70) + metricsDelta.focus);
        if (metricsDelta.speed) next.speedScore = Math.min(100, (next.speedScore || 70) + metricsDelta.speed);
        if (metricsDelta.memory) next.memoryScore = Math.min(100, (next.memoryScore || 70) + metricsDelta.memory);
        if (metricsDelta.spatial) next.spatialScore = Math.min(100, (next.spatialScore || 70) + metricsDelta.spatial);
        if (metricsDelta.logic) next.logicScore = Math.min(100, (next.logicScore || 70) + metricsDelta.logic);
        if (metricsDelta.risk) next.riskScore = Math.min(100, (next.riskScore || 70) + metricsDelta.risk);
        if (metricsDelta.abstract) next.abstractScore = Math.min(100, (next.abstractScore || 70) + metricsDelta.abstract);
        next.timestamp = Date.now();
        return next;
      });
    }

    try {
      window.dispatchEvent(new CustomEvent('cognitive-success-particles', { detail: { type: 'milestone' } }));
    } catch (e) {}
  };

  const exportCohortConfig = () => {
    const configPayload = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      preset: currentPreset,
      routineDuration,
      difficultyLevel,
      aiEngineMode,
      targetTraits: analysis.rankedTraits.slice(0, 3),
      recommendedSuggestions: analysis.recommendedSuggestions.map(s => s.id)
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(configPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `cognitive_behavioral_profile_${selectedPresetId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportNotice("Cohort configuration exported successfully.");
    setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* 1. Header & Cognitive Twin Overview */}
      <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/5 pb-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-accent-purple/10 border border-accent-purple/20 text-accent-purple">
              <Brain className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-muted font-mono">
                <span>Cognitive Twin Analysis</span>
                <span aria-hidden="true">·</span>
                <span>Behavioral Architecture</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif italic text-primary">Behavioral Improvement Engine</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white/40 dark:bg-black/10 p-1.5 rounded-2xl border border-black/5 self-start md:self-auto">
            <button
              onClick={() => { setActiveGame(null); setActiveView('suggestions'); }}
              className={cn(
                "px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap",
                activeView === 'suggestions' && !activeGame
                  ? "bg-accent-purple text-white shadow-sm"
                  : "text-secondary hover:text-primary hover:bg-white/40"
              )}
            >
              Suggestions
            </button>
            <button
              onClick={() => { setActiveGame(null); setActiveView('games'); }}
              className={cn(
                "px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap",
                activeView === 'games' || !!activeGame
                  ? "bg-accent-purple text-white shadow-sm"
                  : "text-secondary hover:text-primary hover:bg-white/40"
              )}
            >
              Cognitive Gym
            </button>
            <button
              onClick={() => { setActiveGame(null); setActiveView('checkin'); }}
              className={cn(
                "px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap",
                activeView === 'checkin' && !activeGame
                  ? "bg-accent-purple text-white shadow-sm"
                  : "text-secondary hover:text-primary hover:bg-white/40"
              )}
            >
              Daily Check-in
            </button>
            <button
              onClick={() => { setActiveGame(null); setActiveView('streaks'); }}
              className={cn(
                "px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap",
                activeView === 'streaks' && !activeGame
                  ? "bg-accent-purple text-white shadow-sm"
                  : "text-secondary hover:text-primary hover:bg-white/40"
              )}
            >
              Habit Heatmap
            </button>
            <button
              onClick={() => { setActiveGame(null); setActiveView('scalability'); }}
              className={cn(
                "px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap",
                activeView === 'scalability' && !activeGame
                  ? "bg-accent-purple text-white shadow-sm"
                  : "text-secondary hover:text-primary hover:bg-white/40"
              )}
            >
              Scalability
            </button>
          </div>
        </div>

        {/* Cognitive Health Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Primary Friction Vector</span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-rose-500">{analysis.primaryDeficit.traitName}</strong>
              <span className="text-xs font-mono font-bold text-rose-500">{analysis.primaryDeficit.score}%</span>
            </div>
            <p className="text-[11px] text-muted">Ranked highest priority for targeted intervention</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Neuro-Plasticity Index</span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-accent-purple">{analysis.neuroPlasticityIndex} / 100</strong>
              <Sparkles className="w-4 h-4 text-accent-purple" />
            </div>
            <p className="text-[11px] text-muted">Room for behavioral conditioning & synaptic tuning</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Scalability Profile</span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-primary">{currentPreset.name.split(' ')[0]}</strong>
              <span className="text-[10px] font-mono text-muted uppercase">{routineDuration}</span>
            </div>
            <p className="text-[11px] text-muted">Configured for {currentPreset.recommendedFrequency}</p>
          </div>

          <div className="p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted block">Active Protocols</span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-emerald-600">{adoptedHabits.length} Adopted</strong>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-[11px] text-muted">{trainingHistory.length} gym workouts logged</p>
          </div>
        </div>
      </div>

      {/* 2. Active Game Modal / Container */}
      {activeGame && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          className="space-y-4"
        >
          <div className="flex justify-between items-center max-w-2xl mx-auto px-2">
            <button
              onClick={() => setActiveGame(null)}
              className="text-xs font-mono uppercase tracking-wider text-muted hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
            >
              ← Back to Overview
            </button>
            <span className="text-[10px] font-mono uppercase text-muted">
              Difficulty: Multiplier x{difficultyLevel * 0.5}
            </span>
          </div>

          {activeGame === 'stroop' && (
            <NeuroStroopGame 
              difficultyMultiplier={difficultyLevel * 0.5}
              onComplete={(s, m) => handleExerciseComplete('Neuro-Stroop Focus', s, m)}
              onExit={() => setActiveGame(null)}
            />
          )}

          {activeGame === 'memory_matrix' && (
            <SpatialMemoryGame 
              difficultyMultiplier={difficultyLevel * 0.5}
              onComplete={(s, m) => handleExerciseComplete('Spatial Matrix Recall', s, m)}
              onExit={() => setActiveGame(null)}
            />
          )}

          {activeGame === 'decision_bandit' && (
            <DecisionBanditGame 
              difficultyMultiplier={difficultyLevel * 0.5}
              onComplete={(s, m) => handleExerciseComplete('Bayesian Decision Bandit', s, m)}
              onExit={() => setActiveGame(null)}
            />
          )}

          {activeGame === 'task_switch' && (
            <TaskSwitchGame 
              difficultyMultiplier={difficultyLevel * 0.5}
              onComplete={(s, m) => handleExerciseComplete('Synaptic Rule-Shift', s, m)}
              onExit={() => setActiveGame(null)}
            />
          )}
        </motion.div>
      )}

      {/* 3. View: Suggestions & Research Protocols */}
      {!activeGame && activeView === 'suggestions' && (
        <div className="space-y-6">
          {/* Category Filter Bar */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-1.5 p-1 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 overflow-x-auto max-w-full">
              {[
                { id: 'all', label: 'All Protocols' },
                { id: 'focus', label: 'Focus & Attention' },
                { id: 'memory', label: 'Working Memory' },
                { id: 'decision', label: 'Decision-Making' },
                { id: 'flexibility', label: 'Flexibility' },
                { id: 'resilience', label: 'Resilience' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={cn(
                    "px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition-all cursor-pointer",
                    categoryFilter === cat.id
                      ? "bg-white text-primary shadow-sm font-bold"
                      : "text-muted hover:text-primary"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-muted font-mono">
              {displayedSuggestions.length} research-backed interventions
            </div>
          </div>

          {/* Suggestions List Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedSuggestions.map((suggestion) => {
              const isSelected = selectedSuggestionId === suggestion.id;
              const isAdopted = adoptedHabits.includes(suggestion.id);
              const traitScore = metrics?.[suggestion.traitKey] ?? 70;

              return (
                <div
                  key={suggestion.id}
                  className={cn(
                    "glow-card p-6 rounded-3xl space-y-4 transition-all duration-300 flex flex-col justify-between",
                    isSelected ? "ring-2 ring-accent-purple/40 bg-white/60 dark:bg-black/20" : "hover:border-black/15"
                  )}
                >
                  <div className="space-y-3">
                    {/* Header info */}
                    <div className="flex items-center justify-between text-xs text-muted font-mono">
                      <span>{suggestion.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Target Delta: +{suggestion.targetMetricDelta}</span>
                      <span aria-hidden="true">·</span>
                      <span>{suggestion.timeCommitment}</span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-primary">{suggestion.title}</h3>
                      <p className="text-xs text-muted font-mono mt-0.5">
                        Tuned for {suggestion.traitName} (Current baseline: {traitScore}%)
                      </p>
                    </div>

                    <div className="p-3 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 text-xs text-secondary leading-relaxed">
                      <strong>Identified Friction:</strong> {suggestion.symptomIdentified}
                    </div>

                    <p className="text-xs text-secondary leading-relaxed opacity-90">
                      {suggestion.neuroRationale}
                    </p>

                    {/* Scientific Citations */}
                    <div className="pt-2 border-t border-black/5 space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
                        Scientific Evidence ({suggestion.evidenceLevel})
                      </span>
                      {suggestion.citations.map((cite, i) => (
                        <p key={i} className="text-[11px] text-muted italic leading-snug">
                          {cite.authors} ({cite.year}). "{cite.title}". <em>{cite.journal}</em>.
                        </p>
                      ))}
                    </div>

                    {/* Expanded Protocol Steps */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-3 border-t border-black/5 space-y-3 overflow-hidden"
                        >
                          <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
                            Daily Execution Protocol
                          </span>
                          <div className="space-y-2">
                            {suggestion.protocolSteps.map((step) => {
                              const isStepDone = !!completedSteps[step.id];
                              return (
                                <div
                                  key={step.id}
                                  onClick={() => toggleStep(step.id)}
                                  className={cn(
                                    "p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3",
                                    isStepDone
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300"
                                      : "bg-white/50 dark:bg-black/15 border-black/5 hover:border-black/15"
                                  )}
                                >
                                  <div className={cn(
                                    "w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center shrink-0 transition-colors",
                                    isStepDone ? "bg-emerald-500 border-emerald-500 text-white" : "border-black/20"
                                  )}>
                                    {isStepDone && <Check className="w-2.5 h-2.5" />}
                                  </div>
                                  <div className="space-y-0.5">
                                    <p className="text-xs font-bold">{step.step}</p>
                                    <p className="text-[11px] text-muted">{step.detail}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="p-3 bg-accent-purple/10 border border-accent-purple/20 rounded-2xl text-xs text-accent-purple font-medium flex items-center gap-2">
                            <Sparkles className="w-4 h-4 shrink-0" />
                            <span><strong>Target Impact:</strong> {suggestion.expectedImpact}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Action Bar */}
                  <div className="pt-4 border-t border-black/5 flex items-center justify-between gap-3">
                    <button
                      onClick={() => setSelectedSuggestionId(isSelected ? null : suggestion.id)}
                      className="text-xs font-mono uppercase text-muted hover:text-primary transition-colors cursor-pointer"
                    >
                      {isSelected ? "Hide Protocol" : "View Protocol Steps"}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAdoptHabit(suggestion.id)}
                        className={cn(
                          "px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5",
                          isAdopted
                            ? "bg-emerald-500 text-white shadow-sm"
                            : "bg-white/60 hover:bg-white text-secondary border border-black/10"
                        )}
                      >
                        {isAdopted ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>{isAdopted ? "In Routine" : "Adopt Protocol"}</span>
                      </button>

                      <button
                        onClick={() => setActiveGame(suggestion.exerciseRecommended)}
                        className="px-4 py-2 bg-accent-purple hover:bg-accent-purple/90 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Gym Drill</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. View: Cognitive Gym (Mini-Games Directory) */}
      {!activeGame && activeView === 'games' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-serif italic text-primary">Interactive Cognitive Gym</h3>
              <p className="text-xs text-muted font-mono">Calibrated Mini-Games for Targeted Trait Conditioning</p>
            </div>
            <div className="text-xs font-mono text-muted">
              Intensity: Level {difficultyLevel} (Scale 1-4)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Game 1: Neuro-Stroop */}
            <div className="glow-card p-6 rounded-3xl space-y-4 hover:border-black/15 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
                    <Target className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Focus & Attention</span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-primary">Neuro-Stroop Focus Exercise</h4>
                  <p className="text-xs text-muted font-mono">Prefrontal conflict resolution & distractor inhibition</p>
                </div>

                <p className="text-xs text-secondary leading-relaxed">
                  Train your anterior cingulate cortex to resist conflicting semantic signals by rapidly naming ink colors while suppressing habitual word-reading impulses.
                </p>

                <div className="flex items-center gap-4 text-xs font-mono text-muted pt-2 border-t border-black/5">
                  <span>Duration: ~2 mins</span>
                  <span>Impact: +14 Focus Stability</span>
                </div>
              </div>

              <button
                onClick={() => setActiveGame('stroop')}
                className="w-full py-3 bg-accent-purple hover:bg-accent-purple/90 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Launch Focus Game
              </button>
            </div>

            {/* Game 2: Spatial Matrix */}
            <div className="glow-card p-6 rounded-3xl space-y-4 hover:border-black/15 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-accent-blue/10 text-accent-blue border border-accent-blue/20">
                    <Brain className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Working Memory</span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-primary">Spatial Matrix Working Memory</h4>
                  <p className="text-xs text-muted font-mono">Hippocampal sequence encoding & Corsi block tapping</p>
                </div>

                <p className="text-xs text-secondary leading-relaxed">
                  Memorize multi-node light sequences across an adaptive grid. Expands working memory buffers and accelerates spatial data retrieval.
                </p>

                <div className="flex items-center gap-4 text-xs font-mono text-muted pt-2 border-t border-black/5">
                  <span>Duration: ~3 mins</span>
                  <span>Impact: +16 Memory Span</span>
                </div>
              </div>

              <button
                onClick={() => setActiveGame('memory_matrix')}
                className="w-full py-3 bg-accent-blue hover:bg-accent-blue/90 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Launch Memory Game
              </button>
            </div>

            {/* Game 3: Bayesian Bandit */}
            <div className="glow-card p-6 rounded-3xl space-y-4 hover:border-black/15 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Decision-Making</span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-primary">Bayesian Bandit Decision Engine</h4>
                  <p className="text-xs text-muted font-mono">Probabilistic inference & exploration vs exploitation</p>
                </div>

                <p className="text-xs text-secondary leading-relaxed">
                  Allocate cognitive bets across hidden reward distributions under finite decision rounds. Balances risk appetite against expected payoff.
                </p>

                <div className="flex items-center gap-4 text-xs font-mono text-muted pt-2 border-t border-black/5">
                  <span>Duration: ~2 mins</span>
                  <span>Impact: +15 Logic & Risk Calibration</span>
                </div>
              </div>

              <button
                onClick={() => setActiveGame('decision_bandit')}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Launch Decision Game
              </button>
            </div>

            {/* Game 4: Task Switch */}
            <div className="glow-card p-6 rounded-3xl space-y-4 hover:border-black/15 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 border border-purple-500/20">
                    <Shuffle className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Cognitive Flexibility</span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-primary">Synaptic Rule-Shift Agility</h4>
                  <p className="text-xs text-muted font-mono">Task-switching latency & schema suppression</p>
                </div>

                <p className="text-xs text-secondary leading-relaxed">
                  Switch dynamically between digit and vowel classification on cue. Overcomes cognitive inertia and trains the prefrontal cortex to shift schemas smoothly.
                </p>

                <div className="flex items-center gap-4 text-xs font-mono text-muted pt-2 border-t border-black/5">
                  <span>Duration: ~2 mins</span>
                  <span>Impact: +14 Set-Shifting Agility</span>
                </div>
              </div>

              <button
                onClick={() => setActiveGame('task_switch')}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Launch Flexibility Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. View: Scalability & Deployment Center */}
      {!activeGame && activeView === 'scalability' && (
        <div className="space-y-8">
          {/* A. Routine Duration Scaling */}
          <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-serif italic text-primary">Routine Workload Scalability</h3>
                <p className="text-xs text-muted font-mono">Scale your daily cognitive conditioning commitment</p>
              </div>
              <Clock className="w-5 h-5 text-accent-purple" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'micro',
                  name: 'Micro-Dose Sprint',
                  time: '2–3 mins daily',
                  desc: '1 rapid mini-game + 1 somatic reset. Zero friction, ideal for busy workdays and desk intervals.',
                  sessions: '1 Game · 1 Habit'
                },
                {
                  id: 'standard',
                  name: 'Standard Neuro-Tune',
                  time: '10–15 mins daily',
                  desc: '2 targeted mini-games + protocol review + focus anchor. Balanced neuro-plasticity stimulus.',
                  sessions: '2 Games · Full Protocol'
                },
                {
                  id: 'deep',
                  name: 'Deep Immersion Block',
                  time: '25–40 mins session',
                  desc: 'Full battery of all 4 trait drills + Bayesian calibration + in-depth habit reflection.',
                  sessions: '4 Games · Comprehensive Battery'
                }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setRoutineDuration(opt.id as any)}
                  className={cn(
                    "p-5 rounded-2xl border text-left space-y-2 transition-all cursor-pointer",
                    routineDuration === opt.id
                      ? "bg-accent-purple/10 border-accent-purple text-primary shadow-sm"
                      : "bg-white/40 dark:bg-black/10 border-black/5 hover:border-black/15 text-secondary"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-primary">{opt.name}</span>
                    <span className="text-[10px] font-mono text-accent-purple font-bold">{opt.time}</span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{opt.desc}</p>
                  <span className="text-[9px] font-mono uppercase tracking-wider text-muted block pt-2 border-t border-black/5">
                    {opt.sessions}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* B. Enterprise & Cohort Scalability Presets */}
          <div className="glow-card p-6 md:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-serif italic text-primary">Cohort & Role Scalability Presets</h3>
                <p className="text-xs text-muted font-mono">Deploy tailored cognitive improvement regimens across teams and roles</p>
              </div>
              <Users className="w-5 h-5 text-accent-blue" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SCALABILITY_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={cn(
                      "p-5 rounded-2xl border transition-all cursor-pointer space-y-3",
                      isSelected
                        ? "bg-white/80 dark:bg-black/25 border-accent-purple shadow-sm ring-1 ring-accent-purple/30"
                        : "bg-white/40 dark:bg-black/10 border-black/5 hover:border-black/15"
                    )}
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-primary">{preset.name}</h4>
                      <span className="text-[10px] font-mono text-muted uppercase">Freq: {preset.recommendedFrequency.split(' ')[0]}</span>
                    </div>

                    <p className="text-xs text-secondary leading-relaxed">{preset.description}</p>

                    <div className="p-2.5 bg-black/5 rounded-xl text-[11px] text-muted space-y-1">
                      <div className="flex justify-between">
                        <span>Target Cohort:</span>
                        <strong className="text-primary">{preset.targetAudience}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Focus Trait Weights:</span>
                        <span className="font-mono text-primary">
                          F:{preset.focusWeights.focus * 100}% · M:{preset.focusWeights.memory * 100}% · D:{preset.focusWeights.decision * 100}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Export / Cohort Distribution Actions */}
            <div className="pt-4 border-t border-black/5 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-muted font-mono">
                {exportNotice ? (
                  <span className="text-emerald-600 font-bold">{exportNotice}</span>
                ) : (
                  <span>Export configuration for cohort distribution & team synchronization</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={exportCohortConfig}
                  className="px-5 py-2.5 bg-white/70 hover:bg-white text-secondary hover:text-primary rounded-xl text-xs font-bold uppercase tracking-wider border border-black/10 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" /> Export Cohort JSON
                </button>
              </div>
            </div>
          </div>

          {/* C. Algorithmic Difficulty & Engine Scalability */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Difficulty Auto-Scale */}
            <div className="glow-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-bold text-primary">Algorithmic Difficulty Scaling</h4>
                  <p className="text-xs text-muted font-mono">Tune game stimulus latency & distractor density</p>
                </div>
                <Sliders className="w-5 h-5 text-accent-purple" />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-xs font-mono">
                  <span>Intensity: Level {difficultyLevel}</span>
                  <span className="text-accent-purple font-bold">
                    {difficultyLevel === 1 && "Level 1: Foundation"}
                    {difficultyLevel === 2 && "Level 2: Applied (Recommended)"}
                    {difficultyLevel === 3 && "Level 3: High-Stakes Master"}
                    {difficultyLevel === 4 && "Level 4: Research-Grade Extreme"}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={difficultyLevel}
                  onChange={(e) => setDifficultyLevel(Number(e.target.value))}
                  className="w-full accent-accent-purple cursor-pointer"
                />

                <div className="flex justify-between text-[10px] font-mono text-muted">
                  <span>Level 1 (Gentle)</span>
                  <span>Level 2 (Active)</span>
                  <span>Level 3 (Intense)</span>
                  <span>Level 4 (Elite)</span>
                </div>
              </div>
            </div>

            {/* AI Engine Scalability */}
            <div className="glow-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-bold text-primary">Inference Engine Scalability</h4>
                  <p className="text-xs text-muted font-mono">Manage API throughput and zero-latency heuristics</p>
                </div>
                <Zap className="w-5 h-5 text-amber-500" />
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-3 bg-white/40 dark:bg-black/10 rounded-2xl border border-black/5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-secondary">Engine Architecture:</span>
                    <strong className="text-emerald-600 font-mono">Hybrid Edge + Cloud AI</strong>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-secondary">Offline Availability:</span>
                    <strong className="text-primary font-mono">100% Heuristic Fallback</strong>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-secondary">Concurrency Target:</span>
                    <span className="font-mono text-muted">Unlimited Client-Side Workers</span>
                  </div>
                </div>

                <p className="text-[11px] text-muted">
                  All exercises execute locally with zero network latency. Behavioral analytics scale seamlessly on-device without telemetry bottlenecks.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. View: Daily Check-in & Biometrics */}
      {!activeGame && activeView === 'checkin' && (
        <DailyCheckInView />
      )}

      {/* 7. View: Habit Streak Tracker & Calendar Heatmap */}
      {!activeGame && activeView === 'streaks' && (
        <div className="space-y-8">
          <HabitStreakTracker onQuickExerciseLaunch={(game) => setActiveGame(game as any)} />

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-serif italic text-primary">Adopted Habit Protocols</h3>
                <p className="text-xs text-muted font-mono">Daily Execution Checklists for Neuroplastic Conditioning</p>
              </div>
              <div className="text-xs font-mono text-emerald-600 font-bold">
                {adoptedHabits.length} Active Protocols
              </div>
            </div>

            {adoptedHabits.length === 0 ? (
              <div className="glow-card p-12 text-center rounded-3xl space-y-4">
                <Sparkles className="w-8 h-8 text-muted mx-auto" />
                <h4 className="text-base font-bold text-primary">No Active Protocols Adopted Yet</h4>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  Explore the Suggestions tab to select personalized neuro-cognitive routines that align with your growth goals.
                </p>
                <button
                  onClick={() => setActiveView('suggestions')}
                  className="px-6 py-2.5 bg-accent-purple text-white rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Browse Suggestions
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adoptedHabits.map((habitId) => {
                  const suggestion = RESEARCH_BACKED_SUGGESTIONS.find(s => s.id === habitId);
                  if (!suggestion) return null;

                  const completedCount = suggestion.protocolSteps.filter(st => completedSteps[st.id]).length;
                  const totalSteps = suggestion.protocolSteps.length;
                  const pct = Math.round((completedCount / totalSteps) * 100);

                  return (
                    <div key={habitId} className="glow-card p-6 rounded-3xl space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-mono uppercase text-muted block">{suggestion.category}</span>
                          <h4 className="text-base font-bold text-primary">{suggestion.title}</h4>
                        </div>
                        <span className="text-xs font-mono font-bold text-accent-purple">{pct}% Done</span>
                      </div>

                      <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent-purple rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-black/5">
                        {suggestion.protocolSteps.map(step => {
                          const isDone = !!completedSteps[step.id];
                          return (
                            <div
                              key={step.id}
                              onClick={() => toggleStep(step.id)}
                              className={cn(
                                "p-2.5 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-colors",
                                isDone ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-800" : "bg-white/40 border-black/5"
                              )}
                            >
                              <span>{step.step}</span>
                              <div className={cn(
                                "w-4 h-4 rounded-full border flex items-center justify-center shrink-0",
                                isDone ? "bg-emerald-500 border-emerald-500 text-white" : "border-black/20"
                              )}>
                                {isDone && <Check className="w-2.5 h-2.5" />}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <button
                          onClick={() => toggleAdoptHabit(habitId)}
                          className="text-[11px] font-mono text-rose-500 hover:underline cursor-pointer"
                        >
                          Remove from Routine
                        </button>

                        <button
                          onClick={() => setActiveGame(suggestion.exerciseRecommended)}
                          className="px-3 py-1.5 bg-accent-purple text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" /> Practice Drill
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recent Training Log */}
            {trainingHistory.length > 0 && (
              <div className="glow-card p-6 rounded-3xl space-y-4">
                <h4 className="text-sm font-bold text-primary">Recent Cognitive Gym Workouts</h4>
                <div className="divide-y divide-black/5">
                  {trainingHistory.map(item => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-accent-purple" />
                        <span className="font-medium text-primary">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono text-muted">
                        <span className="text-emerald-600 font-bold">+{item.score} XP</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
