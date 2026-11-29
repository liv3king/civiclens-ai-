'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  LogIn,
  LogOut,
  ChevronDown,
  UserCheck,
  RefreshCw,
  Building2,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { APP_CONFIG } from '@/config/appConfig';
import CivicLensLogo from './CivicLensLogo';
import LoginPortalModal from './LoginPortalModal';

export default function AppNavbar() {
  const {
    activeTab,
    setActiveTab,
    kpis,
    theme,
    toggleTheme,
    currentUser,
    openAuthModal,
    logout,
    switchUserRole,
  } = useCivic();
  const [currentTime, setCurrentTime] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

            {/* User Auth Profile Dropdown / Sign-In Trigger */}
            {currentUser ? (
              <div className="relative shrink-0" ref={menuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/50 transition cursor-pointer shadow-sm"
                  title="Manage Identity & Roles"
                >
                  <div className="relative">
                    <img
                      src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100'}
                      alt={currentUser.name}
                      className="w-6 h-6 rounded-lg object-cover border border-white/20"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ${
                        currentUser.role === 'authority' ? 'bg-amber-400' : 'bg-cyan-400'
                      }`}
                    />
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-white leading-none truncate max-w-[100px]">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <span
                      className={`text-[9px] font-mono uppercase font-bold leading-none mt-0.5 ${
                        currentUser.role === 'authority' ? 'text-amber-400' : 'text-cyan-400'
                      }`}
                    >
                      {currentUser.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* User Dropdown Menu */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 5 }}
                      className="absolute right-0 mt-2 w-64 bg-[#090D16] border border-cyan-500/30 rounded-2xl shadow-2xl p-3 z-50 text-white space-y-2 backdrop-blur-xl"
                    >
                      {/* User Details */}
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{currentUser.name}</span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                              currentUser.role === 'authority'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            }`}
                          >
                            {currentUser.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{currentUser.email}</div>
                        {currentUser.badgeId && (
                          <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                            <span>Badge:</span>
                            <span className="text-cyan-300 font-bold">{currentUser.badgeId}</span>
                          </div>
                        )}
                        {currentUser.department && (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <span>Dept:</span>
                            <span className="text-amber-300 truncate font-semibold">{currentUser.department}</span>
                          </div>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            openAuthModal();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer transition"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Switch Persona / Login</span>
                        </button>

                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            switchUserRole(currentUser.role === 'citizen' ? 'authority' : 'citizen');
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer transition"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            Switch to {currentUser.role === 'citizen' ? 'Authority Officer' : 'Citizen'}
                          </span>
                        </button>

                        <div className="border-t border-white/5 my-1" />

                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 flex items-center gap-2 cursor-pointer transition"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAuthModal()}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </motion.button>
            )}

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

      {/* Global Role-Based Login & Identity Verification Modal */}
      <LoginPortalModal />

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
