import { NextRequest, NextResponse } from 'next/server';
import { analyzeGrievanceWithGemini } from '@/lib/aiAnalyzer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { description, imageUrl, imageBase64, categoryHint } = body;

    const analysis = await analyzeGrievanceWithGemini({
      description,
      imageUrl,
      imageBase64,
      categoryHint,
    });

    return NextResponse.json({
      success: true,
      data: analysis.result,
      provider: analysis.provider,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in /api/analyze route:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to analyze grievance',
      },
      { status: 500 }
    );
  }
}
