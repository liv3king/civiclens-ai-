'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  AlertCircle,
  Building2,
  Calendar,
  ThumbsUp,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Camera,
  FileCheck,
  Mail,
  Phone,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { Complaint, ComplaintStatus } from '@/types';
import { APP_CONFIG } from '@/config/appConfig';
import { getFallbackImage, getResolutionProofImage } from '@/lib/imageFallback';

const STATUS_STEPS = [
  { key: 'Submitted', label: 'Lodged', desc: 'Received & geotagged' },
  { key: 'AI Verified', label: 'AI Triage', desc: 'Neural defect score' },
  { key: 'Assigned to Dept', label: 'Assigned', desc: 'Routing to nodal agency' },
  { key: 'In Progress', label: 'Work Dispatched', desc: 'Crew on site' },
  { key: 'Resolved', label: 'Resolved', desc: 'Remediated & verified' },
];

export default function LiveStatusTracker() {
  const { complaints, recentSubmittedTicket } = useCivic();
  const [searchQuery, setSearchQuery] = useState(recentSubmittedTicket ? recentSubmittedTicket.id : '');
  const [currentId, setCurrentId] = useState<string>(
    recentSubmittedTicket ? recentSubmittedTicket.id : (complaints[0]?.id || '')
  );

  // Sync with complaints state so upvotes and status changes reflect immediately
  const searchedTicket = complaints.find((c) => c.id === currentId) || complaints[0] || null;

  useEffect(() => {
    if (recentSubmittedTicket) {
      setCurrentId(recentSubmittedTicket.id);
      setSearchQuery(recentSubmittedTicket.id);
    }
  }, [recentSubmittedTicket]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const found = complaints.find(
      (c) =>
        c.id.toLowerCase() === searchQuery.trim().toLowerCase() ||
        c.id.replace(/-/g, '').toLowerCase() === searchQuery.trim().replace(/-/g, '').toLowerCase()
    );
    if (found) {
      setCurrentId(found.id);
    } else {
      const keywordFound = complaints.find((c) =>
        c.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      );
      if (keywordFound) setCurrentId(keywordFound.id);
    }
  };

  const getStepIndex = (status: ComplaintStatus) => {
    if (status === 'Resolved') return 4;
    if (status === 'Active') return 3;
    return 2;
  };

  const currentStepIdx = searchedTicket ? getStepIndex(searchedTicket.status) : 0;
  const priorityStyle = searchedTicket ? APP_CONFIG.priorities[searchedTicket.priority] : null;

  return (
    <div className="space-y-6">
      {/* Search Header Bar */}
      <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-mono mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>REAL-TIME CITIZEN ESCROW TRACKER</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Track Grievance Resolution Lifecycle
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Every complaint is cryptographically tracked with live AI diagnostic records and municipal dispatch timestamps.
          </p>

          <form onSubmit={handleSearch} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter Ticket ID (e.g. CP-2026-101) or landmark..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)]"
            >
              <span>Track</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Ticket Pill suggestions */}
          <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
            <span>Quick Samples:</span>
            {complaints.slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSearchQuery(c.id);
                  setCurrentId(c.id);
                }}
                className={`px-2.5 py-1 rounded-lg border font-mono transition cursor-pointer ${
                  searchedTicket?.id === c.id
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-slate-900/60 text-slate-400 border-white/5 hover:border-white/20'
                }`}
              >
                {c.id} ({c.category})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ticket Details & Stepper */}
      {searchedTicket ? (
        <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
          {/* Top Banner */}
          <div className="px-6 py-4 bg-slate-900/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-lg border border-cyan-500/30">
                {searchedTicket.id}
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">{searchedTicket.title}</h3>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {searchedTicket.location.address}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {new Date(searchedTicket.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium border ${
                  priorityStyle?.badgeClass || 'bg-slate-800 text-slate-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle?.dotClass}`} />
                {searchedTicket.priority} Priority
              </span>

              <span
                className={`text-xs px-3 py-1 rounded-full font-bold border ${
                  searchedTicket.status === 'Resolved'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : searchedTicket.status === 'Active'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                {searchedTicket.status}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* Horizontal/Vertical Stepper (Zomato / FedEx Style) */}
            <div className="relative">
              <div className="hidden md:block absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 bg-slate-800 rounded z-0">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 rounded transition-all duration-700"
                  style={{ width: `${(currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%` }}
                ></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
                {STATUS_STEPS.map((step, idx) => {
                  const isDone = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div
                      key={step.key}
                      className={`flex md:flex-col items-center md:items-center text-left md:text-center gap-3 md:gap-2 p-3 md:p-0 rounded-xl transition ${
                        isCurrent
                          ? 'bg-cyan-950/30 md:bg-transparent border border-cyan-500/30 md:border-none'
                          : ''
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_#10B981]'
                            : isCurrent
                            ? 'bg-cyan-400 text-slate-950 shadow-[0_0_15px_#00F0FF] animate-pulse ring-4 ring-cyan-500/20'
                            : 'bg-slate-800 text-slate-500 border border-white/10'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                      </div>
                      <div>
                        <div
                          className={`text-xs font-semibold ${
                            isDone || isCurrent ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {step.label}
                        </div>
                        <div className="text-[10px] text-slate-400">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Content 2-Column */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-white/10">
              {/* Left Column (5 cols): Photo & Diagnostic Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-950 h-52 relative group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={searchedTicket.imageUrl}
                    alt={searchedTicket.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage(searchedTicket.category);
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[11px] font-mono text-cyan-300 border border-white/10">
                    Severity: {searchedTicket.severityScore}/100
                  </div>
                  <div className="absolute top-2 right-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[11px] font-medium text-amber-300 border border-white/10 flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    <span>{searchedTicket.supportCount} Endorsements</span>
                  </div>
                </div>

                {/* Official Resolution Proof Card (When Resolved) */}
                {searchedTicket.status === 'Resolved' && (
                  <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>MUNICIPAL FIXATION PROOF VERIFIED</span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        Work Signed Off
                      </span>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-emerald-500/30 bg-slate-950 h-44 relative group shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={searchedTicket.resolutionProofUrl || getResolutionProofImage(searchedTicket.category)}
                        alt="Municipal Resolution Proof"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2.5 py-1 rounded bg-slate-950/85 backdrop-blur-md text-[10px] font-mono text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <FileCheck className="w-3 h-3 text-emerald-400" />
                        <span>OFFICIAL REMEDIATION AUDIT</span>
                      </div>
                    </div>

                    {/* Citizen Proof Delivery Target */}
                    <div className="p-2.5 rounded-lg bg-slate-900/60 border border-white/5 space-y-1 text-[11px] text-slate-300">
                      <div className="flex items-center justify-between text-slate-400 text-[10px] font-mono">
                        <span>PROOF DISPATCH TARGET</span>
                        <span className="text-emerald-400 font-bold">SENT VIA RELAY</span>
                      </div>
                      <div className="flex items-center gap-3 pt-1">
                        <span className="flex items-center gap-1 font-mono text-cyan-300">
                          <Phone className="w-3 h-3" />
                          {searchedTicket.citizenPhone || '+91 98450 88214'}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-emerald-300">
                          <Mail className="w-3 h-3" />
                          {searchedTicket.citizenEmail || 'citizen.alert@gov.in'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Intelligence Card */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      Neural Assessment
                    </span>
                    <span className="font-mono text-emerald-400">
                      {searchedTicket.aiAnalysis.confidence}% Conf.
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {searchedTicket.aiAnalysis.reasoning}
                  </p>

                  <div className="pt-2 border-t border-white/5 text-[11px] space-y-1 text-slate-400">
                    <div className="flex justify-between">
                      <span>Assigned Agency:</span>
                      <span className="text-white font-medium">{searchedTicket.department}</span>
                    </div>
                    {searchedTicket.resolutionNotes && (
                      <div className="mt-2 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs">
                        <strong>Official Resolution Note:</strong> {searchedTicket.resolutionNotes}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (7 cols): Verified Audit Timeline */}
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Immutable Action Log & Dispatch Trail</span>
                </div>

                <div className="space-y-3 relative pl-4 border-l border-white/10">
                  {searchedTicket.timeline.map((item, idx) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-4 ring-slate-900 group-hover:bg-cyan-300 transition"></div>
                      <div className="bg-slate-900/50 hover:bg-slate-900/80 p-3 rounded-xl border border-white/5 transition space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{item.title}</span>
                          <span className="text-[11px] font-mono text-slate-400">{item.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-300">{item.note}</p>
                        <div className="text-[10px] text-cyan-400 font-mono pt-1">
                          Actor: {item.actor}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-slate-500 bg-[#0F172A]/50 rounded-2xl border border-white/5">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-600" />
          <p className="text-sm">No complaint matched this ticket ID or search keyword.</p>
        </div>
      )}
    </div>
  );
}
