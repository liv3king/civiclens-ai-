'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ThumbsUp, MapPin, Clock, ArrowRight, ShieldAlert, Check } from 'lucide-react';
import { Complaint } from '@/types';
import { getFallbackImage } from '@/lib/imageFallback';
import confetti from 'canvas-confetti';

interface DuplicateAlertModalProps {
  isOpen: boolean;
  distanceMeters: number;
  matchedComplaint: Complaint;
  onUpvoteAndBoost: () => void;
  onSubmitAnyway: () => void;
  onCancel: () => void;
}

export default function DuplicateAlertModal({
  isOpen,
  distanceMeters,
  matchedComplaint,
  onUpvoteAndBoost,
  onSubmitAnyway,
  onCancel,
}: DuplicateAlertModalProps) {
  if (!isOpen || !matchedComplaint) return null;

  const handleUpvote = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#00F0FF', '#10B981', '#F59E0B'],
      });
    } catch (e) {
      // ignore
    }
    onUpvoteAndBoost();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-lg bg-[#0F172A] border border-amber-500/40 rounded-2xl shadow-[0_0_40px_rgba(245,158,11,0.2)] overflow-hidden text-white"
      >
        <div className="h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500"></div>

        <div className="p-6 space-y-5">
          {/* Alert Header */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30 mb-1">
                Geospatial Duplicate Match ({distanceMeters}m Away)
              </div>
              <h3 className="text-base font-bold text-white leading-snug">
                Similar Civic Grievance Already Reported Nearby!
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Our AI spatial deduplication detected an existing active report for this exact zone.
              </p>
            </div>
          </div>

          {/* Matched Ticket Card */}
          <div className="bg-slate-950/70 rounded-xl p-3.5 border border-white/10 space-y-3">
            <div className="flex gap-3">
              {matchedComplaint.imageUrl && (
                <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={matchedComplaint.imageUrl}
                    alt={matchedComplaint.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage(matchedComplaint.category);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono text-cyan-400">{matchedComplaint.id}</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium">
                    {matchedComplaint.status}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white line-clamp-1">
                  {matchedComplaint.title}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {matchedComplaint.description}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-1 truncate max-w-[240px]">
                <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="truncate">{matchedComplaint.location.address}</span>
              </div>
              <div className="flex items-center gap-1 font-semibold text-white">
                <ThumbsUp className="w-3 h-3 text-amber-400" />
                <span>{matchedComplaint.supportCount} Citizens Endorsed</span>
              </div>
            </div>
          </div>

          {/* Value proposition message */}
          <div className="text-xs text-slate-300 bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 animate-ping"></div>
            <span>
              <strong>Smart Recommendation:</strong> Endorsing the existing ticket combines community voice, immediately raises priority on the municipal dashboard, and prevents dispatch congestion.
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="px-6 py-4 bg-slate-900/60 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onSubmitAnyway}
            className="w-full sm:w-auto text-xs text-slate-400 hover:text-white transition py-2 cursor-pointer"
          >
            Submit as Separate Issue
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onCancel}
              className="px-3 py-2 text-xs rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleUpvote}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>Upvote & Boost Priority (+1)</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
