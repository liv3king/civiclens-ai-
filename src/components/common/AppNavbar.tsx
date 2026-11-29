'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Users,
  Compass,
  Radio,
  Sparkles,
  Info,
  ExternalLink,
  Sun,
  Moon,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { APP_CONFIG } from '@/config/appConfig';
import CivicLensLogo from './CivicLensLogo';

export default function AppNavbar() {
  const { activeTab, setActiveTab, kpis, theme, toggleTheme } = useCivic();
  const [currentTime, setCurrentTime] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#090D16]/90 backdrop-blur-xl border-b border-white/10 shadow-lg overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Aesthetic CivicLens AI Logo & Branding */}
          <div className="flex items-center shrink-0">
            <CivicLensLogo size="md" showText={true} />
          </div>

          {/* Center Demo Switcher Pill — Strict Single Line */}
          <div className="flex items-center bg-slate-950/90 p-1 rounded-full border border-white/10 shadow-inner shrink-0">
            <button
              onClick={() => setActiveTab('citizen')}
              className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'citizen'
                  ? 'text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {activeTab === 'citizen' && (
                <motion.div
                  layoutId="navPillIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                  transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                <Users className="w-3.5 h-3.5" />
                <span>Citizen Portal</span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('authority')}
              className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'authority'
                  ? 'text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {activeTab === 'authority' && (
                <motion.div
                  layoutId="navPillIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                  transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Authority Command</span>
                {kpis.criticalPending > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                )}
              </span>
            </button>
          </div>

          {/* Right Action & Clock with Sonar Radar Micro-Animation */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden lg:flex flex-col items-end text-right font-mono">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <div className="relative flex items-center justify-center w-3.5 h-3.5">
                  <div className="w-2 h-2 rounded-full bg-[#00F5A0] shadow-[0_0_8px_#00F5A0]" />
                  <div className="sonar-ring" />
                  <div className="sonar-ring sonar-ring-delay" />
                </div>
                <span className="tracking-wider font-mono text-cyan-300 font-bold bg-slate-900/80 px-2 py-0.5 rounded-md border border-white/10 shadow-inner">
                  {currentTime || '00:00:00'} IST
                </span>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>DG-01 Grid Sync</span>
              </div>
            </div>

            {/* Theme Switcher: Cool White / Obsidian */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-xs font-semibold border border-white/10 hover:border-cyan-400/50 flex items-center gap-1.5 transition cursor-pointer shadow-sm text-slate-200 shrink-0"
              title={theme === 'light' ? 'Switch to Obsidian Dark' : 'Switch to Cool White'}
            >
              {theme === 'light' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="hidden sm:inline font-mono text-[11px] font-bold">Cool White</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="hidden sm:inline font-mono text-[11px] font-bold">Obsidian</span>
                </>
              )}
            </motion.button>

            <button
              onClick={() => setInfoOpen(true)}
              className="w-8 h-8 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-400/40 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="System Architecture & Theme Details"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Info Architecture Modal */}
      {infoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#0F172A] border border-cyan-500/30 rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <CivicLensLogo size="sm" showText={false} />
                <h3 className="text-sm font-bold">{APP_CONFIG.name} Architecture</h3>
              </div>
              <button
                onClick={() => setInfoOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
              >
                [ESC / CLOSE]
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-3 leading-relaxed">
              <p>
                <strong>Problem Statement:</strong> DG-01: AI-Assisted Citizen Grievance Intelligence and Resolution Platform (Digital Governance).
              </p>
              <div className="bg-slate-950/70 p-3 rounded-xl border border-white/5 space-y-1.5 font-mono text-[11px]">
                <div className="text-cyan-400 font-bold">Key Innovation Vectors:</div>
                <div>• Autonomous Multimodal Vision Triage (Gemini 2.5 Vision)</div>
                <div>• 500m Haversine Geospatial Duplicate Detection & Priority Boosting</div>
                <div>• Dark-Mode Palantir / Linear Command Center with Live Leaflet GIS</div>
                <div>• Real-time reactive state synchronization between Citizen & Authority</div>
              </div>
              <p className="text-[11px] text-slate-400">
                To plug in your live Gemini API key, add <code className="text-cyan-300">GEMINI_API_KEY</code> to <code className="text-cyan-300">.env.local</code>. When unset, the deterministic fallback simulator runs with 100% operational fidelity.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setInfoOpen(false)}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
