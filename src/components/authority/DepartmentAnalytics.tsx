'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, ShieldAlert, TrendingUp } from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { APP_CONFIG } from '@/config/appConfig';

export default function DepartmentAnalytics() {
  const { complaints } = useCivic();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Compute complaints by category
  const categoryData = APP_CONFIG.categories.map((cat) => {
    const count = complaints.filter((c) => c.category === cat.id).length;
    return {
      name: cat.id,
      count,
      accent: cat.accent,
    };
  });

  // Compute status breakdown
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const activeCount = complaints.filter((c) => c.status === 'Active').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const statusData = [
    { name: 'Pending', value: pendingCount, color: '#F43F5E' },
    { name: 'In Progress', value: activeCount, color: '#F59E0B' },
    { name: 'Resolved', value: resolvedCount, color: '#10B981' },
  ];

  if (!mounted) {
    return (
      <div className="h-64 bg-[#0F172A] rounded-2xl border border-white/10 flex items-center justify-center text-xs text-slate-500 animate-pulse">
        Generating Municipal Intelligence Analytics...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Category Bar Chart (7 cols) */}
      <div className="lg:col-span-7 bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white tracking-wide">
              Incidents Ingestion by Civic Domain
            </h3>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
            Real-Time Sync
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="name"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#090D16',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '11px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                }}
                itemStyle={{ color: '#00F0FF' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.accent} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Donut Chart (5 cols) */}
      <div className="lg:col-span-5 bg-[#0F172A]/90 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white tracking-wide">Remediation Status Split</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Total {complaints.length} Tickets
          </span>
        </div>

        <div className="h-52 w-full relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`pie-cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#090D16',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '11px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center stats text inside donut */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-mono font-black text-white">{complaints.length}</span>
            <span className="text-[10px] uppercase font-mono text-slate-400">Grievances</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-around text-xs pt-3 border-t border-white/5">
          {statusData.map((s, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-slate-300 font-medium">
                {s.name}: <strong className="text-white font-mono">{s.value}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
