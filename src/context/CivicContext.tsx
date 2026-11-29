'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Complaint, ComplaintCategory, ComplaintStatus, KpiStats, PriorityLevel } from '@/types';
import { SEED_COMPLAINTS } from '@/data/seedComplaints';
import { APP_CONFIG } from '@/config/appConfig';
import { getResolutionProofImage } from '@/lib/imageFallback';

interface CivicContextType {
  complaints: Complaint[];
  activeTab: 'citizen' | 'authority';
  setActiveTab: (tab: 'citizen' | 'authority') => void;
  selectedComplaintId: string | null;
  setSelectedComplaintId: (id: string | null) => void;
  selectedComplaint: Complaint | null;

  // Filters & Map controls
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterCategory: string;
  setFilterCategory: (cat: string) => void;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  filterPriority: string;
  setFilterPriority: (priority: string) => void;
  heatmapActive: boolean;
  setHeatmapActive: (active: boolean | ((prev: boolean) => boolean)) => void;

  // Actions
  addComplaint: (
    newComplaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'supportCount' | 'timeline'>
  ) => Complaint;
  upvoteComplaint: (id: string) => void;
  updateComplaintStatus: (id: string, status: ComplaintStatus, note?: string, proofUrl?: string) => void;
  reassignDepartment: (id: string, newDept: string, note?: string) => void;
  addResolutionNote: (id: string, note: string) => void;
  escalatePriority: (id: string) => void;
  resetToDefaultSeed: () => void;

  // Submissions tracking
  recentSubmittedTicket: Complaint | null;
  setRecentSubmittedTicket: (c: Complaint | null) => void;

  // KPIs
  kpis: KpiStats;

