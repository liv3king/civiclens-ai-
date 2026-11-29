import { ComplaintCategory, PriorityLevel } from '@/types';

export const APP_CONFIG = {
  name: 'CivicLens AI',
  tagline: 'Autonomous Smart City Grievance Intelligence & Resolution Command',
  edition: 'Smart City Mission 2026',
  version: '2.5.0-PROD',
  defaultCity: 'Bengaluru Smart Urban Zone',
  centerCoordinates: {
    lat: 12.9716,
    lng: 77.5946,
  },
  defaultZoom: 13,
  duplicateRadiusMeters: 500,

  categories: [
    {
      id: 'Roads' as ComplaintCategory,
      label: 'Roads & Infrastructure',
      icon: 'Construction',
      color: 'amber',
      accent: '#F59E0B',
      deptId: 'PWD',
      deptName: 'Public Works Dept (PWD)',
    },
    {
      id: 'Sanitation' as ComplaintCategory,
      label: 'Sanitation & Solid Waste',
      icon: 'Trash2',
      color: 'emerald',
      accent: '#10B981',
      deptId: 'BBMP_SWM',
      deptName: 'Municipal Solid Waste Mgmt',
    },
    {
      id: 'Drainage' as ComplaintCategory,
      label: 'Drainage & Stormwater',
      icon: 'Waves',
      color: 'cyan',
      accent: '#06B6D4',
      deptId: 'SWD',
      deptName: 'Stormwater Drainage Div.',
    },
    {
      id: 'Streetlights' as ComplaintCategory,
      label: 'Streetlighting & Power',
      icon: 'Zap',
      color: 'violet',
      accent: '#8B5CF6',
      deptId: 'BESCOM',
      deptName: 'City Electricity & Lighting Dept',
    },
    {
      id: 'Water Supply' as ComplaintCategory,
      label: 'Water Supply & Pipelines',
      icon: 'Droplets',
      color: 'blue',
      accent: '#3B82F6',
      deptId: 'BWSSB',
      deptName: 'Water Supply & Sewerage Board',
    },
  ],

  departments: [
    { id: 'PWD', name: 'Public Works Dept (PWD)', code: 'PWD-01', slaHours: 48 },
    { id: 'BBMP_SWM', name: 'Municipal Solid Waste Mgmt', code: 'SWM-04', slaHours: 24 },
    { id: 'SWD', name: 'Stormwater Drainage Div.', code: 'SWD-02', slaHours: 36 },
    { id: 'BESCOM', name: 'City Electricity & Lighting Dept', code: 'ELEC-09', slaHours: 12 },
    { id: 'BWSSB', name: 'Water Supply & Sewerage Board', code: 'WTR-03', slaHours: 24 },
  ],

  priorities: {
    Critical: {
      color: 'crimson',
      badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      dotClass: 'bg-rose-500 shadow-[0_0_8px_#f43f5e]',
      minSeverity: 80,
    },
    High: {
      color: 'orange',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      dotClass: 'bg-amber-500 shadow-[0_0_8px_#f59e0b]',
      minSeverity: 60,
    },
    Medium: {
      color: 'yellow',
      badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      dotClass: 'bg-yellow-400 shadow-[0_0_8px_#eab308]',
      minSeverity: 35,
    },
    Low: {
      color: 'blue',
      badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      dotClass: 'bg-blue-400 shadow-[0_0_8px_#60a5fa]',
      minSeverity: 0,
    },
  } as Record<PriorityLevel, { color: string; badgeClass: string; dotClass: string; minSeverity: number }>,

  theme: {
    bgObsidian: '#090D16',
    bgCardSlate: '#0F172A',
    electricCyan: '#00F0FF',
    crimson: '#FF3366',
    amber: '#F59E0B',
    emerald: '#10B981',
  },
};
