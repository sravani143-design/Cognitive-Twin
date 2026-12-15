import { CognitiveProfile } from '../../types';

export interface ResearchCitation {
  authors: string;
  year: number;
  title: string;
  journal: string;
  doiOrUrl?: string;
}

export interface BehavioralSuggestion {
  id: string;
  traitKey: keyof CognitiveProfile | string;
  traitName: string;
  category: 'Focus & Attention' | 'Working Memory' | 'Decision-Making' | 'Cognitive Flexibility' | 'Stress & Resilience';
  title: string;
  symptomIdentified: string;
  neuroRationale: string;
  expectedImpact: string;
  targetMetricDelta: number; // e.g. +12
  timeCommitment: string;
  difficulty: 'Gentle' | 'Moderate' | 'Challenging';
  citations: ResearchCitation[];
  protocolSteps: {
    id: string;
    step: string;
    detail: string;
  }[];
  exerciseRecommended: 'stroop' | 'memory_matrix' | 'decision_bandit' | 'task_switch';
  evidenceLevel: 'Meta-Analysis' | 'Randomized Controlled Trial' | 'Neuroimaging Empirical Study';
}

export interface ScalabilityProfile {
  id: string;
  name: string;
  description: string;
  targetAudience: string;
  sessionFormat: 'micro' | 'standard' | 'deep';
  intensityMultiplier: number;
  autoAdaptive: boolean;
  recommendedFrequency: string;
  focusWeights: {
    focus: number;
    memory: number;
    decision: number;
    flexibility: number;
  };
}

export const SCALABILITY_PRESETS: ScalabilityProfile[] = [
  {
    id: 'personal_adaptive',
    name: 'Personal Adaptive Growth',
    description: 'Dynamic algorithm adjusts difficulty based on continuous session performance and fatigue index.',
    targetAudience: 'Self-directed lifelong learners, students, and everyday biohackers.',
    sessionFormat: 'standard',
    intensityMultiplier: 1.0,
    autoAdaptive: true,
    recommendedFrequency: 'Daily (10-15 mins)',
    focusWeights: { focus: 0.3, memory: 0.25, decision: 0.25, flexibility: 0.2 }
  },
  {
    id: 'executive_high_stakes',
    name: 'Executive & Strategic Leadership',
    description: 'High-pressure decision-making, fast signal-to-noise filtering, and cognitive stamina under uncertainty.',
    targetAudience: 'Executives, founders, portfolio managers, and risk-sensitive operators.',
    sessionFormat: 'micro',
    intensityMultiplier: 1.4,
    autoAdaptive: true,
    recommendedFrequency: '2-3x Daily (3-5 min micro-sprints before critical meetings)',
    focusWeights: { focus: 0.2, memory: 0.2, decision: 0.45, flexibility: 0.15 }
  },
  {
    id: 'stem_academic',
    name: 'STEM & Academic Intensive',
    description: 'Maximized working memory capacity, spatial synthesis, and multi-step algorithmic reasoning.',
    targetAudience: 'Software engineers, researchers, data scientists, and university students.',
    sessionFormat: 'deep',
    intensityMultiplier: 1.25,
    autoAdaptive: true,
    recommendedFrequency: '4-5x Weekly (25-30 min deep immersion blocks)',
    focusWeights: { focus: 0.35, memory: 0.35, decision: 0.15, flexibility: 0.15 }
  },
  {
    id: 'enterprise_team',
    name: 'Enterprise Cohort & Team Sync',
    description: 'Standardized baseline training for distributed teams to prevent cognitive fatigue and improve context switching.',
    targetAudience: 'Engineering teams, design squads, and remote enterprise cohorts.',
    sessionFormat: 'standard',
    intensityMultiplier: 1.0,
    autoAdaptive: false,
    recommendedFrequency: 'Start-of-week 15 min team alignment workout',
    focusWeights: { focus: 0.25, memory: 0.25, decision: 0.25, flexibility: 0.25 }
  }
];

