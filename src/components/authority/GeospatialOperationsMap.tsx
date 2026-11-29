'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Layers,
  Filter,
  Search,
  Flame,
  CheckCircle,
  AlertTriangle,
  Radio,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { APP_CONFIG } from '@/config/appConfig';
import { Complaint } from '@/types';

// Dynamically imported Leaflet map component with ssr: false
const AuthorityLeafletMap = dynamic(
  () =>
    import('react-leaflet').then(async (mod) => {
      const L = await import('leaflet');
      const { MapContainer, TileLayer, Marker, Popup, Circle, useMap } = mod;

      // Color generator for markers based on status and priority
      const getPinIcon = (complaint: Complaint) => {
        let pinColor = '#F59E0B'; // amber default
        let ringColor = 'rgba(245, 158, 11, 0.4)';
        let pingClass = '';

        if (complaint.status === 'Resolved') {
          pinColor = '#10B981'; // emerald
          ringColor = 'rgba(16, 185, 129, 0.4)';
        } else if (complaint.priority === 'Critical') {
          pinColor = '#F43F5E'; // crimson
          ringColor = 'rgba(244, 63, 94, 0.5)';
          pingClass = 'animate-ping';
        } else if (complaint.status === 'Active') {
          pinColor = '#F59E0B'; // amber
        } else {
          pinColor = '#3B82F6'; // blue
        }

        const html = `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <span class="absolute w-8 h-8 rounded-full ${pingClass}" style="background-color: ${ringColor}"></span>
            <div class="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-950 shadow-lg transform group-hover:scale-125 transition" style="background-color: ${pinColor}">
              ${complaint.severityScore}
            </div>
          </div>
        `;

        return L.divIcon({
          className: 'authority-marker-pin',
          html,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -14],
        });
      };

      function RecenterMapOnSelection({ complaint }: { complaint: Complaint | null }) {
        const map = useMap();
        useEffect(() => {
          if (complaint) {
            map.flyTo([complaint.location.lat, complaint.location.lng], 15, { duration: 1.2 });
          }
        }, [complaint, map]);
        return null;
      }

      return function InnerOperationsMap({
        complaints,
        onSelectComplaint,
        selectedComplaint,
        showHeatmap,
      }: {
        complaints: Complaint[];
        onSelectComplaint: (c: Complaint) => void;
        selectedComplaint: Complaint | null;
        showHeatmap: boolean;
      }) {
        const center = APP_CONFIG.centerCoordinates;

        return (
          <MapContainer
            center={[center.lat, center.lng]}
            zoom={APP_CONFIG.defaultZoom}
            scrollWheelZoom={true}
            className="w-full h-full rounded-2xl overflow-hidden z-0 dark-map-tiles"
          >
            {/* OpenStreetMap with zero watermarks & cyberpunk dark styling */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Visual Heatmap / Cluster Density Intensity Rings */}
            {showHeatmap &&
              complaints.map((c) => {
                const color =
                  c.status === 'Resolved' ? '#10B981' : c.priority === 'Critical' ? '#F43F5E' : '#F59E0B';
                return (
                  <Circle
                    key={`heat-${c.id}`}
                    center={[c.location.lat, c.location.lng]}
                    radius={c.severityScore * 9}
                    pathOptions={{
                      color: 'transparent',
                      fillColor: color,
                      fillOpacity: 0.22,
                    }}
                  />
                );
              })}

            {/* Pins */}
            {complaints.map((c) => (
              <Marker
                key={c.id}
                position={[c.location.lat, c.location.lng]}
                icon={getPinIcon(c)}
                eventHandlers={{
                  click: () => onSelectComplaint(c),
                }}
              >
                <Popup className="custom-dark-popup">
                  <div className="bg-slate-900 text-white p-2 rounded-lg border border-white/20 text-xs space-y-1.5 min-w-[200px]">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-mono text-cyan-400">{c.id}</span>
                      <span className="font-semibold text-amber-400">{c.status}</span>
                    </div>
                    <div className="font-bold text-white leading-tight">{c.title}</div>
                    <div className="text-[11px] text-slate-300">
                      Dept: <span className="text-cyan-300">{c.department}</span>
                    </div>
                    <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[10px]">
                      <span className="text-rose-400 font-mono">Severity: {c.severityScore}/100</span>
                      <button
                        onClick={() => onSelectComplaint(c)}
                        className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                      >
                        Inspect Drawer →
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            <RecenterMapOnSelection complaint={selectedComplaint} />
          </MapContainer>
        );
      };
    }),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-[#0F172A] rounded-2xl flex items-center justify-center border border-white/10 animate-pulse text-xs text-slate-400">
        Loading High-Resolution Dark GIS Canvas...
      </div>
    ),
  }
);

export default function GeospatialOperationsMap() {
  const {
    complaints,
    selectedComplaint,
    setSelectedComplaintId,
    searchQuery,
    setSearchQuery,
    filterCategory,
    setFilterCategory,
    filterStatus,
    setFilterStatus,
    filterPriority,
    setFilterPriority,
    heatmapActive,
    setHeatmapActive,
  } = useCivic();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter complaints based on search and filters
  const filteredComplaints = complaints.filter((c) => {
    if (filterCategory !== 'All' && c.category !== filterCategory) return false;
    if (filterStatus !== 'All' && c.status !== filterStatus) return false;
    if (filterPriority !== 'All' && c.priority !== filterPriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.address.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="bg-[#0F172A]/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md flex flex-col">
      {/* Top Filter and Controls Bar */}
      <div className="p-4 border-b border-white/10 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ticket, keyword, or ward..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Active">Active</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="All">All Categories</option>
            {APP_CONFIG.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Heatmap intensity toggle */}
          <button
            type="button"
            onClick={() => setHeatmapActive((prev: boolean) => !prev)}
            className={`px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5 transition cursor-pointer border ${
              heatmapActive
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                : 'bg-slate-950 text-slate-400 border-white/10 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>Hotspots {heatmapActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="relative h-[480px] w-full bg-slate-950">
        {mounted && (
          <AuthorityLeafletMap
            complaints={filteredComplaints}
            onSelectComplaint={(c) => setSelectedComplaintId(c.id)}
            selectedComplaint={selectedComplaint}
            showHeatmap={heatmapActive}
          />
        )}

        {/* Floating Map Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-[400] bg-slate-950/90 backdrop-blur-md p-3 rounded-xl border border-white/10 text-[11px] text-slate-300 space-y-1.5 shadow-xl pointer-events-auto">
          <div className="font-mono text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">
            Map Incident Severity Legend
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
            <span>Critical Pending (Red)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]"></span>
            <span>Active Remediation (Amber)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"></span>
            <span>Remediated & Verified (Green)</span>
          </div>
        </div>

        {/* Pins Count Badge */}
        <div className="absolute top-4 right-4 z-[400] bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs font-mono text-cyan-300 shadow-xl flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>Showing {filteredComplaints.length} Pinned Incidents</span>
        </div>
      </div>
    </div>
  );
}
