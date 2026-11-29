'use client';

import React from 'react';
import KpiStrip from './KpiStrip';
import GeospatialOperationsMap from './GeospatialOperationsMap';
import TriageQueueTable from './TriageQueueTable';
import InspectorDrawer from './InspectorDrawer';
import DepartmentAnalytics from './DepartmentAnalytics';
import { useCivic } from '@/context/CivicContext';
import { ShieldCheck, ShieldAlert, KeyRound, Building2 } from 'lucide-react';

export default function AuthorityDashboardView() {
  const { currentUser, openAuthModal, switchUserRole } = useCivic();
  const isOfficer = currentUser?.role === 'authority';

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Officer Command Authorization Strip */}
      <div
        className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 backdrop-blur-xl ${
          isOfficer
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isOfficer ? 'bg-amber-500/20 text-amber-400' : 'bg-cyan-500/20 text-cyan-400'
            }`}
          >
            {isOfficer ? <ShieldCheck className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-white">
                {isOfficer ? `Active Commander: ${currentUser?.name}` : 'Municipal Operations Command'}
              </span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase font-bold ${
                  isOfficer
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    : 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40'
                }`}
              >
                {isOfficer ? (currentUser?.badgeId || 'OFF-4092') : 'Public Preview'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isOfficer
                ? `Authorized for triage, department routing & work order dispatch • ${currentUser?.department || 'Executive Engineer'}`
                : 'Viewing operations in observation mode. Authenticate with officer credentials for triage execution.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {isOfficer ? (
            <button
              onClick={() => openAuthModal('authority')}
              className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-xs font-semibold text-slate-200 border border-white/10 hover:border-amber-400/40 flex items-center gap-1.5 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Change Officer</span>
            </button>
          ) : (
            <button
              onClick={() => switchUserRole('authority')}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.3)]"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Authenticate as Officer</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Counters */}
      <KpiStrip />

      {/* Operations Geospatial Map */}
      <GeospatialOperationsMap />

      {/* Analytics Charts */}
      <DepartmentAnalytics />

      {/* Triage Queue Table */}
      <TriageQueueTable />

      {/* Slide-over Inspector Drawer */}
      <InspectorDrawer />
    </div>
  );
}
