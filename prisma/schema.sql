-- CivicLens AI PostgreSQL Database Schema
-- Ready for Neon or Supabase SQL Editor

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT UNIQUE NOT NULL,
    "phone" TEXT,
    "role" TEXT NOT NULL DEFAULT 'citizen',
    "avatarUrl" TEXT,
    "department" TEXT,
    "badgeId" TEXT,
    "ward" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Complaints Table
CREATE TABLE IF NOT EXISTS "Complaint" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'Medium',
    "severityScore" INTEGER NOT NULL DEFAULT 50,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "department" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "address" TEXT NOT NULL,
    "landmark" TEXT,
    "imageUrl" TEXT NOT NULL,
    "supportCount" INTEGER NOT NULL DEFAULT 1,
    "citizenName" TEXT,
    "citizenPhone" TEXT,
    "citizenEmail" TEXT,
    "resolutionNotes" TEXT,
    "resolutionProofUrl" TEXT,
    "notificationSent" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create AI Analysis Table
CREATE TABLE IF NOT EXISTS "AiAnalysis" (
    "id" TEXT PRIMARY KEY,
    "complaintId" TEXT UNIQUE NOT NULL REFERENCES "Complaint"("id") ON DELETE CASCADE,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "severityScore" INTEGER NOT NULL,
    "confidence" INTEGER NOT NULL,
    "reasoning" TEXT NOT NULL,
    "detectedIssues" TEXT NOT NULL,
    "recommendedDepartment" TEXT NOT NULL,
    "estimatedResolutionHours" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create Timeline Table
CREATE TABLE IF NOT EXISTS "TimelineItem" (
    "id" TEXT PRIMARY KEY,
    "complaintId" TEXT NOT NULL REFERENCES "Complaint"("id") ON DELETE CASCADE,
    "status" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "timestamp" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indices for Geospatial and Status queries
CREATE INDEX IF NOT EXISTS "idx_complaint_status" ON "Complaint"("status");
CREATE INDEX IF NOT EXISTS "idx_complaint_priority" ON "Complaint"("priority");
CREATE INDEX IF NOT EXISTS "idx_complaint_category" ON "Complaint"("category");
CREATE INDEX IF NOT EXISTS "idx_complaint_coords" ON "Complaint"("lat", "lng");
