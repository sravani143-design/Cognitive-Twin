import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Star, Award, Compass, Search, ChevronRight, HelpCircle, ArrowRight, 
  Briefcase, FileText, Copy, Check, ExternalLink, Mail, RefreshCw, Send, CheckCircle2,
  Maximize2, Minimize2
} from 'lucide-react';
import { cn } from '../lib/utils';

interface CareerMatchesViewProps {
  metrics: any;
  onLaunchRoadmap: (title: string) => void;
  knnMatches?: any[];
}

// Comprehensive database of details for matched careers
const CAREER_DETAILS: Record<string, {
  description: string;
  salary: string;
  experienceLevel: string;
  techSkills: string[];
  cognitiveSkills: string[];
  tasks: string[];
  aboutRole: string;
}> = {
  "AI Research Scientist": {
    description: "Design and evaluate advanced neural networks, deep learning architectures, and generative modeling techniques to advance core AI capabilities.",
    salary: "$165,000 - $210,000",
    experienceLevel: "Mid-Senior Level",
    techSkills: ["PyTorch / JAX", "Transformers & LLMs", "GPU Optimization", "Vector Databases", "Statistical Modelling"],
    cognitiveSkills: ["Numerical Logic", "Pattern Recognition", "Abstract Problem Solving", "Working Memory Retention"],
    tasks: [
      "Incorporate complex cognitive algorithms into next-generation generative pipelines.",
      "Conduct mathematical modeling of latent spaces and coordinate projections.",
      "Evaluate algorithmic performance under high processor throughput constraints."
    ],
    aboutRole: "This role requires a unique balance of high abstract mathematical reasoning and systematic programming precision. You will directly contribute to designing the next frontier of artificial intelligence systems."
  },
  "Quantum Researcher": {
    description: "Formulate quantum computing algorithms, execute circuit simulations, and research hardware-level physical control parameters.",
    salary: "$155,000 - $195,000",
    experienceLevel: "Researcher / PhD Level",
    techSkills: ["Qiskit / Cirq", "Quantum Mechanics Simulators", "Linear Algebra Operators", "Python / C++", "Error Correction Protocols"],
    cognitiveSkills: ["Deductive Proofing", "Quantum Logic Processing", "Visuospatial Mapping", "Hyper-Focus"],
    tasks: [
      "Simulate multi-qubit gates on noisy intermediate-scale quantum (NISQ) hardware.",
      "Optimize circuit depth parameters to increase overall computational coherence.",
      "Author rigorous technical reports translating quantum mechanics to scalable applications."
    ],
    aboutRole: "At the intersection of physical science and advanced computer systems, you will translate quantum superposition and entanglement principles into viable mathematical logic structures."
  },
  "High-Frequency Trader": {
    description: "Engineer, deploy, and monitor algorithmic trading models executing high-frequency market strategies on international financial exchanges.",
    salary: "$200,000 - $350,000 + Bonus",
    experienceLevel: "Fast-Paced Senior",
    techSkills: ["Low-Latency C++", "Microsecond Data Wrangling", "Quantitative Finance Models", "Linux Kernel Optimization", "Risk Analytics"],
    cognitiveSkills: ["Rapid Visuomotor Processing", "High Stress Tolerance", "Mathematical Probabilities", "Split-Second Execution"],
    tasks: [
      "Deploy mathematical pricing algorithms under extreme processing speed limits.",
      "Manage real-time portfolio risk exposures during volatile economic market updates.",
      "Review microsecond tick-by-tick logs to trace trading latency bottlenecks."
    ],
    aboutRole: "This position demands intense focus under high pressure. Success depends on processing dense financial telemetry data streams instantly and executing high-consequence mathematical decisions."
  },
  "Narrative Designer": {
    description: "Craft immersive branching narratives, write interactive dialog nodes, and program story triggers for modern virtual environments.",
    salary: "$90,000 - $130,000",
    experienceLevel: "Creative Mid-Level",
    techSkills: ["Twine / Ink script", "Unity / Unreal Engine Integration", "Visual Scripting", "Grammar Topology", "Branching State Management"],
    cognitiveSkills: ["Storyboards & Writing", "Empathetic Resonance", "Creative Fluidity", "Linguistic Precision"],
    tasks: [
      "Design complex conversational trees that respond dynamically to player history inputs.",
      "Write high-impact narrative copy, character lore, and world-building briefs.",
      "Collaborate with programmers to integrate text nodes with real-time UI states."
    ],
    aboutRole: "Perfect for divergent thinkers, this role blends literary mastery with game logic. You will weave deep human emotions and branching choices into coherent, interactive digital worlds."
  },
  "Surgical Neuro-Specialist": {
    description: "Perform precise neurological micro-surgical interventions and operate state-of-the-art guided surgical telemetry tools.",
    salary: "$320,000 - $480,000",
    experienceLevel: "Specialist Consultant",
    techSkills: ["Robotic Surgical Suites", "Functional MRI Mapping", "Sterile Environment Protocols", "Neurological Diagnostics", "Physiological Monitoring"],
    cognitiveSkills: ["Extremal Visuomotor Calibration", "Absolute Attentional Focus", "High Executive Controls", "Resilience & Stamina"],
    tasks: [
      "Perform high-precision microscopic brain tissue adjustments with sub-millimeter margins.",
      "Analyze real-time sensor streams during acute, high-stress surgical timelines.",
      "Synthesize patient health vectors to recommend precise therapeutic trajectories."
    ],
    aboutRole: "An elite role where human lives rely on your physical stamina, extreme hand-eye coordination, and a highly resilient cognitive engine that stays completely calm in crucial moments."
  },
  "Sustainable Urban Planner": {
    description: "Design long-term city layout systems, model multi-agent civic scenarios, and integrate environmental preservation mechanics into master plans.",
    salary: "$95,000 - $125,000",
    experienceLevel: "Civic Mid-Level",
    techSkills: ["GIS Mapping Tools", "Civil Simulation Models", "Multi-agent Logistics Engine", "Environmental Impact Analytics", "Urban Zoning Models"],
    cognitiveSkills: ["Spatial Layout Design", "Civic Optimization Systems", "Holistic Visionary Thinking", "Balanced Deductive Logic"],
    tasks: [
      "Model multi-modal transportation corridors using advanced logistical simulations.",
      "Plan mixed-use zoning quadrants that minimize baseline greenhouse gas emission footprints.",
      "Present complex socio-economic maps to regional civic stakeholders for alignment."
    ],
    aboutRole: "This role acts as the architect of future societies. You will combine geographical logic, sustainable materials engineering, and demographic data to design cohesive master plans."
  },
  "Behavioral Scientist": {
    description: "Conduct psychological research studies, model user behavioral archetypes, and optimize interactive platforms to promote constructive habits.",
    salary: "$105,000 - $145,000",
    experienceLevel: "Applied Scientist",
    techSkills: ["Behavioral Economics Theories", "A/B Testing Frameworks", "Statistical Analytics (R/Python)", "User Retention Models", "Survey Design Software"],
    cognitiveSkills: ["Empathetic Mapping", "Behavioral Calibration", "Ethical Integrity", "Logical Deduction"],
    tasks: [
      "Formulate systematic experiments analyzing human cognitive responses to ambient stimuli.",
      "Deconstruct interaction datasets into intuitive user behavioral archetypes.",
      "Formulate moral, non-coercive design patterns that improve daily focus and routine habits."
    ],
    aboutRole: "As a Behavioral Scientist, you will bridge the gap between abstract psychology theory and digital product mechanics, developing high-impact interventions that enhance human capability."
  },
  "Startup Strategist": {
    description: "Deconstruct market landscapes, outline high-growth launch strategies, and direct product optimization loops in rapid, early-stage ventures.",
    salary: "$110,000 - $150,000",
    experienceLevel: "Strategic Director",
    techSkills: ["Business Model Canvas", "Product-Market Fit Audits", "Financial Forecasting", "Competitive SWOT Analytics", "Agile Roadmap Tracking"],
    cognitiveSkills: ["Multi-dimensional Reasoning", "High Processing Adaptation", "Creative Synthesis", "Assertive Communication"],
    tasks: [
      "Formulate rapid market entry frameworks matching key competitive differentiation vectors.",
      "Translate sparse user feedback logs into actionable technical feature priority lists.",
      "Present high-level business models to venture capital syndicates under tight deadlines."
    ],
    aboutRole: "A high-stakes, hyper-dynamic role requiring exceptional cognitive versatility. You will serve as the strategic compass for early-stage teams, turning chaotic markets into organized roadmaps."
  }
};

