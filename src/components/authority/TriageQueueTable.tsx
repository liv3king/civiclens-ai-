'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ThumbsUp,
  MapPin,
  Clock,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { Complaint } from '@/types';
import { APP_CONFIG } from '@/config/appConfig';
import { getFallbackImage } from '@/lib/imageFallback';

export default function TriageQueueTable() {
  const {
    complaints,
    selectedComplaintId,
    setSelectedComplaintId,
    filterCategory,
    filterStatus,
    filterPriority,
    searchQuery,
  } = useCivic();

  const filtered = complaints.filter((c) => {
    if (filterCategory !== 'All' && c.category !== filterCategory) return false;
    if (filterStatus !== 'All' && c.status !== filterStatus) return false;
    if (filterPriority !== 'All' && c.priority !== filterPriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.address.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Table Header */}
      <div className="p-4 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
          <h3 className="text-sm font-bold text-white tracking-wide">
            Live Municipal Triage Dispatch Queue
          </h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
            {filtered.length} Grievances
          </span>
        </div>
        <div className="text-[11px] text-slate-400">
          Click any row to open the <strong className="text-cyan-400">Inspector Drawer</strong>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead className="bg-slate-100/90 dark:bg-slate-950/80 text-[10px] font-mono text-slate-700 dark:text-slate-400 uppercase tracking-wider border-b border-slate-300 dark:border-white/5">
            <tr>
              <th className="py-3 px-3 w-36 whitespace-nowrap">Ticket &amp; Visual</th>
              <th className="py-3 px-3">Category &amp; Title</th>
              <th className="py-3 px-3 w-32 whitespace-nowrap">Severity &amp; SLA</th>
              <th className="py-3 px-3 w-44">Assigned Dept</th>
              <th className="py-3 px-3 w-36 whitespace-nowrap">Community Voice</th>
              <th className="py-3 px-3 w-28 whitespace-nowrap">Status</th>
              <th className="py-3 px-3 w-20 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-sans">
            {filtered.map((complaint) => {
              const isSelected = selectedComplaintId === complaint.id;
              const priorityStyle = APP_CONFIG.priorities[complaint.priority];

              return (
                <tr
                  key={complaint.id}
                  onClick={() => setSelectedComplaintId(complaint.id)}
                  className={`transition cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-50/95 dark:bg-cyan-950/40 border-l-4 border-cyan-500 shadow-sm'
                      : 'hover:bg-slate-100/80 dark:hover:bg-cyan-950/20'
                  }`}
                >
                  {/* Ticket & Photo */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-300 dark:border-white/10 bg-slate-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={complaint.imageUrl}
                          alt={complaint.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getFallbackImage(complaint.category);
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                        {complaint.id}
                      </span>
                    </div>
                  </td>

                  {/* Category & Title */}
                  <td className="py-2.5 px-3 min-w-[200px]">
                    <div className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 font-bold">
                      {complaint.category}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-sm">
                      {complaint.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 truncate mt-0.5 max-w-xs">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{complaint.location.address}</span>
                    </div>
                  </td>

                  {/* Severity & SLA */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <div className="w-10 bg-slate-200 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-300 dark:border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                          style={{ width: `${complaint.severityScore}%` }}
                        ></div>
                      </div>
                      <span className="font-mono font-black text-slate-900 dark:text-white text-xs">
                        {complaint.severityScore}
                      </span>
                    </div>
                    <div className="mt-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                          priorityStyle?.badgeClass || ''
                        }`}
                      >
                        <span className={`w-1 h-1 rounded-full ${priorityStyle?.dotClass}`} />
                        {complaint.priority}
                      </span>
                    </div>
                  </td>

                  {/* Assigned Dept */}
                  <td className="py-2.5 px-3">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1 max-w-[170px]">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 shrink-0" />
                      <span className="truncate">{complaint.department}</span>
                    </div>
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                      Confidence: {complaint.aiAnalysis.confidence}%
                    </div>
                  </td>

                  {/* Community Voice */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 text-xs">
                      <ThumbsUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{complaint.supportCount} Citizens</span>
                    </div>
                    {complaint.supportCount > 1 && (
                      <span className="text-[10px] text-cyan-700 dark:text-cyan-400 font-mono font-semibold block">
                        +{complaint.supportCount - 1} Duplicates Merged
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${
                        complaint.status === 'Resolved'
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                          : complaint.status === 'Active'
                          ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                          : 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'
                      }`}
                    >
                      {complaint.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedComplaintId(complaint.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-600 text-white dark:bg-slate-800 dark:hover:bg-cyan-500 dark:hover:text-slate-950 dark:text-slate-200 text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      Inspect →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
