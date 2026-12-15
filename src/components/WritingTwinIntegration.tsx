import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Sparkles, PenTool, ExternalLink, ArrowRight, Check, Send, BrainCircuit, MessageSquare, Briefcase, RefreshCw, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface WritingTwinIntegrationProps {
  metrics: any;
  insights: any;
}

export const WritingTwinIntegration: React.FC<WritingTwinIntegrationProps> = ({ metrics, insights }) => {
  const [topic, setTopic] = useState('Requesting a budget approval for our new design system research');
  const [activePreset, setActivePreset] = useState<string>('auto'); // 'auto', 'creative', 'analytical', 'assertive'
  const [isSyncing, setIsSyncing] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<{
    subject: string;
    body: string;
    toneMetrics: { logic: number; empathy: number; clarity: number };
  } | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullScreen]);

  // Auto-derived tone metrics based on the active metrics or preset selection
  const getProfileTone = () => {
    const focus = metrics?.focusScore || 80;
    const logic = metrics?.logicScore || 85;
    const creativity = metrics?.creativityScore || 75;

    if (activePreset === 'creative') {
      return { logic: 40, empathy: 95, clarity: 80, label: 'Divergent & Visionary' };
    } else if (activePreset === 'analytical') {
      return { logic: 95, empathy: 45, clarity: 90, label: 'Highly Systematic' };
    } else if (activePreset === 'assertive') {
      return { logic: 85, empathy: 60, clarity: 95, label: 'Direct & Impactful' };
    }

    // Auto-derived from cognitive twin metrics
    const derivedLogic = Math.round(logic);
    const derivedEmpathy = Math.round((creativity + (metrics?.eqScore || 80)) / 2);
    const derivedClarity = Math.round((focus + (metrics?.speedScore || 80)) / 2);

    return {
      logic: derivedLogic,
      empathy: derivedEmpathy,
      clarity: derivedClarity,
      label: insights?.archetype?.title || 'Balanced Practitioner'
    };
  };

  const currentTone = getProfileTone();

  const handleSimulateSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      // Generate clean simulated draft matches the selected cognitive profile
      let subject = '';
      let body = '';

      const isHighLogic = currentTone.logic > 80;
      const isHighEmpathy = currentTone.empathy > 80;

      if (isHighLogic) {
        subject = `PROPOSAL: Q3 Design System Optimization & Fiscal Allocation`;
        body = `Hi Team,\n\nI have completed a comparative ROI analysis for our proposed design system research initiative. Based on current workflow performance audits, we anticipate a 22% reduction in design-to-code cycles.\n\nProposed Resource Budget:\n• Qualitative UX audits: $4,500\n• Dynamic toolchain licensing: $2,200\n\nI have prepared the supporting vector metrics and coordinate projections for review. Please allocate 10 minutes to verify the dataset attached so we can align next week.\n\nBest regards,\n[Your Cognitive Twin]`;
      } else if (isHighEmpathy) {
        subject = `Bringing our workspace to life: Core ideas for the new design system ✨`;
        body = `Hi everyone,\n\nI'm incredibly excited to share a vision for how we can make our team's creative workflow feel more collaborative, inspiring, and seamless. Investigating a new design system is about empowering our collective imagination.\n\nTo make this happen, I'd love to request a dedicated budget of $6,700 so we can explore modern frameworks that put our human experiences first.\n\nLet me know your thoughts—I'd love to hop on a call to bounce ideas around and hear what you think!\n\nWarmly,\n[Your Cognitive Twin]`;
      } else {
        subject = `Project Proposal: Design System Research Funding Request`;
        body = `Hi Team,\n\nI hope you're having a great week. I would like to request a formal budget approval of $6,700 to initiate our comprehensive design system research.\n\nThis funding will cover critical user research tools and framework audits to streamline our product delivery pipelines. I look forward to your support and am happy to address any questions you may have.\n\nBest regards,\n[Your Cognitive Twin]`;
      }

      setGeneratedDraft({ subject, body, toneMetrics: currentTone });
      setIsSyncing(false);
    }, 800);
  };

  return (
    <div className="w-full space-y-6">
      
      {/* HEADER HERO */}
      <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#1E1B4B] shadow-lg border border-indigo-500/10 flex flex-col md:flex-row items-center justify-between text-white">
        <div className="absolute inset-0 z-0 opacity-35 pointer-events-none bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:20px_20px]" />
        
        <div className="relative z-10 space-y-3 text-center md:text-left max-w-xl">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-mono uppercase px-3 py-1 rounded-full border border-indigo-500/30">
              Corporate Twin Integration
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono uppercase px-3 py-1 rounded-full border border-emerald-500/30">
              Step 2
            </span>
          </div>
          <h1 className="text-3xl font-serif italic text-white tracking-tight">
            Writing & Communication Twin
          </h1>
          <p className="text-xs text-indigo-200/80 leading-relaxed font-sans">
            Cognitive Twin maps your internal mental attributes. Step 2 translates those attributes into a digital persona that mirrors how you compose professional communications, write emails, and design cover letters in corporate workspaces.
          </p>
        </div>

        <div className="relative z-10 mt-6 md:mt-0 flex flex-col items-center gap-3 bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 shrink-0 text-center">
          <Briefcase className="w-8 h-8 text-indigo-300 animate-pulse" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block">External Application</span>
            <span className="text-xs font-serif italic text-white block mt-0.5">Developed by your partner</span>
          </div>
          <a 
            href="https://ai-digital-twin-sepia.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/20"
          >
            Launch Twin App <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
        
        {/* LEFT COLUMN: HOW IT INTEGRATES */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glow-card p-6 rounded-3xl space-y-4">
            <h3 className="text-sm font-serif italic text-primary flex items-center gap-2 border-b pb-3 border-black/5">
              <BrainCircuit className="w-4 h-4 text-accent-purple" /> How the Twins Synchronize
            </h3>
            
            <div className="space-y-4 text-xs text-secondary leading-relaxed">
              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold font-mono text-[10px] shrink-0">1</div>
                <div>
                  <h4 className="font-bold text-primary mb-0.5">Vector Export</h4>
                  <p className="text-[11px] text-muted">Your baseline logic, focus, speed, and creative variance coordinates are prepared as a secure profile vector payload.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold font-mono text-[10px] shrink-0">2</div>
                <div>
                  <h4 className="font-bold text-primary mb-0.5">Tone Calibration</h4>
                  <p className="text-[11px] text-muted">The Writing Twin consumes this vector to configure dynamic AI parameters: high logic yields precise analytical memos; high creativity generates persuasive narrative drafts.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold font-mono text-[10px] shrink-0">3</div>
                <div>
                  <h4 className="font-bold text-primary mb-0.5">Authentic Copy Generation</h4>
                  <p className="text-[11px] text-muted">Whether it is responding to critical workplace Slack queries or writing custom cover letters, the persona matches your personal cognitive flow.</p>
                </div>
              </div>
            </div>

            {/* Simulated Live Connection State */}
            <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <div>
                  <span className="text-[10px] font-bold text-slate-800 uppercase block">Active Synchronization Link</span>
                  <span className="text-[9px] text-slate-400 font-mono">Cognitive Twin Vector → Writing Persona</span>
                </div>
              </div>
              <span className="bg-indigo-100 text-indigo-800 font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md font-mono">Ready</span>
            </div>
          </div>

          {/* CHRONOTYPE MATCH CARD */}
          <div className="glow-card p-6 rounded-3xl space-y-3.5 bg-gradient-to-b from-white to-indigo-50/10">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Dynamic Persona Indicators</h4>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11px] text-muted font-bold mb-1">
                  <span>Analytical Priority (Logic)</span>
                  <span className="font-mono text-indigo-600">{currentTone.logic}%</span>
                </div>
                <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${currentTone.logic}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-muted font-bold mb-1">
                  <span>Divergent Narrative (Empathy)</span>
                  <span className="font-mono text-pink-600">{currentTone.empathy}%</span>
                </div>
                <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500 rounded-full transition-all duration-300" style={{ width: `${currentTone.empathy}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-muted font-bold mb-1">
                  <span>Precision Alignment (Clarity)</span>
                  <span className="font-mono text-emerald-600">{currentTone.clarity}%</span>
                </div>
                <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${currentTone.clarity}%` }} />
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100/40 text-[10px] text-slate-600 leading-normal">
              <strong>Calibrated Profile:</strong> Your writing Twin will inherit the style of a <span className="font-semibold text-indigo-700">"{currentTone.label}"</span> to compose corporate messages.
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SIMULATION PLAYGROUND */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glow-card p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3 border-black/5">
              <div>
                <h3 className="text-sm font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                  <span>✍️</span> Persona Drafting Simulator
                </h3>
                <p className="text-[10px] text-muted mt-0.5">Experience how Cognitive Twin vectors alter your Writing Twin's output style.</p>
              </div>
              <span className="bg-[#5c4ce1]/10 text-[#5c4ce1] text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Sync Preview</span>
            </div>

            {/* PRESET CHIPS */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Choose Persona Sync Mode:</label>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setActivePreset('auto')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    activePreset === 'auto' 
                      ? 'bg-accent-purple text-white border-accent-purple shadow-sm' 
                      : 'bg-white text-secondary border-black/5 hover:bg-slate-50'
                  }`}
                >
                  ✨ Auto-Sync ({insights?.archetype?.title || 'Active profile'})
                </button>
                <button 
                  onClick={() => setActivePreset('analytical')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    activePreset === 'analytical' 
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                      : 'bg-white text-secondary border-black/5 hover:bg-slate-50'
                  }`}
                >
                  🔬 High Logic Preset
                </button>
                <button 
                  onClick={() => setActivePreset('creative')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    activePreset === 'creative' 
                      ? 'bg-pink-600 text-white border-pink-600 shadow-sm' 
                      : 'bg-white text-secondary border-black/5 hover:bg-slate-50'
                  }`}
                >
                  🎨 Fluid Creative Preset
                </button>
                <button 
                  onClick={() => setActivePreset('assertive')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    activePreset === 'assertive' 
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                      : 'bg-white text-secondary border-black/5 hover:bg-slate-50'
                  }`}
                >
                  🚀 Impactful Executive
                </button>
              </div>
            </div>

            {/* EMAIL TOPIC FIELD */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Email Objective or Scenario:</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-primary focus:outline-none focus:border-accent-purple pr-10"
                  placeholder="e.g. Asking for feedback on code design..."
                />
                <PenTool className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* ACTIVATE BUTTON */}
            <button 
              onClick={handleSimulateSync}
              disabled={isSyncing}
              className="w-full bg-[#1e1a42] hover:bg-[#282358] text-white py-3.5 rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {isSyncing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Calibrating Communication Tone...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Generate Simulated Corporate Twin Draft</span>
                </>
              )}
            </button>

            {/* DRAFT RESPONSE PANEL */}
            {generatedDraft && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 bg-[#FAF9FE] border border-purple-100 rounded-2xl p-5"
              >
                <div className="flex justify-between items-center border-b border-purple-200/40 pb-2">
                  <span className="text-[9px] font-mono text-[#5c4ce1] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> Calibrated Copy Ready
                  </span>
                  <span className="text-[10px] text-muted italic">Drafted for Corporate Life</span>
                </div>

                <div className="space-y-2">
                  <div className="text-xs">
                    <span className="text-slate-400 font-bold mr-1">Subject:</span>
                    <span className="text-slate-800 font-medium">{generatedDraft.subject}</span>
                  </div>
                  <div className="p-4 bg-white border border-slate-100 rounded-xl text-[11px] text-slate-700 leading-relaxed font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {generatedDraft.body}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-muted">
                  <span>💡 Copy is automatically optimized matching your cognitive indices. Paste directly into the live workspace below!</span>
                  <a 
                    href="https://ai-digital-twin-sepia.vercel.app/" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#5c4ce1] font-bold flex items-center gap-1 hover:underline"
                  >
                    Open in secondary window <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* DIRECT INTEGRATION ROW FOR WRITING TWIN */}
      <div className="glow-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 border-black/5">
          <div>
            <h3 className="text-sm font-serif italic text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> 🔗 Directly Integrated Live Companion App
            </h3>
            <p className="text-[10px] text-muted">Use the live companion app here directly to compose & publish emails with your cognitive persona.</p>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full font-mono border border-emerald-100">
            Secure Embedding Active
          </span>
        </div>

        {/* BROWSER FRAME MOCKUP */}
        {(() => {
          const browserMockup = (
            <div className={cn(
              "border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col transition-all",
              isFullScreen 
                ? "fixed inset-0 z-[99999] h-screen w-screen rounded-none p-0 m-0 bg-white" 
                : "relative"
            )}>
              {/* Simulated Browser Title Bar */}
              <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
                {/* Left Window Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span 
                    onClick={() => isFullScreen && setIsFullScreen(false)}
                    className={cn("w-3 h-3 rounded-full bg-rose-400 block", isFullScreen && "cursor-pointer hover:bg-rose-500")}
                    title={isFullScreen ? "Exit Full Screen" : undefined}
                  />
                  <span className="w-3 h-3 rounded-full bg-amber-400 block" />
                  <span 
                    onClick={() => setIsFullScreen(!isFullScreen)}
                    className="w-3 h-3 rounded-full bg-emerald-400 block cursor-pointer hover:bg-emerald-500"
                    title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
                  />
                </div>
                
                {/* Address Bar */}
                <div className="mx-4 flex-1 max-w-xl bg-white border border-slate-200 rounded-lg py-1 px-3 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className="text-emerald-500">🔒</span>
                    <span className="truncate">https://ai-digital-twin-sepia.vercel.app/</span>
                  </div>
                  <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold shrink-0">
                    Synchronized
                  </span>
                </div>

                {/* Title bar buttons: Full Screen & Reload */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsFullScreen(!isFullScreen)}
                    className="hover:bg-slate-200 transition-colors flex items-center gap-1 text-[11px] text-[#5c4ce1] font-bold px-3 py-1 bg-white border border-[#bfaad4]/20 rounded-lg shadow-xs"
                    title={isFullScreen ? "Exit Full Screen (Esc)" : "Full Screen Option"}
                  >
                    {isFullScreen ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-[10px]">Exit Full Screen</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-[10px]">Full Screen Option</span>
                      </>
                    )}
                  </button>

                  <button 
                    onClick={() => {
                      const iframe = document.getElementById('main-writing-twin-iframe') as HTMLIFrameElement;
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
                isFullScreen ? "flex-grow h-[calc(100vh-85px)]" : "h-[520px]"
              )}>
                <iframe 
                  id="main-writing-twin-iframe"
                  src="https://ai-digital-twin-sepia.vercel.app/" 
                  className="absolute inset-0 w-full h-full border-0"
                  title="Writing Twin Integrated Workspace App"
                  allow="clipboard-read; clipboard-write; geolocation"
                />
              </div>

              {/* Frame Footer Info */}
              <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between text-[10px] text-slate-400">
                <span>⚡ Writing Twin sandbox inherits Sravani's logic-empathy bias weights</span>
                <span>{isFullScreen ? "Press ESC to exit full screen view" : "Scale factor: Full Screen Width"}</span>
              </div>
            </div>
          );

          return (isFullScreen && mounted) 
            ? createPortal(browserMockup, document.body) 
            : browserMockup;
        })()}
      </div>
    </div>
  );
};