  // Theme (Light = Cool White, Dark = Obsidian)
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const CivicContext = createContext<CivicContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'civiclens_ai_complaints_v2';

export function CivicProvider({ children }: { children: React.ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'citizen' | 'authority'>('citizen');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [heatmapActive, setHeatmapActive] = useState(false);
  const [recentSubmittedTicket, setRecentSubmittedTicket] = useState<Complaint | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Sync theme with document element and localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('civiclens_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      } else {
        setTheme('light'); // default to cool white
      }
    } catch (e) {
      setTheme('light');
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.remove('light');
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
      try {
        localStorage.setItem('civiclens_theme', theme);
      } catch (e) {}
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Initialize from localStorage or seed
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hydrated = parsed.map((c: Complaint) => ({
            ...c,
            citizenEmail:
              c.citizenEmail ||
              `${(c.citizenName || 'citizen').toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`,
          }));
          setComplaints(hydrated);
          setIsLoaded(true);
          return;
        }
      }
    } catch (e) {
      console.warn('Could not read from localStorage, using seed data:', e);
    }
    setComplaints(SEED_COMPLAINTS);
    setIsLoaded(true);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isLoaded && complaints.length > 0) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(complaints));
      } catch (e) {
        console.warn('Could not save to localStorage:', e);
      }
    }
  }, [complaints, isLoaded]);

  const selectedComplaint = complaints.find((c) => c.id === selectedComplaintId) || null;

  const addComplaint = (
    data: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'supportCount' | 'timeline'>
  ): Complaint => {
    const newId = `CP-2026-${100 + complaints.length + 1}`;
    const now = new Date().toISOString();
    const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newTicket: Complaint = {
      ...data,
      id: newId,
      supportCount: 1,
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          status: 'Submitted',
          title: 'Grievance Lodged',
          timestamp: `Just now (${dateFormatted})`,
          note: 'Direct submission via Smart Grievance Studio.',
          actor: data.citizenName || 'Citizen Portal',
        },
        {
          status: 'AI Triage',
          title: 'AI Forensic Scan Complete',
          timestamp: `Just now (${dateFormatted})`,
          note: `Classified as ${data.priority} ${data.category} (Score: ${data.severityScore}/100). Auto-assigned to ${data.department}.`,
          actor: 'CivicLens Neural Engine',
        },
      ],
    };

    setComplaints((prev) => [newTicket, ...prev]);
    setRecentSubmittedTicket(newTicket);
    return newTicket;
  };

  const upvoteComplaint = (id: string) => {
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newCount = item.supportCount + 1;
          // Auto-escalate severity & priority if upvotes are high
          const newScore = Math.min(100, item.severityScore + 3);
          let newPriority = item.priority;
          if (newScore >= 80) newPriority = 'Critical';
          else if (newScore >= 60) newPriority = 'High';

          const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          return {
            ...item,
            supportCount: newCount,
            severityScore: newScore,
            priority: newPriority,
            updatedAt: new Date().toISOString(),
            timeline: [
              ...item.timeline,
              {
                status: item.status,
                title: 'Citizen Upvote Endorsed',
                timestamp: `Today at ${dateFormatted}`,
                note: `Another citizen corroborated this grievance nearby. Total citizen endorsements: ${newCount}. Priority elevated.`,
                actor: 'Citizen Verification',
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const updateComplaintStatus = (
    id: string,
    status: ComplaintStatus,
    note?: string,
    proofUrl?: string
  ) => {
    const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const isResolved = status === 'Resolved';
          const assignedProof = isResolved
            ? proofUrl || item.resolutionProofUrl || getResolutionProofImage(item.category)
            : item.resolutionProofUrl;

          return {
            ...item,
            status,
            updatedAt: new Date().toISOString(),
            resolvedAt: isResolved ? item.resolvedAt || new Date().toISOString() : item.resolvedAt,
            resolutionNotes: note || item.resolutionNotes,
            resolutionProofUrl: assignedProof,
            notificationSent: isResolved ? true : item.notificationSent,
            timeline: [
              ...item.timeline,
              {
                status,
                title: isResolved
                  ? 'Grievance Resolved & Photographic Proof Dispatched'
                  : status === 'Active'
                  ? 'Work Order Dispatched'
                  : 'Status Transitioned',
                timestamp: `Today at ${dateFormatted}`,
                note: isResolved
                  ? `${note || 'Official remediation signed off.'} Photographic proof of fixation dispatched to citizen via SMS (${item.citizenPhone || '+91 98450 88214'}) and Email (${item.citizenEmail || 'citizen.alert@gov.in'}).`
                  : note || `Status transitioned to ${status} by Authority Controller.`,
                actor: 'Smart City Operations Command',
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const reassignDepartment = (id: string, newDept: string, note?: string) => {
    const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            department: newDept,
            updatedAt: new Date().toISOString(),
            timeline: [
              ...item.timeline,
              {
                status: item.status,
                title: 'Department Reassigned',
                timestamp: `Today at ${dateFormatted}`,
                note: note || `Transferred to ${newDept} for specialized remediation.`,
                actor: 'Supervisory Dispatcher',
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const addResolutionNote = (id: string, note: string) => {
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            resolutionNotes: note,
            updatedAt: new Date().toISOString(),
          };
        }
        return item;
      })
    );
  };

  const escalatePriority = (id: string) => {
    const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            priority: 'Critical',
            severityScore: Math.max(88, item.severityScore),
            updatedAt: new Date().toISOString(),
            timeline: [
              ...item.timeline,
              {
                status: item.status,
                title: 'Emergency Priority Escalation',
                timestamp: `Today at ${dateFormatted}`,
                note: 'Manually escalated to Critical priority under Emergency Municipal Protocol.',
                actor: 'City Operations Chief',
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const resetToDefaultSeed = () => {
    setComplaints(SEED_COMPLAINTS);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_COMPLAINTS));
    setSelectedComplaintId(null);
  };

  // Compute live KPIs
  const totalComplaints = complaints.length;
  const criticalPending = complaints.filter((c) => c.priority === 'Critical' && c.status === 'Pending').length;
  const activeInProgress = complaints.filter((c) => c.status === 'Active').length;
  const resolvedToday = complaints.filter((c) => c.status === 'Resolved').length;
  // Sum of duplicate upvotes above 1
  const duplicatesPrevented = complaints.reduce((acc, curr) => acc + (curr.supportCount > 1 ? curr.supportCount - 1 : 0), 0);

  const kpis: KpiStats = {
    totalComplaints,
    criticalPending,
    activeInProgress,
    resolvedToday,
    avgTriageTimeSeconds: 1.4,
    duplicatesPrevented,
  };

  return (
    <CivicContext.Provider
      value={{
        complaints,
        activeTab,
        setActiveTab,
        selectedComplaintId,
        setSelectedComplaintId,
        selectedComplaint,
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
        addComplaint,
        upvoteComplaint,
        updateComplaintStatus,
        reassignDepartment,
        addResolutionNote,
        escalatePriority,
        resetToDefaultSeed,
        recentSubmittedTicket,
        setRecentSubmittedTicket,
        kpis,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
}

export function useCivic() {
  const context = useContext(CivicContext);
  if (!context) {
    throw new Error('useCivic must be used within a CivicProvider');
  }
  return context;
}
