export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type ComplaintStatus = 'Pending' | 'Active' | 'Resolved';

export type UserRole = 'citizen' | 'authority' | 'admin';

export interface CivicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string; // e.g. "Roads & Infrastructure", "Health & Sanitation"
  badgeId?: string; // e.g. "OFF-4092"
  ward?: string; // e.g. "Ward 114 - Indiranagar, Bengaluru"
  isVerified?: boolean;
}

export type ComplaintCategory =
  | 'Roads'
  | 'Sanitation'
  | 'Drainage'
  | 'Streetlights'
  | 'Water Supply';

export interface LocationCoords {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
}

export interface AiAnalysisResult {
  category: ComplaintCategory;
  priority: PriorityLevel;
  severityScore: number; // 0 - 100
  confidence: number; // 0 - 100
  reasoning: string;
  detectedIssues: string[];
  recommendedDepartment: string;
  estimatedResolutionHours: number;
}

export interface ComplaintTimelineItem {
  status: ComplaintStatus | 'Submitted' | 'AI Triage';
  title: string;
  timestamp: string;
  note: string;
  actor: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: PriorityLevel;
  severityScore: number;
  status: ComplaintStatus;
  department: string;
  location: LocationCoords;
  imageUrl: string;
  supportCount: number; // +1 upvotes from other citizens
  createdAt: string;
  updatedAt: string;
  citizenName?: string;
  citizenPhone?: string;
  citizenEmail?: string;
  aiAnalysis: AiAnalysisResult;
  resolutionNotes?: string;
  resolutionProofUrl?: string;
  notificationSent?: boolean;
  resolvedAt?: string;
  timeline: ComplaintTimelineItem[];
}

export interface KpiStats {
  totalComplaints: number;
  criticalPending: number;
  activeInProgress: number;
  resolvedToday: number;
  avgTriageTimeSeconds: number;
  duplicatesPrevented: number;
}
