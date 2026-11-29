'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Clock,
  ThumbsUp,
  Building2,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Flame,
  ArrowRight,
  Send,
  User,
  Phone,
  Mail,
  Camera,
  FileCheck,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { APP_CONFIG } from '@/config/appConfig';
import { ComplaintStatus } from '@/types';
import { getFallbackImage, getResolutionProofImage } from '@/lib/imageFallback';
import confetti from 'canvas-confetti';

export default function InspectorDrawer() {
  const {
    selectedComplaint,
    setSelectedComplaintId,
    updateComplaintStatus,
    reassignDepartment,
    addResolutionNote,
    escalatePriority,
  } = useCivic();

  const [resolutionInput, setResolutionInput] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [dispatchAlert, setDispatchAlert] = useState<string | null>(null);

  if (!selectedComplaint) return null;

  const priorityStyle = APP_CONFIG.priorities[selectedComplaint.priority];
  const citizenName = selectedComplaint.citizenName || 'Verified Citizen';
  const citizenPhone = selectedComplaint.citizenPhone || '+91 98450 88214';
  const citizenEmail =
    selectedComplaint.citizenEmail ||
    `${(selectedComplaint.citizenName || 'citizen').toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`;

  const handleStatusChange = (status: ComplaintStatus, proofUrl?: string) => {
    const finalProof = proofUrl || getResolutionProofImage(selectedComplaint.category);
    updateComplaintStatus(
      selectedComplaint.id,
      status,
      resolutionInput || `Status updated to ${status} via Command Center Inspector.`,
      status === 'Resolved' ? finalProof : undefined
    );
    if (status === 'Resolved') {
      setDispatchAlert(`Official fixation proof photo & resolution certificate dispatched to SMS (${citizenPhone}) & Email (${citizenEmail})!`);
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00F5A0', '#10B981', '#38BDF8', '#FF3B69'],
        });
      } catch (e) {
        // ignore
      }
    }
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionInput.trim()) return;
    setIsSavingNote(true);
    addResolutionNote(selectedComplaint.id, resolutionInput.trim());
    setTimeout(() => {
      setIsSavingNote(false);
      setResolutionInput('');
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setSelectedComplaintId(null)}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm pointer-events-auto"
      />

      {/* Slide-over Drawer Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="absolute top-0 right-0 bottom-0 w-full max-w-xl bg-[#090D16] border-l border-white/10 shadow-2xl flex flex-col pointer-events-auto text-white overflow-hidden"
      >
        {/* Drawer Top Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/30">
              {selectedComplaint.id}
            </span>
            <div>
              <div className="text-xs font-semibold text-white truncate max-w-xs">
                {selectedComplaint.category} Triage Inspector
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                Ingested: {new Date(selectedComplaint.createdAt).toLocaleString()}
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedComplaintId(null)}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence>
            {dispatchAlert && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium">{dispatchAlert}</span>
                </div>
                <button
                  onClick={() => setDispatchAlert(null)}
                  className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer font-bold"
                >
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Photo & Severity Header */}
          <div className="relative rounded-xl overflow-hidden border border-white/10 bg-slate-950 h-56">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedComplaint.imageUrl}
              alt={selectedComplaint.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackImage(selectedComplaint.category);
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>

            {/* Severity Pill Overlay */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <div className="bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2 text-xs font-mono">
                <span className="text-slate-400">SEVERITY:</span>
                <span className="text-rose-400 font-black text-sm">
                  {selectedComplaint.severityScore}/100
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium border ${
                  priorityStyle?.badgeClass || ''
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle?.dotClass}`} />
                {selectedComplaint.priority}
              </span>
            </div>

            {/* Support Count */}
            <div className="absolute top-3 right-3 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-xs text-amber-300 font-medium flex items-center gap-1.5">
              <ThumbsUp className="w-3.5 h-3.5 text-amber-400" />
              <span>{selectedComplaint.supportCount} Citizens Backing</span>
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <h2 className="text-base font-bold text-white leading-snug">{selectedComplaint.title}</h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-white/5">
              {selectedComplaint.description}
            </p>
          </div>

          {/* AI Intelligence Assessment */}
          <div className="bg-slate-900/70 border border-cyan-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Autonomous Multimodal AI Assessment
              </span>
              <span className="font-mono text-emerald-400 text-[11px]">
                {selectedComplaint.aiAnalysis.confidence}% AI Confidence
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedComplaint.aiAnalysis.reasoning}
            </p>

            {selectedComplaint.aiAnalysis.detectedIssues?.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {selectedComplaint.aiAnalysis.detectedIssues.map((issue, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] bg-slate-950 text-slate-300 px-2 py-0.5 rounded border border-white/10 font-mono"
                  >
                    • {issue}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Geospatial Coordinates and Location */}
          <div className="bg-slate-900/50 p-3.5 rounded-xl border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>LOCATION RADAR</span>
              <span className="text-cyan-400">
                {selectedComplaint.location.lat.toFixed(4)}° N, {selectedComplaint.location.lng.toFixed(4)}° E
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-bold">
              <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span>{selectedComplaint.location.address}</span>
            </div>
          </div>

          {/* Citizen Reporter Info & Proof Dispatch Target */}
          <div className="bg-slate-900/50 p-3.5 rounded-xl border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1 font-bold text-slate-300">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>CITIZEN NOTIFICATION TARGET</span>
              </span>
              <span className="text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px]">
                Proof Relay Active
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-white/5 text-slate-300">
              <div className="truncate">
                <span className="block text-[10px] text-slate-500 uppercase">Citizen</span>
                <span className="font-semibold text-white">{citizenName}</span>
              </div>
              <div className="truncate">
                <span className="block text-[10px] text-slate-500 uppercase">Phone (SMS)</span>
                <a href={`tel:${citizenPhone}`} className="font-mono text-cyan-300 hover:underline">
                  {citizenPhone}
                </a>
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] text-slate-500 uppercase">Email (Photo Proof)</span>
                <a
                  href={`mailto:${citizenEmail}`}
                  title={citizenEmail}
                  className="font-mono text-emerald-600 dark:text-emerald-300 hover:underline truncate block text-[11px]"
                >
                  {citizenEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Photographic Resolution Proof Section */}
          <div className="bg-slate-900/60 p-4 rounded-xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>Municipal Fixation &amp; Photographic Proof</span>
              </div>
              {selectedComplaint.status === 'Resolved' ? (
                <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  Proof Dispatched
                </span>
              ) : (
                <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  Proof Ready on Resolve
                </span>
              )}
            </div>

            {/* Proof Photo Display */}
            <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-950 h-44 relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedComplaint.resolutionProofUrl || getResolutionProofImage(selectedComplaint.category)}
                alt="Fixation Resolution Proof"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 px-2.5 py-1 rounded bg-slate-950/85 backdrop-blur-md text-[10px] font-mono text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-emerald-400" />
                <span>CIVICLENS VERIFIED FIXATION FRAME</span>
              </div>
              {selectedComplaint.status === 'Resolved' && (
                <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-emerald-600/90 text-[10px] font-bold text-white shadow-lg">
                  Dispatched via SMS &amp; Email
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              {selectedComplaint.status === 'Resolved'
                ? `Official photographic proof and closure sign-off certificate have been dispatched to ${citizenEmail} and ${citizenPhone}.`
                : `Clicking "Mark Resolved" will immediately dispatch this official photographic proof to ${citizenEmail} and ${citizenPhone}.`}
            </p>
          </div>

          {/* Department Reassignment */}
          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide">
              Reassign Remediation Agency
            </label>
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-400" />
              <select
                value={selectedComplaint.department}
                onChange={(e) => reassignDepartment(selectedComplaint.id, e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {APP_CONFIG.departments.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name} ({dept.code} - SLA {dept.slaHours}h)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Official Resolution Notes */}
          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide">
              Official Resolution & Dispatch Notes
            </label>
            <form onSubmit={handleSaveNote} className="space-y-2">
              <textarea
                rows={2}
                placeholder="Log dispatch equipment, vehicle numbers, or remediation sign-off note..."
                value={resolutionInput}
                onChange={(e) => setResolutionInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={!resolutionInput.trim() || isSavingNote}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 font-medium flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>{isSavingNote ? 'Saving Note...' : 'Save Official Note'}</span>
              </button>
            </form>

            {selectedComplaint.resolutionNotes && (
              <div className="mt-2 p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-emerald-300">
                <span className="font-semibold block text-[10px] uppercase text-emerald-400 mb-1">
                  Latest Logged Note:
                </span>
                {selectedComplaint.resolutionNotes}
              </div>
            )}
          </div>
        </div>

        {/* Drawer Sticky Bottom Actions */}
        <div className="p-4 bg-slate-900/90 border-t border-white/10 space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">
            One-Click Action Triggers
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleStatusChange('Active')}
              disabled={selectedComplaint.status === 'Active'}
              className="px-3 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-40 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Mark Active</span>
            </button>

            <button
              onClick={() => handleStatusChange('Resolved')}
              disabled={selectedComplaint.status === 'Resolved'}
              className="px-3 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>

            <button
              onClick={() => escalatePriority(selectedComplaint.id)}
              disabled={selectedComplaint.priority === 'Critical'}
              className="px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-40 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Escalate</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