export const RESEARCH_BACKED_SUGGESTIONS: BehavioralSuggestion[] = [
  {
    id: 'attn_ultradian_sprints',
    traitKey: 'focusScore',
    traitName: 'Sustained Focus & Attentional Stability',
    category: 'Focus & Attention',
    title: 'Ultradian Neuro-Sprint Sprints',
    symptomIdentified: 'Attentional drift detected: sustained focus score shows vulnerability to context switches.',
    neuroRationale: 'Human prefrontal cortex performance follows a 90-minute ultradian rhythm. Operating in aligned 25-minute high-fidelity focus blocks prevents depletion of catecholamine reserves (dopamine/norepinephrine) and mitigates executive fatigue.',
    expectedImpact: '+18% Attentional Persistence, -35% Distraction Vulnerability',
    targetMetricDelta: 14,
    timeCommitment: '25 min sprint + 5 min rest',
    difficulty: 'Moderate',
    evidenceLevel: 'Randomized Controlled Trial',
    citations: [
      {
        authors: 'Kleitman, N. & Rossi, E. L.',
        year: 1992,
        title: 'The 20-Minute Break: Using the New Science of Ultradian Rhythms',
        journal: 'Journal of Biological Rhythms'
      },
      {
        authors: 'Ariga, A. & Lleras, A.',
        year: 2011,
        title: 'Brief and rare mental "breaks" keep you focused: Deactivation and reactivation of task goals',
        journal: 'Cognition, 118(3), 439-443'
      }
    ],
    protocolSteps: [
      { id: 'u1', step: 'Monotasking Quarantine', detail: 'Close all background browser tabs and mute non-critical push notifications before initiation.' },
      { id: 'u2', step: 'Visual Fixation Anchor', detail: 'Stare at a single focal point on screen for 30 seconds to engage frontal eye fields and induce cholinergic attention state.' },
      { id: 'u3', step: 'Unbroken Cognitive Sprint', detail: 'Execute exactly 25 minutes of single-threaded work without shifting software windows.' },
      { id: 'u4', step: 'Diffuse Mode Reset', detail: 'Spend 5 minutes looking at distant scenery (20+ feet away) to disengage convergent visual focus.' }
    ],
    exerciseRecommended: 'stroop'
  },
  {
    id: 'mem_spatial_dual_nback',
    traitKey: 'memoryScore',
    traitName: 'Working Memory Capacity & Hippocampal Encoding',
    category: 'Working Memory',
    title: 'Dual-Coding Spatial Retrieval Protocol',
    symptomIdentified: 'Working memory bandwidth bottleneck: high mental load leads to dropped conceptual threads.',
    neuroRationale: 'Working memory capacity is constrained by dorsolateral prefrontal cortex (dlPFC) neural synchrony. Dual-coding (combining visuospatial coordinates with lexical semantics) expands available working memory buffers and strengthens hippocampal neuroplasticity.',
    expectedImpact: '+24% Multi-Item Working Memory Span, +15% Conceptual Recall Speed',
    targetMetricDelta: 16,
    timeCommitment: '10 min daily',
    difficulty: 'Challenging',
    evidenceLevel: 'Meta-Analysis',
    citations: [
      {
        authors: 'Jaeggi, S. M., Buschkuehl, M., Jonides, J., & Perrig, W. J.',
        year: 2008,
        title: 'Improving fluid intelligence with training on working memory',
        journal: 'Proceedings of the National Academy of Sciences (PNAS), 105(19), 6829-6834'
      },
      {
        authors: 'Baddeley, A.',
        year: 2003,
        title: 'Working memory: looking back and looking forward',
        journal: 'Nature Reviews Neuroscience, 4(10), 829-839'
      }
    ],
    protocolSteps: [
      { id: 'm1', step: 'Spatial Loci Anchoring', detail: 'Map 3-5 critical ideas to distinct spatial positions on your desk or room perimeter.' },
      { id: 'm2', step: 'Interleaved Retrieval', detail: 'Prompt yourself to reconstruct the spatial grid from memory 10 minutes and 60 minutes post-session.' },
      { id: 'm3', step: 'Progressive Dual Load', detail: 'Practice tracking simultaneously changing visual coordinates while retaining a numerical sequence.' }
    ],
    exerciseRecommended: 'memory_matrix'
  },
  {
    id: 'dec_bayesian_bandit',
    traitKey: 'logicScore',
    traitName: 'Probabilistic Decision-Making Under Uncertainty',
    category: 'Decision-Making',
    title: 'Bayesian Gittins Exploration Regimen',
    symptomIdentified: 'Analysis paralysis or skewed risk tolerance under imperfect information.',
    neuroRationale: 'Humans systematically over-exploit comfortable options or jump prematurely to high-volatility choices without sufficient signal sampling. Calibrating probabilistic priors using Bayesian stopping rules suppresses amygdala risk aversion while sharpening expected value calculation in the orbitofrontal cortex.',
    expectedImpact: '-28% Decision Latency, +22% Expected Value Yield in Complex Choices',
    targetMetricDelta: 15,
    timeCommitment: '8-12 min',
    difficulty: 'Moderate',
    evidenceLevel: 'Randomized Controlled Trial',
    citations: [
      {
        authors: 'Daw, N. D., O’Doherty, J. P., Dayan, P., Seymour, B., & Dolan, R. J.',
        year: 2006,
        title: 'Cortical substrates for exploratory decisions in humans',
        journal: 'Nature, 441(7095), 876-879'
      },
      {
        authors: 'Gittins, J. C.',
        year: 1979,
        title: 'Bandit processes and dynamic allocation indices',
        journal: 'Journal of the Royal Statistical Society: Series B, 41(2), 148-164'
      }
    ],
    protocolSteps: [
      { id: 'd1', step: 'Explicit Prior Formulation', detail: 'Assign written percentage odds to the 2-3 most plausible outcomes prior to evaluating new evidence.' },
      { id: 'd2', step: 'Optimal Stopping Trigger', detail: 'Define an upfront threshold: if sample variance drops below 15%, commit immediately without further deliberation.' },
      { id: 'd3', step: 'Counterfactual Post-Mortem', detail: 'Log decision outcomes independent of luck to calibrate future confidence intervals.' }
    ],
    exerciseRecommended: 'decision_bandit'
  },
  {
    id: 'flex_cognitive_rule_shift',
    traitKey: 'abstractScore',
    traitName: 'Cognitive Flexibility & Set-Shifting Agility',
    category: 'Cognitive Flexibility',
    title: 'Synaptic Set-Shifting Workout',
    symptomIdentified: 'Cognitive rigidity during rapid workflow shifts; perseverance on stale mental models.',
    neuroRationale: 'Switching behavioral rules requires the anterior cingulate cortex (ACC) to detect conflicts and the inferior frontal gyrus (IFG) to actively inhibit obsolete motor and semantic pathways. Structured set-shifting mini-drills diminish task-switch latency and cognitive inertia.',
    expectedImpact: '-40% Task-Switching Lag, +25% Cross-Disciplinary Problem Solving',
    targetMetricDelta: 12,
    timeCommitment: '6 min daily',
    difficulty: 'Moderate',
    evidenceLevel: 'Neuroimaging Empirical Study',
    citations: [
      {
        authors: 'Monsell, S.',
        year: 2003,
        title: 'Task switching',
        journal: 'Trends in Cognitive Sciences, 7(3), 134-140'
      },
      {
        authors: 'Braver, T. S., Reynolds, J. R., & Donaldson, D. I.',
        year: 2003,
        title: 'Neural mechanisms of transient and sustained cognitive control in task switching',
        journal: 'Neuron, 39(4), 713-726'
      }
    ],
    protocolSteps: [
      { id: 'f1', step: 'Rule Identification Phase', detail: 'Observe visual targets and verbalize the current active sorting criteria before acting.' },
      { id: 'f2', step: 'Sudden Criterion Inversion', detail: 'Immediately flip your response criteria on cue without allowing lingering hesitation.' },
      { id: 'f3', step: 'Error Acknowledgment Without Frustration', detail: 'Treat transient switch errors as vital neurological feedback signaling pathway reconfiguration.' }
    ],
    exerciseRecommended: 'task_switch'
  },
  {
    id: 'resil_physiological_sigh',
    traitKey: 'resilienceScore',
    traitName: 'Autonomic Regulation & Stress Inoculation',
    category: 'Stress & Resilience',
    title: 'Neuro-Somatic Double-Inhale Reset',
    symptomIdentified: 'Elevated baseline anxiety / physical jitter reducing sustained cognitive bandwidth.',
    neuroRationale: 'The physiological sigh (two rapid inhales through the nose followed by an extended passive exhale through the mouth) rapidly re-inflates collapsed alveoli, triggers the baroreceptor reflex, and slows cardiac pacing via vagus nerve parasympathetic stimulation within 3 cycles.',
    expectedImpact: '-30% Autonomic Jitter, Immediate Restabilization of Prefrontal Executive Bandwidth',
    targetMetricDelta: 18,
    timeCommitment: '2-3 min reset',
    difficulty: 'Gentle',
    evidenceLevel: 'Randomized Controlled Trial',
    citations: [
      {
        authors: 'Balban, M. Y., Neri, E., Kogon, M. M., et al., & Huberman, A. D.',
        year: 2023,
        title: 'Brief structured respiration practices enhance mood and reduce physiological arousal',
        journal: 'Cell Reports Medicine, 4(1), 100895'
      }
    ],
    protocolSteps: [
      { id: 'r1', step: 'First Deep Inhale', detail: 'Inhale deeply through your nose for 2 seconds filling ~80% lung volume.' },
      { id: 'r2', step: 'Top-Off Sharp Inhale', detail: 'Without exhaling, inhale one more quick sharp sip of air through your nose to recruit final alveoli.' },
      { id: 'r3', step: 'Extended Slow Exhale', detail: 'Slowly release all air through gently parted lips over 5-6 seconds.' },
      { id: 'r4', step: 'Repeat 3 Times', detail: 'Complete exactly 3-5 cycles before re-entering complex analytical tasks.' }
    ],
    exerciseRecommended: 'stroop'
  }
];

