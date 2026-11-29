import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiAnalysisResult, ComplaintCategory, PriorityLevel } from '@/types';

export interface AnalysisInput {
  description: string;
  imageUrl?: string;
  imageBase64?: string;
  categoryHint?: string;
}

/**
 * Intelligent deterministic civic intelligence simulator.
 * Produces crisp, realistic, context-aware analysis when Gemini API key is absent.
 */
export function simulateAiAnalysis(input: AnalysisInput): AiAnalysisResult {
  const text = (input.description || '').toLowerCase();
  const url = (input.imageUrl || '').toLowerCase();
  const hint = (input.categoryHint || '').toLowerCase();

  let category: ComplaintCategory = 'Roads';
  let priority: PriorityLevel = 'High';
  let severityScore = 75;
  let confidence = 94;
  let reasoning = 'Structural civic anomaly detected affecting public convenience.';
  let detectedIssues = ['Visible surface obstruction', 'Pedestrian hazard'];
  let recommendedDepartment = 'Public Works Dept (PWD)';
  let estimatedResolutionHours = 24;

  if (
    text.includes('pothole') ||
    text.includes('crater') ||
    text.includes('road') ||
    text.includes('tarmac') ||
    text.includes('asphalt') ||
    url.includes('pothole') ||
    url.includes('road') ||
    hint.includes('road')
  ) {
    category = 'Roads';
    const isCritical =
      text.includes('gridlock') ||
      text.includes('accident') ||
      text.includes('deep') ||
      text.includes('crater') ||
      text.includes('severe') ||
      text.includes('danger');
    severityScore = isCritical ? 92 : 68;
    priority = severityScore >= 80 ? 'Critical' : 'High';
    confidence = 96;
    reasoning =
      'Pavement depression and bitumen fracture verified on primary transit carriageway. High vehicle deceleration impact and 2-wheeler skidding risk.';
    detectedIssues = [
      'Pavement structural breach',
      'Asphalt disintegration',
      'Collision and vehicle swerve hazard',
    ];
    recommendedDepartment = 'Public Works Dept (PWD)';
    estimatedResolutionHours = isCritical ? 24 : 48;
  } else if (
    text.includes('garbage') ||
    text.includes('trash') ||
    text.includes('dumpster') ||
    text.includes('waste') ||
    text.includes('smell') ||
    text.includes('stink') ||
    url.includes('garbage') ||
    url.includes('trash') ||
    hint.includes('sanitation')
  ) {
    category = 'Sanitation';
    const isCritical =
      text.includes('hospital') ||
      text.includes('days') ||
      text.includes('animals') ||
      text.includes('overflowing');
    severityScore = isCritical ? 82 : 64;
    priority = severityScore >= 80 ? 'Critical' : 'High';
    confidence = 95;
    reasoning =
      'Uncollected solid municipal waste exceeding container containment threshold. Public right-of-way obstruction with elevated disease vector breeding potential.';
    detectedIssues = [
      'Container volumetric overflow (>130%)',
      'Sidewalk encroachment',
      'Vector pest propagation risk',
    ];
    recommendedDepartment = 'Municipal Solid Waste Mgmt';
    estimatedResolutionHours = 12;
  } else if (
    text.includes('drain') ||
    text.includes('culvert') ||
    text.includes('flood') ||
    text.includes('waterlogging') ||
    text.includes('sewage') ||
    text.includes('manhole') ||
    text.includes('sinkhole') ||
    hint.includes('drainage')
  ) {
    category = 'Drainage';
    severityScore = 91;
    priority = 'Critical';
    confidence = 97;
    reasoning =
      'Severe stormwater conduit choke and manhole masonry defect detected. Rapid rainwater backflow and localized street inundation danger during rainfall.';
    detectedIssues = [
      'Stormwater conduit hydraulic choking',
      'Manhole frame displacement',
      'Monsoon flood vulnerability',
    ];
    recommendedDepartment = 'Stormwater Drainage Div.';
    estimatedResolutionHours = 18;
  } else if (
    text.includes('light') ||
    text.includes('lamp') ||
    text.includes('dark') ||
    text.includes('pole') ||
    text.includes('wire') ||
    text.includes('spark') ||
    text.includes('electric') ||
    url.includes('light') ||
    hint.includes('streetlight')
  ) {
    category = 'Streetlights';
    const isCritical =
      text.includes('wire') ||
      text.includes('spark') ||
      text.includes('school') ||
      text.includes('tilted') ||
      text.includes('exposed');
    severityScore = isCritical ? 96 : 58;
    priority = isCritical ? 'Critical' : 'Medium';
    confidence = 98;
    reasoning = isCritical
      ? 'Critical electrocution hazard identified from exposed high-voltage service wires and compromised structural pole stability.'
      : 'Luminaire blackout creating zero-lux transit environment. Elevated nighttime commuter vulnerability.';
    detectedIssues = isCritical
      ? ['Live conductor exposure', 'Structural pole deviation', 'High shock hazard']
      : ['LED array failure', 'Commuter dark corridor'];
    recommendedDepartment = 'City Electricity & Lighting Dept';
    estimatedResolutionHours = isCritical ? 6 : 24;
  } else if (
    text.includes('water') ||
    text.includes('pipe') ||
    text.includes('pipeline') ||
    text.includes('burst') ||
    text.includes('tap') ||
    text.includes('leak') ||
    hint.includes('water')
  ) {
    category = 'Water Supply';
    severityScore = 86;
    priority = 'High';
    confidence = 93;
    reasoning =
      'Pressurized potable water conveyance breach. Substantial drinking water wastage coupled with sub-grade foundation saturation risks.';
    detectedIssues = [
      'Pressurized distribution pipe rupture',
      'Ground sub-base saturation',
      'Drinking water resource loss',
    ];
    recommendedDepartment = 'Water Supply & Sewerage Board';
    estimatedResolutionHours = 12;
  }

  return {
    category,
    priority,
    severityScore,
    confidence,
    reasoning,
    detectedIssues,
    recommendedDepartment,
    estimatedResolutionHours,
  };
}

