import { NextRequest, NextResponse } from 'next/server';
import { getAllComplaints, insertComplaint } from '@/lib/db';

export async function GET() {
  try {
    const complaints = await getAllComplaints();
    return NextResponse.json({
      success: true,
      count: complaints.length,
      data: complaints,
      source: process.env.DATABASE_URL ? 'postgresql' : 'cached-seed',
    });
  } catch (error: any) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to fetch complaints' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, category, priority, severityScore, status, department, location, imageUrl, citizenName, citizenPhone, citizenEmail, aiAnalysis } = body;

    if (!title || !description || !location) {
      return NextResponse.json(
        { success: false, error: 'Missing required complaint fields (title, description, location)' },
        { status: 400 }
      );
    }

    const created = await insertComplaint({
      title,
      description,
      category,
      priority,
      severityScore,
      status: status || 'Pending',
      department,
      location,
      imageUrl,
      citizenName,
      citizenPhone,
      citizenEmail,
      aiAnalysis,
    });

    return NextResponse.json({
      success: true,
      data: created,
      source: process.env.DATABASE_URL ? 'postgresql' : 'cached-seed',
    });
  } catch (error: any) {
    console.error('Error saving complaint to database:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to save complaint' },
      { status: 500 }
    );
  }
}
