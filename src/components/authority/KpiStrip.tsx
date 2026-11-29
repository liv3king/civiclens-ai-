'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Clock, CheckCircle2, ShieldAlert, Cpu, Sparkles, FilterX } from 'lucide-react';
import { useCivic } from '@/context/CivicContext';

export default function KpiStrip() {
  const { kpis, complaints, resetToDefaultSeed } = useCivic();

  const stats = [
    {
      label: 'Total Ingested',
      value: kpis.totalComplaints,
      subtext: 'Across 5 City Zones',
      icon: Cpu,
      accentColor: 'text-cyan-400',
      borderColor: 'border-cyan-500/20',
      bgColor: 'bg-cyan-500/5',
      glow: 'shadow-[0_0_20px_rgba(0,240,255,0.1)]',
    },
    {
      label: 'Critical Pending',
      value: kpis.criticalPending,
      subtext: 'Immediate SLA Breach Risk',
      icon: AlertCircle,
      accentColor: 'text-rose-400',
      borderColor: 'border-rose-500/30',
      bgColor: 'bg-rose-500/10',
      glow: 'shadow-[0_0_25px_rgba(244,63,94,0.15)]',
      pulse: kpis.criticalPending > 0,
    },
    {
      label: 'Active In-Progress',
      value: kpis.activeInProgress,
      subtext: 'Crews Field Dispatched',
      icon: Clock,
      accentColor: 'text-amber-400',
      borderColor: 'border-amber-500/30',
      bgColor: 'bg-amber-500/10',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.1)]',
    },
    {
      label: 'Resolved Remediation',
      value: kpis.resolvedToday,
      subtext: 'Citizen Sign-Off Complete',
      icon: CheckCircle2,
      accentColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      bgColor: 'bg-emerald-500/10',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.1)]',
    },
    {
      label: 'Avg Neural Triage',
      value: `${kpis.avgTriageTimeSeconds}s`,
      subtext: 'Multimodal Vision Inference',
      icon: Sparkles,
      accentColor: 'text-purple-400',
      borderColor: 'border-purple-500/20',
      bgColor: 'bg-purple-500/5',
      glow: 'shadow-[0_0_20px_rgba(168,85,247,0.1)]',
    },
    {
      label: 'Duplicates Prevented',
      value: `+${kpis.duplicatesPrevented}`,
      subtext: 'Geospatial Radar Merges',
      icon: ShieldAlert,
      accentColor: 'text-blue-400',
      borderColor: 'border-blue-500/20',
      bgColor: 'bg-blue-500/5',
      glow: 'shadow-[0_0_20px_rgba(59,130,246,0.1)]',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300 font-bold">
            Live Telemetry Operations Command
          </span>
        </div>
        <button
          onClick={resetToDefaultSeed}
          className="text-[11px] text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition cursor-pointer"
          title="Reset to 12 realistic seed complaints"
        >
          <FilterX className="w-3 h-3" />
          <span>Reset Sample Data</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-3.5 rounded-2xl bg-[#0F172A]/90 border ${stat.borderColor} ${stat.bgColor} ${stat.glow} backdrop-blur-md relative overflow-hidden`}
            >
              {stat.pulse && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider truncate">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.accentColor} shrink-0`} />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-2xl font-black ${stat.accentColor} font-mono tracking-tight`}>
                  {stat.value}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 truncate">{stat.subtext}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
