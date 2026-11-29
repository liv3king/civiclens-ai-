'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Building2,
  Sparkles,
  Layers,
  ChevronRight,
  Radar,
  ArrowRight,
} from 'lucide-react';
import { AiAnalysisResult } from '@/types';
import { APP_CONFIG } from '@/config/appConfig';
import { getFallbackImage } from '@/lib/imageFallback';

interface AiScanningModalProps {
  isOpen: boolean;
  imagePreview: string | null;
  analysis: AiAnalysisResult | null;
  isProcessing: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  provider: 'gemini-vision' | 'fallback-simulator';
}

const SCAN_STEPS = [
  'Initializing Multimodal Vision Tensor...',
  'Extracting structural surface anomalies and hazard vectors...',
  'Interrogating 500m municipal geospatial radius for duplicates...',
  'Computing municipal severity index & risk multiplier...',
  'Synthesizing remediation department SLA and routing protocol...',
];

export default function AiScanningModal({
  isOpen,
  imagePreview,
  analysis,
  isProcessing,
  onConfirm,
  onCancel,
  provider,
}: AiScanningModalProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (!isProcessing) {
      setActiveStepIndex(SCAN_STEPS.length);
      return;
    }
    const interval = setInterval(() => {
      setActiveStepIndex((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(interval);
  }, [isProcessing]);

  if (!isOpen) return null;

  const priorityStyle = analysis ? APP_CONFIG.priorities[analysis.priority] : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        className="relative w-full max-w-2xl bg-[#0B1120] border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.15)] overflow-hidden text-white"
      >
        {/* Glow accent header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

        {/* Header bar */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <BrainCircuit className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-wide flex items-center gap-2">
                <span>CivicLens Neural Triage Engine</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  {provider === 'gemini-vision' ? 'Gemini 2.5 Vision' : 'Autonomous AI Simulator'}
                </span>
              </div>
              <p className="text-xs text-slate-400">Autonomous forensic defect inspection & routing</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span>LIVE_STREAM</span>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Photo Scan Viewer with Laser Line */}
          <div className="relative rounded-xl overflow-hidden border border-white/10 bg-slate-950 h-52 flex items-center justify-center group">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Civic Issue Scan"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getFallbackImage('Roads');
                }}
                className="w-full h-full object-cover opacity-85 filter contrast-125"
              />
            ) : (
              <div className="text-slate-500 text-xs flex flex-col items-center gap-2">
                <Radar className="w-8 h-8 text-cyan-400 animate-spin" />
                <span>Geotagged image sensor telemetry active...</span>
              </div>
            )}

            {/* Futuristic Tech Overlay Grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#00F0FF_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none"></div>

            {/* Animated Laser Scanning Line */}
            {isProcessing && (
              <motion.div
                initial={{ top: '0%' }}
                animate={{ top: ['0%', '98%', '0%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#FF3B69] via-pink-400 to-[#00F5A0] shadow-[0_0_25px_#FF3B69] z-10 pointer-events-none"
              >
                <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF3B69] to-[#00F5A0] text-[9px] font-mono text-slate-950 font-black uppercase tracking-widest shadow-[0_0_15px_rgba(255,59,105,0.6)]">
                  Neural Watermelon Laser
                </div>
              </motion.div>
            )}

            {/* Corner Bracket Reticles */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400"></div>
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400"></div>
            <div className="absolute bottom-2 left-2 w-4 h-2 border-b-2 border-l-2 border-cyan-400"></div>
            <div className="absolute bottom-2 right-2 w-4 h-2 border-b-2 border-r-2 border-cyan-400"></div>

            {/* Live HUD telemetry tag */}
            <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[11px] font-mono border border-white/10 text-cyan-300">
              FOV_RES: 1080P • LAT_LNG: ACTIVE • CONF: {analysis ? `${analysis.confidence}%` : 'CALCULATING...'}
            </div>
          </div>

          {/* Stepper Status / Terminal Output */}
          <div className="bg-slate-950/90 rounded-xl p-4 border border-white/10 font-mono text-xs space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center justify-between pb-1 border-b border-white/5">
              <span>Diagnostics Terminal Pipeline</span>
              <span className="text-cyan-400">{isProcessing ? 'PROCESSING_TENSOR' : 'TRIAGE_COMPLETE'}</span>
            </div>
            {SCAN_STEPS.map((step, idx) => {
              // When done, every step is marked complete!
              const isDone = !isProcessing || idx < activeStepIndex;
              const isCurrent = isProcessing && idx === activeStepIndex;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 transition-all ${
                    isDone
                      ? 'text-emerald-400'
                      : isCurrent
                      ? 'text-cyan-300 animate-pulse'
                      : 'text-slate-600'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : isCurrent ? (
                    <Radar className="w-3.5 h-3.5 text-cyan-400 animate-spin shrink-0" />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-slate-700 shrink-0" />
                  )}
                  <span className="truncate">{step}</span>
                </div>
              );
            })}
          </div>

          {/* Revealed AI Intelligence Card */}
          <AnimatePresence>
            {!isProcessing && analysis && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 pt-2 border-t border-white/10"
              >
                {/* Score and Priority badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-900/60 p-3 rounded-xl border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">Category</div>
                    <div className="text-sm font-semibold text-white mt-1 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      {analysis.category}
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">Severity Score</div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xl font-black text-rose-400">{analysis.severityScore}</span>
                      <span className="text-xs text-slate-500">/ 100</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">Priority Matrix</div>
                    <div className="mt-1">
                      <span
                        className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium border ${
                          priorityStyle?.badgeClass || 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle?.dotClass}`} />
                        {analysis.priority}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">Confidence</div>
                    <div className="text-sm font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      {analysis.confidence}%
                    </div>
                  </div>
                </div>

                {/* Forensic Reasoning Box */}
                <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
                  <div className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5 mb-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Forensic AI Diagnostic Assessment
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{analysis.reasoning}</p>

                  {/* Detected key features */}
                  {analysis.detectedIssues && analysis.detectedIssues.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {analysis.detectedIssues.map((issue, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-slate-900 text-slate-300 border border-white/10 px-2 py-0.5 rounded-md"
                        >
                          • {issue}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Routing & SLA */}
                <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <div>
                      <div className="text-slate-400 text-[10px] uppercase">Automated Dispatch Department</div>
                      <div className="font-medium text-white">{analysis.recommendedDepartment}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-[10px] uppercase">Expected SLA</div>
                    <div className="font-semibold text-cyan-400">~{analysis.estimatedResolutionHours} Hours</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-slate-900/60 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition disabled:opacity-50 cursor-pointer"
          >
            Cancel & Re-edit
          </button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onConfirm}
            disabled={isProcessing || !analysis}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#FF3B69] via-rose-500 to-[#00F5A0] hover:from-[#FF2A55] hover:to-[#00DF8F] text-slate-950 font-black shadow-[0_0_25px_rgba(255,59,105,0.45)] flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Confirm & Dispatch Ticket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
