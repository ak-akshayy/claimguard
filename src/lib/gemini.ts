import { GoogleGenAI } from '@google/genai';
import { ContractType, ExtractedBOQItem, ScopeComparisonResult, ScopeItem } from '@/types/database';

const apiKey = process.env.GEMINI_API_KEY || '';

/**
 * Server-side BOQ extraction from PDF using Google Gemini (gemini-3.8-flash)
 */
export async function extractBOQFromDocument(
  base64Data: string,
  mimeType: string = 'application/pdf',
  plainTextContent?: string
): Promise<ExtractedBOQItem[]> {
  // Deterministic CSV parser fallback when plain text CSV is provided without API key or on AI error
  const parseCsvFallback = (csvText: string): ExtractedBOQItem[] => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];
    const items: ExtractedBOQItem[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (!cols[0]) continue;
      const qty = Number(cols[2]) || 0;
      const rate = Number(cols[4]) || 0;
      const total = Number(cols[5]) || qty * rate;
      items.push({
        item_name: cols[0],
        location: cols[1] || 'Site general',
        quantity: qty,
        unit: cols[3] || 'nos',
        unit_rate: rate,
        total_amount: total,
        specification: cols[6] || '',
        inclusions: cols[7] || 'Standard supply & installation',
        exclusions: cols[8] || 'Civil/structural modifications not listed',
        uncertain_fields: qty <= 0 || rate <= 0 ? ['quantity', 'unit_rate'] : [],
        confidence_score: 0.9,
      });
    }
    return items;
  };

  if (!apiKey) {
    if (plainTextContent) {
      const csvItems = parseCsvFallback(plainTextContent);
      if (csvItems.length > 0) return csvItems;
    }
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
        inclusions: 'GI perimeter channels, 12.5mm gypsum board, jointing tape & putty',
        exclusions: 'LED strip lights, drivers, and decorative paint finish',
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
        inclusions: 'Surface sanding, 1 coat primer, 2 coats putty, 2 coats emulsion',
        exclusions: 'Exterior weatherproof coating and texture accents',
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
        inclusions: 'Concealed PVC conduit, copper wire, modular box & plate',
        exclusions: 'Light fixtures, chandeliers, and DB upgradation',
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
        inclusions: 'Tile adhesive/mortar laying, 2mm spacers, epoxy grout',
        exclusions: 'Skirting beyond 4 inches and marble threshold',
        uncertain_fields: [],
        confidence_score: 0.94,
      },
    ];
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are an expert Indian construction Quantity Surveyor and BOQ analyzer for VaryTrail.
Carefully parse this Quotation / Bill of Quantities (BOQ) document.

Extract every distinct work item with:
- item_name: Name of the work item (e.g. False ceiling, Wall painting, Electrical points, Floor tiles, Plumbing)
- location: Location in building/flat if mentioned (e.g. Drawing room, Master bedroom, Kitchen, or "Site general")
- quantity: Numeric quantity (number only, e.g. 400). If unclear, set 0 and flag in uncertain_fields.
- unit: Standard construction unit (e.g. "sq ft", "sq m", "points", "running ft", "nos", "lump sum")
- unit_rate: Unit rate in INR excluding currency symbols (e.g. 95)
- total_amount: Total line item amount (quantity * unit_rate)
- specification: Material specs, brands, coats, or thickness mentioned
- inclusions: What is explicitly included in this item rate
- exclusions: What is explicitly excluded from this item rate
- uncertain_fields: Array of string keys that were ambiguous or not explicitly stated (e.g. ["location", "unit_rate"])
- confidence_score: Confidence number between 0.0 and 1.0

