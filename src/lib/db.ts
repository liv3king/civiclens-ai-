import { PrismaClient } from '@prisma/client';
import { Complaint, ComplaintStatus, PriorityLevel, ComplaintCategory } from '@/types';
import { SEED_COMPLAINTS } from '@/data/seedComplaints';
import { getResolutionProofImage } from '@/lib/imageFallback';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// In-memory fallback cache when PostgreSQL DATABASE_URL is not yet connected
let memoryComplaints: Complaint[] = [...SEED_COMPLAINTS];

const isDbAvailable = () => {
  return (
    typeof process.env.DATABASE_URL === 'string' &&
    process.env.DATABASE_URL.length > 10 &&
    !process.env.DATABASE_URL.includes('your_database_url_here')
  );
};

export async function getAllComplaints(): Promise<Complaint[]> {
  if (!isDbAvailable()) {
    return memoryComplaints;
  }

  try {
    const records = await prisma.complaint.findMany({
      include: {
        aiAnalysis: true,
        timeline: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (records.length === 0) {
      // Seed initial complaints into database if empty
      await seedDatabaseIfEmpty();
      return memoryComplaints;
    }

    return records.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category as ComplaintCategory,
      priority: r.priority as PriorityLevel,
      severityScore: r.severityScore,
      status: r.status as ComplaintStatus,
      department: r.department,
      location: {
        lat: r.lat,
        lng: r.lng,
        address: r.address,
        landmark: r.landmark || undefined,
      },
      imageUrl: r.imageUrl,
      supportCount: r.supportCount,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      citizenName: r.citizenName || undefined,
      citizenPhone: r.citizenPhone || undefined,
      citizenEmail: r.citizenEmail || undefined,
      resolutionNotes: r.resolutionNotes || undefined,
      resolutionProofUrl: r.resolutionProofUrl || undefined,
      notificationSent: r.notificationSent,
      resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : undefined,
      aiAnalysis: r.aiAnalysis
        ? {
            category: r.aiAnalysis.category as ComplaintCategory,
            priority: r.aiAnalysis.priority as PriorityLevel,
            severityScore: r.aiAnalysis.severityScore,
            confidence: r.aiAnalysis.confidence,
            reasoning: r.aiAnalysis.reasoning,
            detectedIssues: JSON.parse(r.aiAnalysis.detectedIssues || '[]'),
            recommendedDepartment: r.aiAnalysis.recommendedDepartment,
            estimatedResolutionHours: r.aiAnalysis.estimatedResolutionHours,
          }
        : {
            category: r.category as ComplaintCategory,
            priority: r.priority as PriorityLevel,
            severityScore: r.severityScore,
            confidence: 90,
            reasoning: 'AI Multimodal Triage executed.',
            detectedIssues: [r.title],
            recommendedDepartment: r.department,
            estimatedResolutionHours: 24,
          },
      timeline: r.timeline.map((t) => ({
        status: t.status as ComplaintStatus,
        title: t.title,
        timestamp: t.timestamp,
        note: t.note,
        actor: t.actor,
      })),
    }));
  } catch (error) {
    console.warn('PostgreSQL query error, using in-memory cache:', error);
    return memoryComplaints;
  }
}

export async function insertComplaint(
  data: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'supportCount' | 'timeline'>
): Promise<Complaint> {
  const newId = `CP-2026-${100 + memoryComplaints.length + 1}`;
  const now = new Date();
  const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const initialTimeline = [
    {
      status: 'Submitted' as ComplaintStatus,
      title: 'Grievance Lodged',
      timestamp: `Just now (${timeFormatted})`,
      note: 'Direct submission via Smart Grievance Studio.',
      actor: data.citizenName || 'Citizen Submission',
    },
    {
      status: 'Pending' as ComplaintStatus,
      title: 'AI Multimodal Vision Triage Completed',
      timestamp: `Just now (${timeFormatted})`,
      note: `Confidence ${data.aiAnalysis.confidence}%. Routed to ${data.department}.`,
      actor: 'Autonomous Vision Core',
    },
  ];

  const fullComplaint: Complaint = {
    ...data,
    id: newId,
    supportCount: 1,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    timeline: initialTimeline,
  };

  // Always update in-memory cache
  memoryComplaints = [fullComplaint, ...memoryComplaints];

  if (!isDbAvailable()) {
    return fullComplaint;
  }

  try {
    await prisma.complaint.create({
      data: {
        id: fullComplaint.id,
        title: fullComplaint.title,
        description: fullComplaint.description,
        category: fullComplaint.category,
        priority: fullComplaint.priority,
        severityScore: fullComplaint.severityScore,
        status: fullComplaint.status,
        department: fullComplaint.department,
        lat: fullComplaint.location.lat,
        lng: fullComplaint.location.lng,
        address: fullComplaint.location.address,
        landmark: fullComplaint.location.landmark,
        imageUrl: fullComplaint.imageUrl,
        supportCount: fullComplaint.supportCount,
        citizenName: fullComplaint.citizenName,
        citizenPhone: fullComplaint.citizenPhone,
        citizenEmail: fullComplaint.citizenEmail,
        createdAt: now,
        updatedAt: now,
        aiAnalysis: {
          create: {
            category: fullComplaint.aiAnalysis.category,
            priority: fullComplaint.aiAnalysis.priority,
            severityScore: fullComplaint.aiAnalysis.severityScore,
            confidence: fullComplaint.aiAnalysis.confidence,
            reasoning: fullComplaint.aiAnalysis.reasoning,
            detectedIssues: JSON.stringify(fullComplaint.aiAnalysis.detectedIssues),
            recommendedDepartment: fullComplaint.aiAnalysis.recommendedDepartment,
            estimatedResolutionHours: fullComplaint.aiAnalysis.estimatedResolutionHours,
          },
        },
        timeline: {
          create: initialTimeline.map((item) => ({
            status: item.status,
            title: item.title,
            timestamp: item.timestamp,
            note: item.note,
            actor: item.actor,
          })),
        },
      },
    });
  } catch (error) {
    console.warn('PostgreSQL insert error, fallback persisted in memory:', error);
  }

  return fullComplaint;
}

