import { NextRequest, NextResponse } from 'next/server';
import { updateComplaintStatusInDb, upvoteComplaintInDb } from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, status, note, proofUrl, actor } = body;

    if (action === 'upvote') {
      const updated = await upvoteComplaintInDb(id);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated });
    }

    if (action === 'status' && status) {
      const updated = await updateComplaintStatusInDb(id, status, note, proofUrl, actor);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid update action or parameters' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Error updating complaint:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update complaint' },
      { status: 500 }
    );
  }
}