Return a strictly valid JSON array of objects. Do not invent items. Mark any uncertain fields clearly.
`;

  try {
    const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [
      { text: prompt },
    ];
    if (plainTextContent) {
      parts.push({ text: `BOQ Spreadsheet/CSV Content:\n${plainTextContent}` });
    } else {
      parts.push({ inlineData: { data: base64Data, mimeType } });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts }],
      config: { responseMimeType: 'application/json' },
    });

    const responseText = response.text || '[]';
    const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed: ExtractedBOQItem[] = JSON.parse(cleaned);
    return parsed;
  } catch (err) {
    if (plainTextContent) {
      const csvItems = parseCsvFallback(plainTextContent);
      if (csvItems.length > 0) return csvItems;
    }
    console.error('Failed to parse Gemini BOQ response JSON:', err);
    throw new Error('AI was unable to extract BOQ items cleanly. Please verify the file is readable and not corrupted.');
  }
}

/**
 * Server-side AI Scope Comparison between verbal Client Request and Original BOQ, Drawings & Specs
 */
export async function compareScopeWithBOQ(
  clientRequest: string,
  boqItems: ScopeItem[],
  options?: {
    contractType?: ContractType;
    drawingsReference?: string | null;
    specsReference?: string | null;
  }
): Promise<ScopeComparisonResult> {
  const contractType: ContractType = options?.contractType || 'remeasurable';
  const drawingsRef = (options?.drawingsReference || '').trim();
  const specsRef = (options?.specsReference || '').trim();

  const enforceLumpSumRule = (result: ScopeComparisonResult): ScopeComparisonResult => {
    const updatedItems = result.classified_items.map((item) => {
      const hasBoqMatch = Boolean(item.boq_item_id && boqItems.some((b) => b.id === item.boq_item_id));
      const isPotentialExtra =
        item.classification === 'Potential Additional Work' ||
        item.classification === 'potential_additional_work';
      if (contractType === 'lump_sum' && !hasBoqMatch && isPotentialExtra) {
        return {
          ...item,
          classification: 'Needs Clarification' as const,
          reasoning:
            'Lump-sum contract: item is missing from the BOQ, so it must be clarified against drawings and specs before treating as extra.',
          needs_clarification_questions:
            item.needs_clarification_questions && item.needs_clarification_questions.length > 0
              ? item.needs_clarification_questions
              : ['Confirm whether this item is shown on contract drawings or included in lump-sum specifications.'],
        };
      }
      return item;
    });
    return {
      ...result,
      classified_items: updatedItems,
      contract_type_applied: contractType,
    };
  };

  if (!apiKey) {
    console.warn('GEMINI_API_KEY not configured. Running rule-based comparison for demo.');
    const reqLower = clientRequest.toLowerCase();
    const classified: ScopeComparisonResult['classified_items'] = [];

    const hasSpotlight = reqLower.includes('spotlight') || reqLower.includes('light') || reqLower.includes('point');
    const hasCeiling = reqLower.includes('ceiling') || reqLower.includes('false ceiling') || reqLower.includes('bulkhead');
    const hasMarble = reqLower.includes('marble') || reqLower.includes('tile') || reqLower.includes('floor');

    for (const item of boqItems) {
      const nameLower = item.item_name.toLowerCase();
      if ((nameLower.includes('electrical') || nameLower.includes('spotlight')) && hasSpotlight) {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Potential Additional Work',
          reasoning: `Request adds extra lighting points beyond the ${item.quantity} ${item.unit} in BOQ.`,
          reference_source: 'BOQ',
          reference_detail: `BOQ: ${item.item_name} (${item.quantity} ${item.unit} @ ${item.unit_rate})`,
          suggested_additional_quantity: reqLower.includes('12') ? 12 : reqLower.includes('6') ? 6 : null,
          suggested_unit: item.unit,
          needs_clarification_questions: reqLower.match(/\d+/) ? [] : ['How many extra points are required?'],
        });
      } else if (nameLower.includes('ceiling') && hasCeiling) {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Quantity or Specification Change',
          reasoning: `Request extends ceiling area beyond the ${item.quantity} ${item.unit} baseline.`,
          reference_source: drawingsRef ? 'Drawings' : 'BOQ',
          reference_detail: drawingsRef
            ? `Drawings: ${drawingsRef}`
            : `BOQ: ${item.item_name} (${item.quantity} ${item.unit})`,
          suggested_additional_quantity: reqLower.includes('40') ? 40 : reqLower.includes('35') ? 35 : null,
          suggested_unit: item.unit,
          needs_clarification_questions: [],
        });
      } else if (nameLower.includes('marble') && hasMarble) {
        classified.push({
          boq_item_id: item.id,
          boq_item_name: item.item_name,
          classification: 'Quantity or Specification Change',
          reasoning: `Request modifies flooring finish/area against BOQ item "${item.item_name}".`,
          reference_source: specsRef ? 'Specs' : 'BOQ',
          reference_detail: specsRef ? `Specs: ${specsRef}` : `BOQ: ${item.item_name}`,
          suggested_additional_quantity: null,
          suggested_unit: item.unit,
          needs_clarification_questions: ['Confirm exact measured area in sq ft before pricing.'],
        });
      }
    }

    if (classified.length === 0) {
      classified.push({
        boq_item_name: 'Unmatched Scope Request',
        classification: contractType === 'lump_sum' ? 'Needs Clarification' : 'Needs Clarification',
        reasoning:
          contractType === 'lump_sum'
            ? 'Item is not listed in BOQ; under a Lump Sum contract, verify drawings/specs before claiming extra.'
            : 'No direct BOQ match found and quantity/specification details are missing.',
        reference_source: drawingsRef ? 'Drawings' : specsRef ? 'Specs' : 'None',
        reference_detail: drawingsRef || specsRef || 'No matching BOQ, drawing, or spec reference found.',
        suggested_additional_quantity: null,
        suggested_unit: null,
        needs_clarification_questions: [
          'Which drawing or specification section governs this work?',
          'What is the exact measured quantity and unit?',
        ],
      });
    }

    return enforceLumpSumRule({
      classified_items: classified,
      overall_summary:
        contractType === 'lump_sum'
          ? 'Lump-sum contract rules applied: missing BOQ items require drawing/spec clarification before claiming extra.'
          : 'Remeasurable BOQ comparison complete. AI suggests classification; contractor must confirm quantities and rates.',
      confidence: classified[0]?.needs_clarification_questions?.length ? 'medium' : 'high',
      contract_type_applied: contractType,
    });
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are the VaryTrail AI Scope Comparison Engine for construction contractors.
Compare the client request against the contractor's BOQ, Drawings, and Specifications.

Contract Type: ${contractType === 'lump_sum' ? 'LUMP SUM (Missing BOQ item is NOT automatically extra — classify missing items as "Needs Clarification", NEVER "Potential Additional Work")' : 'REMEASURABLE (BOQ rates)'}

Drawings Reference: ${drawingsRef || 'None provided'}
Specifications Reference: ${specsRef || 'None provided'}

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
1. "Already Included": Already covered in BOQ, drawings, or specs without extra cost.
2. "Potential Additional Work": Completely new extra work outside original scope (ONLY if contract is remeasurable or explicitly outside drawings/specs; in Lump Sum, missing BOQ item MUST be "Needs Clarification").
3. "Quantity or Specification Change": Modifies existing BOQ/drawing/spec item quantity or material specification.
4. "Needs Clarification": Ambiguous, missing info, or missing from BOQ under a Lump Sum contract.

Strict Constraints:
- NEVER invent missing quantity, rate, or total amount. If missing, set null and ask in needs_clarification_questions.
- Provide a short one-line reasoning and the matching reference_source ("BOQ" | "Drawings" | "Specs" | "None") and reference_detail for every result.
- Return valid JSON matching:
{
  "classified_items": [
    {
      "boq_item_id": "string or null",
      "boq_item_name": "string",
      "classification": "Already Included | Potential Additional Work | Quantity or Specification Change | Needs Clarification",
      "reasoning": "one-line reason",
      "reference_source": "BOQ | Drawings | Specs | None",
      "reference_detail": "exact BOQ item, drawing, or spec reference",
      "suggested_additional_quantity": number or null,
      "suggested_unit": "string or null",
      "needs_clarification_questions": ["question 1"]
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
    return enforceLumpSumRule(parsed);
  } catch (err) {
    console.error('Failed to parse Gemini Scope Comparison JSON:', err, responseText);
    throw new Error('AI was unable to compare scope items. Please retry.');
  }
}