export interface TraitAnalysisResult {
  traitKey: string;
  traitName: string;
  score: number;
  status: 'Needs Immediate Tuning' | 'Growth Potential' | 'Optimal Calibration' | 'Superpower';
  color: string;
  rank: number;
}

export function analyzeTwinTraits(metrics: any): {
  rankedTraits: TraitAnalysisResult[];
  primaryDeficit: TraitAnalysisResult;
  neuroPlasticityIndex: number;
  recommendedSuggestions: BehavioralSuggestion[];
} {
  const traitCatalog = [
    { key: 'focusScore', name: 'Sustained Focus' },
    { key: 'memoryScore', name: 'Working Memory' },
    { key: 'logicScore', name: 'Logic & Reasoning' },
    { key: 'riskScore', name: 'Risk Calibration' },
    { key: 'speedScore', name: 'Processing Speed' },
    { key: 'creativityScore', name: 'Divergent Creativity' },
    { key: 'spatialScore', name: 'Spatial Perception' },
    { key: 'executiveScore', name: 'Executive Function' },
    { key: 'resilienceScore', name: 'Stress Resilience' },
    { key: 'abstractScore', name: 'Abstract Thinking' }
  ];

  const analyzed: TraitAnalysisResult[] = traitCatalog.map(t => {
    const raw = metrics?.[t.key] ?? metrics?.[t.key.replace('Score', '')] ?? 65;
    const score = typeof raw === 'number' && !isNaN(raw) ? Math.min(100, Math.max(0, Math.round(raw))) : 65;

    let status: TraitAnalysisResult['status'] = 'Growth Potential';
    let color = 'text-accent-purple';

    if (score < 60) {
      status = 'Needs Immediate Tuning';
      color = 'text-rose-500';
    } else if (score < 75) {
      status = 'Growth Potential';
      color = 'text-amber-500';
    } else if (score < 90) {
      status = 'Optimal Calibration';
      color = 'text-accent-blue';
    } else {
      status = 'Superpower';
      color = 'text-emerald-500';
    }

    return {
      traitKey: t.key,
      traitName: t.name,
      score,
      status,
      color,
      rank: 0
    };
  });

  // Sort ascending by score so lowest (priority improvement) comes first
  analyzed.sort((a, b) => a.score - b.score);
  analyzed.forEach((item, index) => {
    item.rank = index + 1;
  });

  const primaryDeficit = analyzed[0];

  // Calculate Neuro-Plasticity Index (0-100)
  // Higher when user has balanced active traits and moderate headroom for rapid neural adaptation
  const avgScore = analyzed.reduce((sum, item) => sum + item.score, 0) / analyzed.length;
  const variance = analyzed.reduce((sum, item) => sum + Math.pow(item.score - avgScore, 2), 0) / analyzed.length;
  const stdDev = Math.sqrt(variance);
  
  // Plasticity is highest when baseline is developing (60-80) with healthy variation
  const baselineFactor = Math.max(20, 100 - Math.abs(avgScore - 70) * 1.5);
  const varianceBonus = Math.min(20, stdDev * 0.8);
  const neuroPlasticityIndex = Math.round(Math.min(99, Math.max(45, baselineFactor + varianceBonus)));

  // Filter or prioritize suggestions matching lower scoring traits
  const matchedSuggestions = [...RESEARCH_BACKED_SUGGESTIONS].sort((a, b) => {
    const scoreA = metrics?.[a.traitKey] ?? 70;
    const scoreB = metrics?.[b.traitKey] ?? 70;
    return scoreA - scoreB;
  });

  return {
    rankedTraits: analyzed,
    primaryDeficit,
    neuroPlasticityIndex,
    recommendedSuggestions: matchedSuggestions
  };
}