const getCareerDetails = (title: string) => {
  const match = Object.keys(CAREER_DETAILS).find(k => 
    title.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(title.toLowerCase())
  );
  if (match) return CAREER_DETAILS[match];
  
  // Dynamic fallback
  return {
    description: `Conduct advanced analysis, design structural frameworks, and lead systematic optimizations in the specialized field of ${title}.`,
    salary: "$115,000 - $160,000",
    experienceLevel: "Professional Level",
    techSkills: ["System Integration", "Applied Coding/Data Tools", "Process Optimization", "Agile Methodologies", "Technical Writing"],
    cognitiveSkills: ["Deductive Logic", "Attentional Focus", "Systemic Framing", "Processing Speed"],
    tasks: [
      `Analyze complex operational systems to improve general output performance.`,
      `Design high-quality structured solutions aligning with modern engineering standards.`,
      `Collaborate with inter-disciplinary partners to integrate key technical requirements.`
    ],
    aboutRole: `This role requires high mental flexibility, structured problem-solving, and professional communication skills to solve real-world problems in the field of ${title}.`
  };
};

const getIconForCareer = (title: string, index: number) => {
  const t = title.toLowerCase();
  if (t.includes("ai")) return "🤖";
  if (t.includes("quantum")) return "⚛️";
  if (t.includes("trader") || t.includes("trading")) return "📈";
  if (t.includes("designer") || t.includes("narrative")) return "🖋️";
  if (t.includes("neuro") || t.includes("surgical")) return "🧠";
  if (t.includes("urban") || t.includes("planner")) return "🗺️";
  if (t.includes("engineer") || t.includes("software")) return "💻";
  if (t.includes("hacker")) return "🔒";
  if (t.includes("legal") || t.includes("counsel")) return "⚖️";
  if (t.includes("director")) return "🎨";
  if (t.includes("data") || t.includes("architect")) return "📊";
  if (t.includes("negotiator")) return "🗣️";
  if (t.includes("healthcare") || t.includes("administrator")) return "🏥";
  if (t.includes("marketing") || t.includes("strategist")) return "🚀";
  
  const emojis = ["⚛️", "🖋️", "🧠", "🚀", "💻", "⚖️", "🎨", "🔬"];
  return emojis[index % emojis.length];
};

const getSkillsForCareer = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes("ai")) return "Neural Networks, Numerical Logic, Pattern Recognition";
  if (t.includes("quantum")) return "Calculus Operators, Quantum Logic Gates, Physical Simulators";
  if (t.includes("trader")) return "Speed Perception, Risk Management, Statistics";
  if (t.includes("narrative") || t.includes("designer")) return "Interactive Storytelling, Grammar Topology, Branching Triggers";
  if (t.includes("neuro") || t.includes("surgical")) return "High Execution Precision, Visuomotor Calibration, Focus Density";
  if (t.includes("urban")) return "Spatial Configuration, Civic Optimization, Multi-agent Simulation";
  if (t.includes("engineer") || t.includes("software")) return "Algorithmic Invariants, Code Synthesis, State Management";
  if (t.includes("hacker")) return "Network Topology, Threat Synthesis, Heuristic Decoupling";
  if (t.includes("legal") || t.includes("counsel")) return "Deductive Proofs, Verbal Precision, Contextual Precedents";
  if (t.includes("director")) return "Aesthetic Composition, Creative Synthesis, Semiotics";
  if (t.includes("data")) return "Relational Schemas, Dimensional Reduction, DDL/DML Mechanics";
  if (t.includes("negotiator")) return "Rapport Construction, Semantic Reframing, Micro-expression Parsing";
  if (t.includes("healthcare")) return "Resilience Safeguards, Logistics Calibration, Stress Thresholding";
  if (t.includes("marketing") || t.includes("strategist")) return "Semantic Resonance, A/B Hypothesis Testing, Conversion Analytics";
  return "System Integration, Applied Deductive Thinking, General Strategy";
};

const getCareerCategory = (title: string): 'coding' | 'non-coding' | 'marketing' | 'science' => {
  const t = title.toLowerCase();
  if (
    t.includes("ai") || 
    t.includes("engineer") || 
    t.includes("software") || 
    t.includes("hacker") || 
    t.includes("developer") || 
    t.includes("coding") || 
    t.includes("programmer") ||
    t.includes("tech")
  ) {
    return 'coding';
  }
  if (
    t.includes("designer") || 
    t.includes("narrative") || 
    t.includes("creative") || 
    t.includes("education") || 
    t.includes("writer") || 
    t.includes("artist") || 
    t.includes("ux") ||
    t.includes("product designer")
  ) {
    return 'non-coding';
  }
  if (
    t.includes("marketing") || 
    t.includes("strategist") || 
    t.includes("trader") || 
    t.includes("business") || 
    t.includes("negotiator") ||
    t.includes("growth") ||
    t.includes("sales") ||
    t.includes("startup")
  ) {
    return 'marketing';
  }
  return 'science'; // Default to Science/Research (Quantum, Surgical, Behavioral, Urban Planner, Clinical, etc.)
};