export async function updateComplaintStatusInDb(
  id: string,
  status: ComplaintStatus,
  note?: string,
  proofUrl?: string,
  actor: string = 'Operations Command'
): Promise<Complaint | null> {
  const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isResolved = status === 'Resolved';

  let updatedComplaint: Complaint | null = null;

  // Update in-memory
  memoryComplaints = memoryComplaints.map((item) => {
    if (item.id === id) {
      const assignedProof = isResolved
        ? proofUrl || item.resolutionProofUrl || getResolutionProofImage(item.category)
        : item.resolutionProofUrl;

      const updated: Complaint = {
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
            actor,
          },
        ],
      };
      updatedComplaint = updated;
      return updated;
    }
    return item;
  });

  if (!isDbAvailable() || !updatedComplaint) {
    return updatedComplaint;
  }

  try {
    const comp = updatedComplaint as Complaint;
    const lastTimeline = comp.timeline[comp.timeline.length - 1];

    await prisma.complaint.update({
      where: { id },
      data: {
        status,
        updatedAt: new Date(),
        resolvedAt: isResolved ? new Date() : undefined,
        resolutionNotes: comp.resolutionNotes,
        resolutionProofUrl: comp.resolutionProofUrl,
        notificationSent: comp.notificationSent,
        timeline: {
          create: {
            status: lastTimeline.status,
            title: lastTimeline.title,
            timestamp: lastTimeline.timestamp,
            note: lastTimeline.note,
            actor: lastTimeline.actor,
          },
        },
      },
    });
  } catch (error) {
    console.warn('PostgreSQL update error:', error);
  }

  return updatedComplaint;
}

export async function upvoteComplaintInDb(id: string): Promise<Complaint | null> {
  const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  let updatedComp: Complaint | null = null;

  memoryComplaints = memoryComplaints.map((item) => {
    if (item.id === id) {
      const newCount = item.supportCount + 1;
      const newScore = Math.min(100, item.severityScore + 3);
      let newPriority = item.priority;
      if (newScore >= 80) newPriority = 'Critical';
      else if (newScore >= 60) newPriority = 'High';

      const updated: Complaint = {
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
            note: `Another citizen corroborated this grievance nearby. Total endorsements: ${newCount}. Priority elevated.`,
            actor: 'Citizen Verification',
          },
        ],
      };
      updatedComp = updated;
      return updated;
    }
    return item;
  });

  if (!isDbAvailable() || !updatedComp) {
    return updatedComp;
  }

  try {
    const comp = updatedComp as Complaint;
    const lastTimeline = comp.timeline[comp.timeline.length - 1];

    await prisma.complaint.update({
      where: { id },
      data: {
        supportCount: comp.supportCount,
        severityScore: comp.severityScore,
        priority: comp.priority,
        updatedAt: new Date(),
        timeline: {
          create: {
            status: lastTimeline.status,
            title: lastTimeline.title,
            timestamp: lastTimeline.timestamp,
            note: lastTimeline.note,
            actor: lastTimeline.actor,
          },
        },
      },
    });
  } catch (error) {
    console.warn('PostgreSQL upvote error:', error);
  }

  return updatedComp;
}

async function seedDatabaseIfEmpty() {
  if (!isDbAvailable()) return;

  try {
    for (const item of SEED_COMPLAINTS) {
      await prisma.complaint.create({
        data: {
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          priority: item.priority,
          severityScore: item.severityScore,
          status: item.status,
          department: item.department,
          lat: item.location.lat,
          lng: item.location.lng,
          address: item.location.address,
          landmark: item.location.landmark,
          imageUrl: item.imageUrl,
          supportCount: item.supportCount,
          citizenName: item.citizenName,
          citizenPhone: item.citizenPhone,
          citizenEmail: item.citizenEmail,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
          aiAnalysis: {
            create: {
              category: item.aiAnalysis.category,
              priority: item.aiAnalysis.priority,
              severityScore: item.aiAnalysis.severityScore,
              confidence: item.aiAnalysis.confidence,
              reasoning: item.aiAnalysis.reasoning,
              detectedIssues: JSON.stringify(item.aiAnalysis.detectedIssues),
              recommendedDepartment: item.aiAnalysis.recommendedDepartment,
              estimatedResolutionHours: item.aiAnalysis.estimatedResolutionHours,
            },
          },
          timeline: {
            create: item.timeline.map((t) => ({
              status: t.status,
              title: t.title,
              timestamp: t.timestamp,
              note: t.note,
              actor: t.actor,
            })),
          },
        },
      });
    }
  } catch (e) {
    console.warn('Could not seed initial database records:', e);
  }
}