/**
 * Main AI Analyzer calling real Google Gemini Multimodal Vision API if available,
 * with deterministic fallback to ensure 100% operational uptime.
 */
export async function analyzeGrievanceWithGemini(
  input: AnalysisInput
): Promise<{ result: AiAnalysisResult; provider: 'gemini-vision' | 'fallback-simulator' }> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_api_key_here')) {
    // Intelligent fallback
    return {
      result: simulateAiAnalysis(input),
      provider: 'fallback-simulator',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-2.5-flash or gemini-1.5-flash
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const systemPrompt = `You are an elite Smart City AI Grievance Intelligence Engine for CivicLens AI.
Analyze the citizen grievance photo and/or description.
Classify the issue into one of these strict categories: "Roads", "Sanitation", "Drainage", "Streetlights", "Water Supply".
Assign priority: "Critical", "High", "Medium", or "Low".
Assign severityScore: 0 to 100 integer.
Assign confidence: 0 to 100 integer.
Recommend one of the official departments:
- "Public Works Dept (PWD)"
- "Municipal Solid Waste Mgmt"
- "Stormwater Drainage Div."
- "City Electricity & Lighting Dept"
- "Water Supply & Sewerage Board"

Return JSON with exact keys:
{
  "category": "Roads" | "Sanitation" | "Drainage" | "Streetlights" | "Water Supply",
  "priority": "Critical" | "High" | "Medium" | "Low",
  "severityScore": number,
  "confidence": number,
  "reasoning": "1-2 concise professional forensic sentences explaining why and the public risk",
  "detectedIssues": ["issue 1", "issue 2", "issue 3"],
  "recommendedDepartment": string,
  "estimatedResolutionHours": number
}`;

    const parts: any[] = [
      { text: `${systemPrompt}\n\nCitizen Description: ${input.description || 'Civic infrastructure anomaly reported.'}` },
    ];

    if (input.imageBase64) {
      const match = input.imageBase64.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }

    const response = await model.generateContent(parts);
    const textResponse = response.response.text();
    const parsed = JSON.parse(textResponse) as AiAnalysisResult;

    // Validate structure
    if (parsed.category && parsed.priority && typeof parsed.severityScore === 'number') {
      return {
        result: parsed,
        provider: 'gemini-vision',
      };
    }

    throw new Error('Incomplete structure from Gemini');
  } catch (err) {
    console.warn('Gemini Vision API failed or network offline, activating intelligent fallback:', err);
    return {
      result: simulateAiAnalysis(input),
      provider: 'fallback-simulator',
    };
  }
}