export const CareerMatchesView: React.FC<CareerMatchesViewProps> = ({ metrics, onLaunchRoadmap, knnMatches }) => {
  const [showKnnDemo, setShowKnnDemo] = useState(false);
  const [selectedCareer, setSelectedCareer] = useState<any | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<'specs' | 'resume' | 'coverletter' | 'sync'>('specs');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isTailoring, setIsTailoring] = useState(false);
  const [tailorSuccess, setTailorSuccess] = useState(false);
  const [selectedField, setSelectedField] = useState<'all' | 'coding' | 'non-coding' | 'marketing' | 'science'>('all');
  const [isIframeFullScreen, setIsIframeFullScreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isIframeFullScreen) {
        setIsIframeFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isIframeFullScreen]);

  // Live sandbox state variables for custom vector creation
  const [demoFocus, setDemoFocus] = useState(metrics?.focusScore || 80);
  const [demoMemory, setDemoMemory] = useState(metrics?.memoryScore || 80);
  const [demoLogic, setDemoLogic] = useState(metrics?.logicScore || 85);
  const [demoSpeed, setDemoSpeed] = useState(metrics?.speedScore || 80);
  const [demoCreativity, setDemoCreativity] = useState(metrics?.creativityScore || 75);

  const demoCareers = [
    { title: "AI Research Scientist", vector: { focus: 95, memory: 80, logic: 98, speed: 60, creativity: 70 }, desc: "High abstract patterns & extreme numerical logic.", icon: "🤖", color: "from-blue-500 to-sky-400" },
    { title: "High-Frequency Trader", vector: { focus: 85, memory: 60, logic: 90, speed: 98, creativity: 40 }, desc: "High-stakes quick decision-making under stress.", icon: "📈", color: "from-red-500 to-orange-400" },
    { title: "Narrative Designer", vector: { focus: 60, memory: 75, logic: 50, speed: 40, creativity: 95 }, desc: "Immersive storytelling, world building & writing.", icon: "🖋️", color: "from-pink-500 to-rose-400" },
    { title: "Surgical Neuro-Specialist", vector: { focus: 98, memory: 90, logic: 85, speed: 80, creativity: 30 }, desc: "Extreme physical health resilience & executive visuospatial precision.", icon: "🧠", color: "from-emerald-500 to-teal-400" },
    { title: "Sustainable Urban Planner", vector: { focus: 80, memory: 75, logic: 85, speed: 50, creativity: 70 }, desc: "Complex systems layout optimization & civil architecture.", icon: "🗺️", color: "from-purple-500 to-indigo-400" }
  ];

  const calculatedDemoMatches = demoCareers.map(car => {
    // 5D Euclidean distance
    const dist = Math.sqrt(
      Math.pow(demoFocus - car.vector.focus, 2) +
      Math.pow(demoMemory - car.vector.memory, 2) +
      Math.pow(demoLogic - car.vector.logic, 2) +
      Math.pow(demoSpeed - car.vector.speed, 2) +
      Math.pow(demoCreativity - car.vector.creativity, 2)
    );
    // Max possible distance in 5D is ~223. Normalize into match percentage %
    const matchScore = Math.max(0, Math.min(100, Math.round(100 - (dist / 1.5))));
    return { ...car, dist, matchScore };
  }).sort((a,b) => b.matchScore - a.matchScore);

  // Let's create the matching cards. If dynamic knnMatches exist, use them, otherwise use the high-fidelity mock dataset!
  const hasDynamicMatches = knnMatches && knnMatches.length > 0;
  
  const primaryMatches = hasDynamicMatches 
    ? knnMatches!.slice(0, 8)
    : [
        {
          title: "Quantum Researcher",
          distance: 40,
          skills: "Quantum Logic Gates, Linear Algebra, Simulators",
          growth: 4,
          openings: "72 Listings",
          icon: "⚛️"
        },
        {
          title: "Narrative Designer",
          distance: 45,
          skills: "Interactive Storytelling, Grammar Topology, Branching Triggers",
          growth: 4,
          openings: "56 Listings",
          icon: "🖋️"
        },
        {
          title: "Behavioral Scientist",
          distance: 52,
          skills: "Applied Psychology, Research, Retention Models",
          growth: 4,
          openings: "63 Listings",
          icon: "🧠"
        },
        {
          title: "Startup Strategist",
          distance: 48,
          skills: "SWOT Analytics, Growth Frameworks, Financial Forecasting",
          growth: 4,
          openings: "47 Listings",
          icon: "🚀"
        },
        {
          title: "AI Research Scientist",
          distance: 35,
          skills: "PyTorch, Generative Pipelines, GPU Optimization",
          growth: 5,
          openings: "94 Listings",
          icon: "🤖"
        },
        {
          title: "Surgical Neuro-Specialist",
          distance: 55,
          skills: "Microscopic Tissue Adjustment, Focus, Stamina",
          growth: 5,
          openings: "18 Listings",
          icon: "🧠"
        },
        {
          title: "Sustainable Urban Planner",
          distance: 49,
          skills: "GIS Mapping, Multi-agent Civil Simulation, Logistics",
          growth: 4,
          openings: "36 Listings",
          icon: "🗺️"
        },
        {
          title: "High-Frequency Trader",
          distance: 42,
          skills: "Low-Latency C++, Quantitative Finance, Risk Analytics",
          growth: 4,
          openings: "28 Listings",
          icon: "📈"
        }
      ];

  const processedCards = primaryMatches.map((item: any, idx: number) => {
    const isDynamic = hasDynamicMatches;
    const rawDistance = item.distance ?? 50;
    
    // Normalize format to d = 0.XX as displayed in image
    const distanceStr = isDynamic 
      ? `d = ${(rawDistance / 100).toFixed(2)}` 
      : (typeof item.distance === 'string' ? item.distance : `d = ${(rawDistance / 100).toFixed(2)}`);

    const skills = isDynamic ? getSkillsForCareer(item.title) : item.skills;
    const icon = isDynamic ? getIconForCareer(item.title, idx) : item.icon;
    const openings = isDynamic 
      ? `${Math.floor((item.affinityScore ?? 80) * 0.7) + (item.title.charCodeAt(0) % 15) + 12} Listings` 
      : item.openings;
    
    // Calculate 3-5 star potential dynamically
    const affinity = item.affinityScore ?? 80;
    const growth = isDynamic ? Math.max(3, Math.min(5, Math.ceil(affinity / 20))) : (item.growth ?? 4);
    const category = getCareerCategory(item.title);

    return {
      title: item.title,
      distance: distanceStr,
      skills,
      growth,
      openings,
      icon,
      affinityScore: item.affinityScore,
      category
    };
  });

  // Extract subsequent items as secondary matches if dynamic, else default ones
  const secondaryMatchesRaw = hasDynamicMatches && knnMatches!.length > 8
    ? knnMatches!.slice(8, 14).map(x => x.title)
    : ["Education Specialist", "UX Designer", "Clinical Psychologist", "Software Architect", "Growth Optimizer", "Data Science Lead", "Corporate Counsel"];

  const secondaryMatches = secondaryMatchesRaw.map((title, idx) => {
    const icon = getIconForCareer(title, idx);
    const distanceStr = `d = ${(0.42 + (idx * 0.04)).toFixed(2)}`;
    const skills = getSkillsForCareer(title);
    const category = getCareerCategory(title);
    return {
      title,
      icon,
      distance: distanceStr,
      skills,
      openings: "32 Listings",
      growth: 4,
      category
    };
  });

  // Tailoring helper
  const handleTriggerTailor = () => {
    setIsTailoring(true);
    setTailorSuccess(false);
    setTimeout(() => {
      setIsTailoring(false);
      setTailorSuccess(true);
    }, 850);
  };

  const handleCopyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Counts for each category tab
  const countAll = processedCards.length;
  const countCoding = processedCards.filter(c => c.category === 'coding').length;
  const countNonCoding = processedCards.filter(c => c.category === 'non-coding').length;
  const countMarketing = processedCards.filter(c => c.category === 'marketing').length;
  const countScience = processedCards.filter(c => c.category === 'science').length;

  const filteredCards = selectedField === 'all' 
    ? processedCards 
    : processedCards.filter(c => c.category === selectedField);

  const filteredSecondaryMatches = selectedField === 'all'
    ? secondaryMatches
    : secondaryMatches.filter(s => s.category === selectedField);

  // Generate dynamic customized resume elements & cover letter content matching live metrics
  const userName = metrics?.userName || 'Sravani';
  const focus = metrics?.focusScore || 82;
  const memory = metrics?.memoryScore || 78;
  const logic = metrics?.logicScore || 85;
  const speed = metrics?.speedScore || 80;
  const creativity = metrics?.creativityScore || 75;

  const getDynamicTailoredMaterial = (careerTitle: string) => {
    const resumeBullets = [
      `Leveraged an extraordinary deductive logic threshold (Calibrated Deductive Reasoning: ${logic}%) to design optimal decision parameters and resolve deep mathematical anomalies.`,
      `Maintained absolute attentional commitment (Sustained Focus index: ${focus}%) to perform precision diagnostics and audit complex micro-architectures under aggressive sprint timelines.`,
      `Utilized optimized processing attributes (Cognitive Speed metric: ${speed}%) to accelerate high-consequence troubleshooting and continuous deployment cycles.`,
      `Synthesized divergent visual and conceptual blueprints (Creativity spectrum: ${creativity}%) to storyboard responsive layouts and write compelling interactive lore.`
    ];

    const compositeScoreLine = `F:${focus}% | M:${memory}% | L:${logic}% | S:${speed}% | C:${creativity}%`;
    const coverLetter = `Dear Hiring Committee,

I am writing to express my strong interest in the open position of ${careerTitle}. As a candidate whose operational strengths are verified by real-time cognitive metrics, I bring a unique, highly calibrated mental profile optimized for deep professional contributions.

According to my calibrated Cognitive Twin metrics, my mental architecture is perfectly suited for the demands of this position. Specifically, my Deductive Logic is measured at ${logic}%, reflecting an exceptional ability to establish structured frameworks, model complex scenarios, and make highly objective, analytical judgments under pressure. 

This strength is supported by a Sustained Attention Focus of ${focus}% and a Working Memory capacity of ${memory}%. Together, these attributes allow me to maintain high cognitive stamina, process multi-faceted instructions seamlessly, and remain completely focused during high-consequence projects. Additionally, with a Processing Speed of ${speed}%, I ensure fast transition from planning to execution, optimizing resource outputs across all team assignments.

Furthermore, my Creativity index sits at ${creativity}%, which equips me to formulate divergent strategies and resolve open-ended product roadblocks with a human-centric, narrative-driven touch. I am incredibly excited about the opportunity to integrate my verified cognitive vector into your organization and contribute to your team's success.

Thank you for your time and consideration. I look forward to detailing how my calibrated cognitive profile aligns with your strategic requirements.

Sincerely,
${userName}
[Calibrated Cognitive Twin ID: ${compositeScoreLine}]`;

    const syncPayload = {
      candidate: userName,
      targetJob: careerTitle,
      calibratedTone: logic > creativity ? "Analytical & Logic-Focused" : "Creative & Narrative-Driven",
      vectorPayload: {
        focus,
        memory,
        logic,
        speed,
        creativity
      },
      timestamp: "2026-07-04T07:17:10Z"
    };

    return { resumeBullets, coverLetter, syncPayload };
  };

  return (
    <div className="space-y-8 animate-fade-in text-[#251e44]">
      
      {/* 1. TOP BANNER */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-[#eae4f5] dark:bg-[#251e44]/40 border border-[#bfaad4]/30 px-6 py-4 rounded-3xl gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-serif italic text-[#1e1a42] tracking-tight">
              Cogme Twin - Career Matches
            </h2>
            <Award className="w-5 h-5 text-accent-purple animate-[pulse_3s_infinite]" />
          </div>
          <p className="text-[10px] text-muted tracking-wider uppercase font-mono">
            Discover the careers best aligned with your mind.
          </p>
          <button 
            onClick={() => setShowKnnDemo(!showKnnDemo)} 
            className="mt-2 text-[10px] bg-accent-purple text-white px-3 py-1 rounded-full font-bold uppercase tracking-widest hover:brightness-110 shadow-sm flex items-center gap-1 transition-all"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showKnnDemo ? "Hide Algorithmic Sandbox" : "Interactive KNN Sandbox (How is this generated?)"}</span>
          </button>
        </div>

        {/* Global career search */}
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search careers..."
            className="w-full bg-white/40 border border-[#bfaad4]/20 rounded-full py-1.5 px-4 text-xs focus:outline-none focus:ring-1 focus:ring-accent-purple text-[#1e1a42] pl-8"
          />
          <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* DETAILED INTERACTIVE KNN ACCORDION BOX */}
      {showKnnDemo && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-[#f5fbf7] to-[#eefcf3] border-2 border-emerald-500/25 p-6 rounded-3xl space-y-6 shadow-xl text-[#251e44]"
        >
          <div className="flex items-center justify-between border-b border-black/5 pb-3">
            <div>
              <h3 className="text-lg font-serif italic text-primary flex items-center gap-2">
                <span>📈</span> Vector Alignment Model
              </h3>
              <p className="text-[11px] text-muted">Adjust the parameters below to compute Euclidean distance vectors against standard career profiles.</p>
            </div>
            <button 
              onClick={() => setShowKnnDemo(false)}
              className="text-xs text-muted hover:text-primary border border-black/15 px-3 py-1 rounded-full bg-white/70 font-mono"
            >
              × Close Model
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Live Sliders */}
            <div className="lg:col-span-5 space-y-4">
              <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-[#059669] font-mono">1. Adjust Cognitive Profile Parameters</h4>
              
              <div className="bg-white p-4 rounded-2xl border border-black/5 space-y-4 shadow-sm">
                
                {/* Focus slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#4a456e]">Attention Focus (focusScore)</span>
                    <span className="font-mono font-bold text-[#059669]">{demoFocus}</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={demoFocus} 
                    onChange={(e) => setDemoFocus(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Memory slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#4a456e]">Working Memory (memoryScore)</span>
                    <span className="font-mono font-bold text-[#059669]">{demoMemory}</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={demoMemory} 
                    onChange={(e) => setDemoMemory(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Logic slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#4a456e]">deductive logic (logicScore)</span>
                    <span className="font-mono font-bold text-[#059669]">{demoLogic}</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={demoLogic} 
                    onChange={(e) => setDemoLogic(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Speed slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#4a456e]">processing speed (speedScore)</span>
                    <span className="font-mono font-bold text-[#059669]">{demoSpeed}</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={demoSpeed} 
                    onChange={(e) => setDemoSpeed(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Creativity slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#4a456e]">creativity expression (creativityScore)</span>
                    <span className="font-mono font-bold text-[#059669]">{demoCreativity}</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={demoCreativity} 
                    onChange={(e) => setDemoCreativity(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div className="p-2.5 bg-slate-50 border rounded-xl text-[9px] font-mono text-muted space-y-1">
                  <p className="font-bold">Sandbox coordinate vector (5D Space):</p>
                  <p className="text-[#3b82f6] text-[11px] font-bold text-center bg-white border leading-relaxed py-1 rounded">
                    S = [ F: {demoFocus}, M: {demoMemory}, L: {demoLogic}, Sp: {demoSpeed}, Cr: {demoCreativity} ]
                  </p>
                </div>
              </div>
            </div>

            {/* Live KNN calculation outputs */}
            <div className="lg:col-span-12 xl:col-span-7 space-y-4">
              <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-[#059669] font-mono">2. Euclidean Spatial Metric Matches (k=5 cluster)</h4>
              
              <div className="space-y-3 bg-white p-5 rounded-3xl border border-black/5 shadow-sm">
                <p className="text-xs font-mono text-muted border-b pb-1 col-span-2">
                  Metric Formula: d = √Σ(S_i - B_i)² (Lower Distance = Higher Match %)
                </p>

                <div className="space-y-3.5">
                  {calculatedDemoMatches.map((item, idx) => {
                    const isRank1 = idx === 0;
                    return (
                      <div 
                        key={item.title} 
                        className={cn(
                          "p-3 rounded-2xl border transition-all text-sm",
                          isRank1 
                            ? "bg-[#ebfbf0] border-emerald-400 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-400" 
                            : "bg-slate-50/50 border-black/5"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <div>
                              <strong className="text-[#1e1a42] font-serif italic text-xs block">{item.title}</strong>
                              <span className="text-[10px] text-muted">{item.desc}</span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block font-mono font-bold text-emerald-600 text-xs">{item.matchScore}% affinity</span>
                            <span className="text-[9px] font-mono text-muted">dist d = {(item.dist / 100).toFixed(3)}</span>
                          </div>
                        </div>

                        {/* Visual graph line comparing user sandbox vs career vector */}
                        <div className="mt-2 pt-1.5 border-t border-dashed border-black/5 flex items-center justify-between text-[8px] font-mono text-muted gap-4">
                          <span>Target benchmarks:</span>
                          <div className="flex gap-2 text-[8px]">
                            <span>Focus: {item.vector.focus}</span>
                            <span>Memory: {item.vector.memory}</span>
                            <span>Logic: {item.vector.logic}</span>
                            <span>Speed: {item.vector.speed}</span>
                            <span>Creativity: {item.vector.creativity}</span>
                          </div>
                        </div>

                        {isRank1 && (
                          <div className="mt-1.5 text-[9px] font-semibold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-md inline-block">
                            🏆 Closest Spatial Affinity Winner
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {/* 2. RECRUITMENT SPLIT ROW FOR SRAVANI */}
      <div className="flex flex-col gap-3 bg-white/20 p-4 border-b border-[#bfaad4]/10">
        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Sparkles className="w-3.5 h-3.5 text-accent-purple" />
            <span>Top Career Recommendations for Sravani</span>
          </div>
          <div className="flex items-center gap-2 text-muted font-mono">
            <span>Sort by:</span>
            <select className="bg-white/60 border border-[#bfaad4]/20 rounded p-1 text-[11px] font-sans">
              <option>Best Match</option>
              <option>Lowest Distance</option>
            </select>
          </div>
        </div>

        {/* 2.5 CAREER FIELDS DIVISION FILTER */}
        <div className="flex flex-wrap gap-2 items-center pt-2">
          <span className="text-[10px] uppercase font-mono tracking-wider text-muted font-bold mr-1">
            Fields:
          </span>
          <button
            onClick={() => setSelectedField('all')}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5",
              selectedField === 'all'
                ? "bg-[#1E1B4B] text-white shadow-sm"
                : "hover:bg-white/60 bg-white/30 text-[#4a456e] border border-[#bfaad4]/10"
            )}
          >
            <span>🌐</span>
            <span>All Fields</span>
            <span className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
              selectedField === 'all' ? "bg-white/20 text-white" : "bg-black/5 text-[#4a456e]"
            )}>
              {countAll}
            </span>
          </button>

          <button
            onClick={() => setSelectedField('coding')}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5",
              selectedField === 'coding'
                ? "bg-[#1E1B4B] text-white shadow-sm"
                : "hover:bg-white/60 bg-white/30 text-[#4a456e] border border-[#bfaad4]/10"
            )}
          >
            <span>💻</span>
            <span>Coding & Tech</span>
            <span className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
              selectedField === 'coding' ? "bg-white/20 text-white" : "bg-black/5 text-[#4a456e]"
            )}>
              {countCoding}
            </span>
          </button>

          <button
            onClick={() => setSelectedField('non-coding')}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5",
              selectedField === 'non-coding'
                ? "bg-[#1E1B4B] text-white shadow-sm"
                : "hover:bg-white/60 bg-white/30 text-[#4a456e] border border-[#bfaad4]/10"
            )}
          >
            <span>🎨</span>
            <span>Non-Coding Creative</span>
            <span className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
              selectedField === 'non-coding' ? "bg-white/20 text-white" : "bg-black/5 text-[#4a456e]"
            )}>
              {countNonCoding}
            </span>
          </button>

          <button
            onClick={() => setSelectedField('marketing')}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5",
              selectedField === 'marketing'
                ? "bg-[#1E1B4B] text-white shadow-sm"
                : "hover:bg-white/60 bg-white/30 text-[#4a456e] border border-[#bfaad4]/10"
            )}
          >
            <span>📈</span>
            <span>Marketing & Strategy</span>
            <span className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
              selectedField === 'marketing' ? "bg-white/20 text-white" : "bg-black/5 text-[#4a456e]"
            )}>
              {countMarketing}
            </span>
          </button>

          <button
            onClick={() => setSelectedField('science')}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5",
              selectedField === 'science'
                ? "bg-[#1E1B4B] text-white shadow-sm"
                : "hover:bg-white/60 bg-white/30 text-[#4a456e] border border-[#bfaad4]/10"
            )}
          >
            <span>🔬</span>
            <span>Sciences & Research</span>
            <span className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
              selectedField === 'science' ? "bg-white/20 text-white" : "bg-black/5 text-[#4a456e]"
            )}>
              {countScience}
            </span>
          </button>
        </div>
      </div>

      {/* 3. MAIN DUAL SECTION LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Grid: 2x2 of Career cards (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCards.length === 0 ? (
              <div className="col-span-1 md:col-span-2 p-8 bg-white/40 border border-dashed border-[#bfaad4]/30 rounded-3xl text-center space-y-2">
                <p className="text-sm font-medium text-muted">No careers in this field align with Sravani's primary cognitive matches.</p>
                <p className="text-xs text-muted/80">Try adjusting your profile parameters in the interactive vector sandbox above.</p>
              </div>
            ) : (
              filteredCards.map((career, i) => (
                <div 
                  key={i}
                  className="glow-card p-5 rounded-3xl bg-[#fdfcff] hover:bg-white/60 border border-[#b3a5e2]/25 relative flex flex-col justify-between hover:shadow-md transition-all group"
                >
                  <div>
                    {/* Top Circle emblem and title */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent-purple/10 flex items-center justify-center text-lg shadow-sm">
                          {career.icon}
                        </div>
                        <div>
                          <h4 className="text-sm font-serif font-bold text-primary group-hover:text-accent-purple transition-colors">
                            {career.title}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-accent-purple font-bold font-mono bg-accent-purple/5 px-2 py-0.5 rounded">
                              {career.distance}
                            </span>
                            <span className="text-[9px] text-[#4a456e]/70 capitalize font-mono border border-black/5 px-1.5 py-0.5 rounded bg-black/5">
                              {career.category === 'non-coding' ? 'Creative' : career.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bullet description keys */}
                    <div className="mt-4 pt-3 border-t border-black/[0.03] space-y-2 text-[11px] text-[#4a456e]">
                      <p>• <strong>Skill Overlap:</strong> <span className="italic">{career.skills}</span></p>
                      <div className="flex items-center gap-1.5">
                        <span>• <strong>Growth Potential:</strong></span>
                        <div className="flex text-amber-400">
                          {Array.from({ length: career.growth }).map((_, sIdx) => (
                            <Star key={sIdx} className="w-3 h-3 fill-current" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer interactive buttons */}
                  <div className="mt-5 pt-3 border-t border-black/[0.03] flex items-center justify-between">
                    <span className="text-[10px] font-mono text-muted">
                      🚀 {career.openings}
                    </span>
                    <button 
                      onClick={() => {
                        setSelectedCareer(career);
                        setActiveDetailTab('specs');
                        setTailorSuccess(false);
                      }}
                      className="px-4 py-1.5 bg-[#1E1B4B] hover:bg-accent-purple text-white text-[10px] font-bold uppercase tracking-wider rounded-full transition-all text-center shrink-0 shadow-sm"
                    >
                      View Details & Tailor
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* SECONDARY MATCHES RIBBON */}
          {filteredSecondaryMatches.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#7c779e] font-mono border-b border-black/5 pb-2">Secondary Matches</h4>
              <div className="flex flex-wrap gap-2.5">
                {filteredSecondaryMatches.map((secondary, idx) => {
                  return (
                    <div 
                      key={idx} 
                      onClick={() => {
                        setSelectedCareer(secondary);
                        setActiveDetailTab('specs');
                        setTailorSuccess(false);
                      }}
                      className="bg-white/60 dark:bg-black/10 hover:border-accent-purple border border-[#bfaad4]/25 px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-medium cursor-pointer hover:bg-white transition-all text-secondary"
                    >
                      <span>{secondary.icon}</span>
                      <span>{secondary.title}</span>
                      <span className="text-[9px] text-[#4a456e]/50 font-mono capitalize">({secondary.category === 'non-coding' ? 'Creative' : secondary.category})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Columns: Insights widgets */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glow-card p-6 bg-[#fdfcff] rounded-3xl border border-[#b3a5e2]/25 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-black/5">
              <h3 className="text-base font-serif italic text-primary">Career Insights</h3>
              <Compass className="w-4 h-4 text-muted animate-spin" style={{ animationDuration: '10s' }} />
            </div>

            <ul className="space-y-3 text-xs text-[#4a456e] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-accent-purple font-bold">•</span>
                <p><strong>High Logic:</strong> Outstanding Analytical Skills and problem framing traits parsed from tests.</p>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-pink font-bold">•</span>
                <p><strong>Creative Problem-Solving:</strong> Thrives on abstract designs and storyboards.</p>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-blue font-bold">•</span>
                <p><strong>Adaptive to New Challenges:</strong> Highly versatile and robust cognitive control index.</p>
              </li>
            </ul>

            {/* Suggested Focus display */}
            <div className="p-4 bg-accent-purple/[0.04] rounded-2xl border border-accent-purple/10 space-y-2">
              <span className="text-[10px] font-bold text-[#7c779e] font-mono uppercase tracking-wider block">Suggested Focus</span>
              <div className="py-2.5 px-4 bg-white/60 rounded-xl text-center text-xs font-bold text-accent-purple border border-accent-purple/10 uppercase tracking-wide">
                High Tech & Creative Fields
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 4. IMMERSIVE CAREER DETAILED MODAL WITH AI TWIN TAILORING */}
      <AnimatePresence>
        {selectedCareer && (() => {
          const details = getCareerDetails(selectedCareer.title);
          const tailored = getDynamicTailoredMaterial(selectedCareer.title);

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* BACKDROP */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedCareer(null)}
                className="absolute inset-0 bg-[#0c0a1e]/85 backdrop-blur-md"
              />

              {/* CARD CONTAINER */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white border border-[#bfaad4]/30 rounded-3xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl z-10 font-sans"
              >
                
                {/* HEADER */}
                <div className="bg-gradient-to-r from-[#1E1B4B] to-[#312E81] text-white p-6 shrink-0 border-b border-indigo-500/15 flex items-start justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/10 shrink-0">
                      {selectedCareer.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border border-emerald-500/30">
                          {selectedCareer.distance}
                        </span>
                        <span className="text-indigo-200 text-xs font-semibold">{details.experienceLevel}</span>
                      </div>
                      <h3 className="text-xl font-serif italic text-white mt-0.5">{selectedCareer.title}</h3>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedCareer(null)}
                    className="text-white/60 hover:text-white border border-white/10 hover:bg-white/5 w-8 h-8 rounded-full flex items-center justify-center text-lg transition-colors shrink-0"
                  >
                    ×
                  </button>
                </div>

                {/* MODAL NAVIGATION TABS */}
                <div className="bg-slate-50 border-b border-black/5 px-6 flex overflow-x-auto gap-4 scrollbar-none shrink-0">
                  <button 
                    onClick={() => setActiveDetailTab('specs')}
                    className={cn(
                      "py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap",
                      activeDetailTab === 'specs' 
                        ? "border-[#5c4ce1] text-[#5c4ce1]" 
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    )}
                  >
                    💼 Job Spec & Skills
                  </button>
                  <button 
                    onClick={() => setActiveDetailTab('resume')}
                    className={cn(
                      "py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5",
                      activeDetailTab === 'resume' 
                        ? "border-[#5c4ce1] text-[#5c4ce1]" 
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <FileText className="w-3.5 h-3.5" /> Tailor Resume
                  </button>
                  <button 
                    onClick={() => setActiveDetailTab('coverletter')}
                    className={cn(
                      "py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5",
                      activeDetailTab === 'coverletter' 
                        ? "border-[#5c4ce1] text-[#5c4ce1]" 
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <Mail className="w-3.5 h-3.5" /> Tailor Cover Letter
                  </button>
                  <button 
                    onClick={() => setActiveDetailTab('sync')}
                    className={cn(
                      "py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5",
                      activeDetailTab === 'sync' 
                        ? "border-[#5c4ce1] text-[#5c4ce1]" 
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <Send className="w-3.5 h-3.5" /> Sync to Twin (Step 2)
                  </button>
                </div>

                {/* SCROLLABLE BODY */}
                <div className="p-6 overflow-y-auto space-y-6 text-[#251e44] max-h-[58vh]">
                  
                  {/* TAB 1: SPECIFICATION & REQUIREMENTS */}
                  {activeDetailTab === 'specs' && (
                    <div className="space-y-6">
                      
                      {/* Overview Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-purple-50/40 rounded-2xl border border-purple-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Est. Market Salary</span>
                          <span className="text-lg font-serif italic text-indigo-900 font-bold block mt-1">{details.salary}</span>
                        </div>
                        <div className="p-4 bg-purple-50/40 rounded-2xl border border-purple-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Required Experience</span>
                          <span className="text-sm font-semibold text-slate-800 block mt-1.5">{details.experienceLevel}</span>
                        </div>
                        <div className="p-4 bg-emerald-50/30 rounded-2xl border border-emerald-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Affinity Match Status</span>
                          <span className="text-xs font-bold text-emerald-700 block mt-1.5 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Optimal Mind Match
                          </span>
                        </div>
                      </div>

                      {/* About the role */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#5c4ce1]">About the Position</h4>
                        <p className="text-xs text-secondary leading-relaxed bg-slate-50 p-4 rounded-2xl border border-black/[0.03] italic font-serif">
                          "{details.description}"
                        </p>
                      </div>

                      {/* Dual Lists of Skills */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Technical */}
                        <div className="glow-card p-5 rounded-2xl border border-black/5 space-y-3">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2 border-b pb-2">
                            <span>🛠️</span> Hard Skills / Tech Stack
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {details.techSkills.map((tech, i) => (
                              <span key={i} className="bg-slate-100 text-slate-800 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Cognitive traits required */}
                        <div className="glow-card p-5 rounded-2xl border border-[#b3a5e2]/25 space-y-3">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2 border-b pb-2">
                            <span>🧠</span> Cognitive & Mind Prerequisites
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {details.cognitiveSkills.map((cog, i) => (
                              <span key={i} className="bg-purple-50 text-indigo-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-purple-100/50">
                                {cog}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Expected Key Tasks */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#5c4ce1] border-b pb-1.5">Core Operational Deliverables</h4>
                        <ul className="space-y-2.5">
                          {details.tasks.map((task, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs text-secondary leading-normal">
                              <span className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0">{idx + 1}</span>
                              <p className="pt-0.5">{task}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Summary box */}
                      <div className="p-4 bg-[#FAF9FE] rounded-2xl border border-purple-100">
                        <p className="text-xs text-indigo-950 leading-relaxed">
                          <strong>Cognitive Synthesis:</strong> {details.aboutRole}
                        </p>
                      </div>

                    </div>
                  )}

                  {/* TAB 2: RESUME COGNITIVE TAILORING */}
                  {activeDetailTab === 'resume' && (
                    <div className="space-y-6">
                      
                      {/* Interactive banner */}
                      <div className="p-5 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl border border-purple-100 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-purple-600 animate-spin" style={{ animationDuration: '6s' }} /> AI Twin Resume Optimizer
                          </h4>
                          <p className="text-[11px] text-slate-500">Injects your exact focus, logic, speed, and memory metrics into optimized corporate bullets.</p>
                        </div>
                        <button 
                          onClick={handleTriggerTailor}
                          disabled={isTailoring}
                          className="bg-[#5c4ce1] hover:bg-[#4d3ecc] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
                        >
                          {isTailoring ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Optimizing...</span>
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Recalibrate Bullets</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Live Resume Card */}
                      <div className="border border-slate-200 rounded-3xl p-6 bg-white space-y-4 shadow-sm">
                        
                        {/* Resume Header mockup */}
                        <div className="border-b pb-4 border-slate-100 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-3">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Candidate Profile</span>
                            <h4 className="text-base font-serif italic text-slate-800 font-bold">{userName}</h4>
                            <p className="text-[10px] font-mono text-indigo-600 mt-0.5">Calibrated Cognitive Twin Vector: [{focus}F | {logic}L | {creativity}C | {speed}Sp]</p>
                          </div>
                          <button 
                            onClick={() => handleCopyToClipboard(tailored.resumeBullets.join('\n'), 'resume')}
                            className="text-[10px] bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-bold uppercase tracking-wider flex items-center gap-1 hover:bg-slate-200 transition-colors shrink-0"
                          >
                            {copiedText === 'resume' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedText === 'resume' ? "Copied" : "Copy Resume Bullets"}</span>
                          </button>
                        </div>

                        {/* Resume Body */}
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Executive Mind Summary</span>
                            <p className="text-xs text-slate-600 leading-relaxed font-serif italic">
                              "Innovative candidate backed by a highly optimized five-dimensional cognitive profile. Demonstrates exceptional deductive reasoning index ({logic}%) coupled with rigorous attentional focus capabilities ({focus}%) to solve highly ambiguous development objectives."
                            </p>
                          </div>

                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tailored Core Competency Bullets (Ready for your CV)</span>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-black/[0.03] space-y-3">
                              {tailored.resumeBullets.map((bullet, i) => (
                                <p key={i} className="text-xs text-slate-700 leading-normal pl-4 relative">
                                  <span className="absolute left-0 top-1 text-purple-600 font-bold">•</span>
                                  {bullet}
                                </p>
                              ))}
                            </div>
                          </div>
                        </div>

                      </div>

                      {tailorSuccess && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>Successfully tailored resume bullet templates matching your current cognitive metrics!</span>
                        </div>
                      )}

                    </div>
                  )}

                  {/* TAB 3: COVER LETTER TAILORING */}
                  {activeDetailTab === 'coverletter' && (
                    <div className="space-y-6">
                      
                      {/* Intro panel */}
                      <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs text-indigo-950 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <p className="font-semibold">⚡ Twin Cover Letter Compositor</p>
                          <p className="text-[11px] text-slate-500">Injects your exact scores into a narrative flow to demonstrate technical mastery to hiring executives.</p>
                        </div>
                        <button 
                          onClick={() => handleCopyToClipboard(tailored.coverLetter, 'coverletter')}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shrink-0 shadow-sm"
                        >
                          {copiedText === 'coverletter' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedText === 'coverletter' ? "Copied" : "Copy Cover Letter"}</span>
                        </button>
                      </div>

                      {/* Composed letter display */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 font-mono text-[11px] text-slate-800 leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto shadow-inner bg-[radial-gradient(#ffffff90_1px,transparent_1px)] [background-size:16px_16px]">
                        {tailored.coverLetter}
                      </div>

                      <div className="text-[11px] text-slate-500 leading-normal italic text-center">
                        💡 Cover letter can be fully customized or directly synchronized with your partner's writing app.
                      </div>

                    </div>
                  )}

                  {/* TAB 4: STEP 2 - SYNCING TO PARTNER APP */}
                  {activeDetailTab === 'sync' && (
                    <div className="space-y-6">
                      
                      {/* Connection Explanation */}
                      <div className="p-5 bg-gradient-to-r from-emerald-950 via-[#1e1a42] to-indigo-950 text-white rounded-3xl border border-emerald-500/10 space-y-3 shadow-lg">
                        <div className="flex items-center gap-2">
                          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono uppercase px-3 py-0.5 rounded-full border border-emerald-500/30">
                            Partner Integration API
                          </span>
                          <span className="bg-purple-500/20 text-purple-300 text-[10px] font-mono uppercase px-3 py-0.5 rounded-full border border-purple-500/30">
                            Sync Connected
                          </span>
                        </div>
                        <h4 className="text-base font-serif italic text-white">Digital Twin Synchronization payload</h4>
                        <p className="text-xs text-indigo-200 leading-relaxed">
                          Your cognitive twin vectors can be synced directly to your partner's <strong>Writing & Corporate Communication Twin</strong> application. This provides a direct pipeline from your raw mental scores to her draft composition parameters.
                        </p>
                      </div>

                      {/* Integration code payload block */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-slate-400 uppercase font-bold text-[10px]">Secure Transfer Payload (JSON)</span>
                          <button 
                            onClick={() => handleCopyToClipboard(JSON.stringify(tailored.syncPayload, null, 2), 'payload')}
                            className="text-[#5c4ce1] font-bold uppercase tracking-wider text-[10px] hover:underline flex items-center gap-1"
                          >
                            {copiedText === 'payload' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedText === 'payload' ? "Payload Copied" : "Copy Transfer Payload"}</span>
                          </button>
                        </div>
                        <div className="bg-[#1E1B4B] text-slate-100 border border-indigo-950 rounded-2xl p-4 font-mono text-[10px] leading-relaxed overflow-x-auto shadow-md">
                          <pre>{JSON.stringify(tailored.syncPayload, null, 2)}</pre>
                        </div>
                      </div>

                      {/* Synchronization Trigger & Live Embedded App */}
                      <div className="space-y-4">
                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                            <div>
                              <span className="text-xs font-bold text-emerald-950 block">Synchronize transfer link is active</span>
                              <span className="text-[10px] text-slate-500 font-mono block">Directly integrated below without leaving this app!</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleCopyToClipboard(JSON.stringify(tailored.syncPayload, null, 2), 'payload')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                            >
                              Injected Vectors <Check className="w-3 h-3" />
                            </button>
                            <a 
                              href="https://ai-digital-twin-sepia.vercel.app/" 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-500 hover:text-slate-800 bg-slate-100 border border-slate-200 p-2 rounded-xl flex items-center justify-center transition-all"
                              title="Open in secondary window"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </div>

                        {/* BEAUTIFUL BROWSER FRAME INTEGRATING THE WRITING TWIN APP */}
                        {(() => {
                          const browserMockup = (
                            <div className={cn(
                              "border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col transition-all",
                              isIframeFullScreen 
                                ? "fixed inset-0 z-[99999] h-screen w-screen rounded-none p-0 m-0 bg-white" 
                                : "relative"
                            )}>
                              {/* Simulated Browser Title Bar */}
                              <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
                                {/* Left Window Buttons */}
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span 
                                    onClick={() => isIframeFullScreen && setIsIframeFullScreen(false)}
                                    className={cn("w-3 h-3 rounded-full bg-rose-400 block", isIframeFullScreen && "cursor-pointer hover:bg-rose-500")}
                                    title={isIframeFullScreen ? "Exit Full Screen" : undefined}
                                  />
                                  <span className="w-3 h-3 rounded-full bg-amber-400 block" />
                                  <span 
                                    onClick={() => setIsIframeFullScreen(!isIframeFullScreen)}
                                    className="w-3 h-3 rounded-full bg-emerald-400 block cursor-pointer hover:bg-emerald-500"
                                    title={isIframeFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
                                  />
                                </div>
                                
                                {/* Address Bar */}
                                <div className="mx-4 flex-1 max-w-lg bg-white border border-slate-200 rounded-lg py-1 px-3 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                                  <div className="flex items-center gap-1.5 overflow-hidden">
                                    <span className="text-emerald-500">🔒</span>
                                    <span className="truncate">https://ai-digital-twin-sepia.vercel.app/</span>
                                  </div>
                                  <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold shrink-0">
                                    Integrated Twin
                                  </span>
                                </div>

                                {/* Title bar buttons: Full Screen & Reload */}
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => setIsIframeFullScreen(!isIframeFullScreen)}
                                    className="hover:bg-slate-200 transition-colors flex items-center gap-1 text-[11px] text-[#5c4ce1] font-bold px-2.5 py-1 bg-white border border-[#bfaad4]/20 rounded-lg shadow-xs"
                                    title={isIframeFullScreen ? "Exit Full Screen (Esc)" : "Full Screen View"}
                                  >
                                    {isIframeFullScreen ? (
                                      <>
                                        <Minimize2 className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline text-[10px]">Exit Full Screen</span>
                                      </>
                                    ) : (
                                      <>
                                        <Maximize2 className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline text-[10px]">Full Screen View</span>
                                      </>
                                    )}
                                  </button>

                                  <button 
                                    onClick={() => {
                                      const iframe = document.getElementById('embedded-writing-twin-iframe') as HTMLIFrameElement;
                                      if (iframe) iframe.src = iframe.src;
                                    }}
                                    className="p-1.5 hover:bg-slate-200 rounded-lg border border-slate-200 bg-white transition-colors"
                                    title="Reload Frame"
                                  >
                                    <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                                  </button>
                                </div>
                              </div>

                              {/* Live Frame Container */}
                              <div className={cn(
                                "relative bg-slate-50 w-full transition-all",
                                isIframeFullScreen ? "flex-grow h-[calc(100vh-85px)]" : "h-[380px]"
                              )}>
                                <iframe 
                                  id="embedded-writing-twin-iframe"
                                  src="https://ai-digital-twin-sepia.vercel.app/" 
                                  className="absolute inset-0 w-full h-full border-0"
                                  title="Integrated Corporate Writing & Communication Twin Application"
                                  allow="clipboard-read; clipboard-write; geolocation"
                                />
                              </div>

                              {/* Frame Footer Info */}
                              <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex items-center justify-between text-[10px] text-slate-400">
                                <span>⚡ Directly active and connected to Sravani's mind map</span>
                                <span>{isIframeFullScreen ? "Press ESC to exit full screen view" : "Scale factor: Full Workspace Width"}</span>
                              </div>
                            </div>
                          );

                          return (isIframeFullScreen && mounted) 
                            ? createPortal(browserMockup, document.body) 
                            : browserMockup;
                        })()}
                      </div>
                    </div>
                  )}

                </div>

                {/* MODAL FOOTER */}
                <div className="bg-slate-50 border-t border-black/5 p-4 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-[10px] text-slate-400 font-mono">Calibrated and prepared dynamically matching "Sravani" mind coordinates</span>
                  <div className="flex gap-2.5 w-full sm:w-auto">
                    <button 
                      onClick={() => setSelectedCareer(null)}
                      className="w-full sm:w-auto text-xs font-bold text-slate-600 border border-slate-300 hover:bg-slate-100 px-4 py-2 rounded-xl transition-all"
                    >
                      Close Detail Window
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedCareer(null);
                        onLaunchRoadmap(selectedCareer.title);
                      }}
                      className="w-full sm:w-auto bg-[#5c4ce1] hover:bg-[#4d3ecc] text-white text-xs font-bold px-5 py-2 rounded-xl transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      Open Growth Roadmap <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

    </div>
  );
};
