'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, ListOrdered, ShieldCheck, Sparkles, Building, Activity } from 'lucide-react';
import GrievanceSubmissionStudio from './GrievanceSubmissionStudio';
import LiveStatusTracker from './LiveStatusTracker';
import { useCivic } from '@/context/CivicContext';

export default function CitizenPortalView() {
  const [subTab, setSubTab] = useState<'submit' | 'track'>('submit');
  const { kpis, recentSubmittedTicket } = useCivic();

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Sub Navigation Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
              Citizen Grievance Gateway
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
            Voice Your City Concerns to Autonomous AI
          </h2>
        </div>

        {/* Studio / Tracker Switcher */}
        <div className="flex items-center bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 shrink-0">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSubTab('submit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              subTab === 'submit'
                ? 'bg-cyan-400 text-slate-950 font-black btn-tactile-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit Grievance</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSubTab('track')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer relative ${
              subTab === 'track'
                ? 'bg-cyan-400 text-slate-950 font-black btn-tactile-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>Track Resolution</span>
            {recentSubmittedTicket && (
              <span className="w-2 h-2 rounded-full bg-cyan-400 absolute -top-0.5 -right-0.5 animate-ping" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Main View Area */}
      {subTab === 'submit' ? (
        <GrievanceSubmissionStudio onSuccessViewTracker={() => setSubTab('track')} />
      ) : (
        <LiveStatusTracker />
      )}
    </div>
  );
}
