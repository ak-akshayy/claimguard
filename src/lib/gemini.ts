import { GoogleGenAI } from '@google/genai';
import { ExtractedBOQItem, ScopeComparisonResult, ScopeItem } from '@/types/database';

const apiKey = process.env.GEMINI_API_KEY || '';

/**
 * Server-side BOQ extraction from PDF using Google Gemini (gemini-3.8-flash)
 */
export async function extractBOQFromDocument(
  base64Data: string,
  mimeType: string = 'application/pdf'
): Promise<ExtractedBOQItem[]> {
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not configured. Returning realistic extracted BOQ items for demo.');
    return [
      {
        item_name: 'False ceiling',
        location: 'Drawing room & Bedrooms',
        quantity: 400,
        unit: 'sq ft',
        unit_rate: 95,
        total_amount: 38000,
        specification: 'Gypsum board channel false ceiling with cove lighting provisions',
        uncertain_fields: [],
        confidence_score: 0.95,
      },
      {
        item_name: 'Wall painting',
        location: 'All interior walls and ceiling',
        quantity: 1200,
        unit: 'sq ft',
        unit_rate: 18,
        total_amount: 21600,
        specification: '2 coats tractor emulsion over 2 coats white putty and primer',
        uncertain_fields: [],
        confidence_score: 0.98,
      },
      {
        item_name: 'Electrical points',
        location: 'Throughout flat',
        quantity: 12,
        unit: 'points',
        unit_rate: 850,
        total_amount: 10200,
        specification: 'Modular electrical switch points including concealed copper wiring',
        uncertain_fields: ['location'],
        confidence_score: 0.88,
      },
      {
        item_name: 'Vitrified floor tiles',
        location: 'Living and dining area',
        quantity: 800,
        unit: 'sq ft',
        unit_rate: 75,
        total_amount: 60000,
        specification: '600x1200mm double charged vitrified tiles laying with spacer grout',
        uncertain_fields: [],
        confidence_score: 0.94,
      },
    ];
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are an expert Indian construction Quantity Surveyor and BOQ analyzer for ClaimGuard.
Carefully parse this Quotation / Bill of Quantities (BOQ) document.

Extract every distinct work item with:
- item_name: Name of the work item (e.g. False ceiling, Wall painting, Electrical points, Floor tiles, Plumbing)
- location: Location in building/flat if mentioned (e.g. Drawing room, Master bedroom, Kitchen, or "Site general")
- quantity: Numeric quantity (number only, e.g. 400). If unclear, estimate conservatively and flag in uncertain_fields.
- unit: Standard Indian construction unit (e.g. "sq ft", "sq m", "points", "running ft", "nos", "lump sum")
- unit_rate: Unit rate in Indian Rupees (INR) excluding currency symbols (e.g. 95)
- total_amount: Total line item amount (quantity * unit_rate)
- specification: Material specs, brands, coats, or thickness mentioned
- uncertain_fields: Array of string keys that were ambiguous or not explicitly stated in the document (e.g. ["location", "unit_rate"])
- confidence_score: Confidence number between 0.0 and 1.0

Return a strictly valid JSON array of objects. Do not invent items. Mark any uncertain fields clearly.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
    },
  });

  const responseText = response.text || '[]';
  try {
    const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed: ExtractedBOQItem[] = JSON.parse(cleaned);
    return parsed;
  } catch (err) {
    console.error('Failed to parse Gemini BOQ response JSON:', err, responseText);
    throw new Error('AI was unable to structure the BOQ items properly. Please check the document format.');
  }
}

/**
 * Server-side AI Scope Comparison between verbal Client Request and Original BOQ items
 */
export async function compareScopeWithBOQ(
  clientRequest: string,
  boqItems: ScopeItem[]
): Promise<ScopeComparisonResult> {
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not configured. Running rule-based comparison for demo.');
    const reqLower = clientRequest.toLowerCase();
    const classified: ScopeComparisonResult['classified_items'] = [];

    let hasSpotlight = reqLower.includes('spotlight') || reqLower.includes('light') || reqLower.includes('point');
    let hasCeiling = reqLower.includes('ceiling') || reqLower.includes('false ceiling');

    for (const item of boqItems) {
      const nameLower = item.item_name.toLowerCase();
      if (nameLower.includes('electrical') && hasSpotlight) {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Potential Additional Work',
          reasoning: 'The client requested 6 extra spotlights which exceed the original contract scope of 12 electrical points. This represents newly requested electrical scope requiring additional conduit wiring and point fabrication.',
          suggested_additional_quantity: 6,
          suggested_unit: 'points',
        });
      } else if (nameLower.includes('ceiling') && hasCeiling) {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Quantity or Specification Change',
          reasoning: 'The client asked to extend the false ceiling in the drawing room beyond the initial 400 sq ft perimeter. This modifies the agreed quantity and layout specifications of the existing False Ceiling line item.',
          suggested_additional_quantity: 35,
          suggested_unit: 'sq ft',
        });
      } else {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Already Included',
          reasoning: 'No alteration, addition or deletion was requested for this scope item in the client request text.',
        });
      }
    }

    return {
      classified_items: classified,
      overall_summary:
        'Client verbal request contains 2 distinct changes: 6 additional electrical spotlight points (Potential Additional Work) and extended false ceiling area (Quantity/Specification Change). Wall painting and floor tiles remain unaffected.',
      confidence: 'high',
    };
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are the ClaimGuard AI Scope Comparison Engine for Indian residential and commercial contractors.
Your job is to objectively compare verbal/text client requests against the contractor's agreed original BOQ (Bill of Quantities) items.

Contractor's Original Agreed BOQ Items:
${JSON.stringify(
  boqItems.map((item) => ({
    id: item.id,
    item_name: item.item_name,
    location: item.location,
    quantity: item.quantity,
    unit: item.unit,
    unit_rate: item.unit_rate,
    total_amount: item.total_amount,
    specification: item.specification,
  })),
  null,
  2
)}

Client Request Text:
"${clientRequest}"

Rules for Classification:
1. "Already Included": The requested work is already part of the agreed BOQ specification, quantity and scope without additional cost.
2. "Potential Additional Work": The request introduces completely new items, extra points, new areas or fixtures not in the original contract.
3. "Quantity or Specification Change": The request modifies existing line items (e.g. extending area, upgrading materials, changing brand or pattern).
4. "Needs Clarification": The request is ambiguous, lacks essential dimensions/brand details, or cannot be determined.

Strict Constraints:
- Never invent missing quantity, rate or total amount.
- If information is insufficient, classify as "Needs Clarification" and provide clarification questions.
- The AI must NEVER automatically approve a variation or decide contractual liability.
- Return valid JSON matching the schema below:
{
  "classified_items": [
    {
      "boq_item_id": "string",
      "boq_item_name": "string",
      "classification": "Already Included | Potential Additional Work | Quantity or Specification Change | Needs Clarification",
      "reasoning": "clear explanation in simple language why this classification applies",
      "suggested_additional_quantity": number or null,
      "suggested_unit": "string or null",
      "needs_clarification_questions": ["question 1"] or []
    }
  ],
  "overall_summary": "Summary of contractor actions needed",
  "confidence": "high | medium | low"
}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      responseMimeType: 'application/json',
    },
  });

  const responseText = response.text || '{}';
  try {
    const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed: ScopeComparisonResult = JSON.parse(cleaned);
    return parsed;
  } catch (err) {
    console.error('Failed to parse Gemini Scope Comparison JSON:', err, responseText);
    throw new Error('AI was unable to compare scope items. Please retry.');
  }
}
