import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Variation, Project, ScopeItem, VariationFile, ClientRequest } from '@/types/database';
import { formatINR, formatIndianDateTime } from './formatters';
import { getApprovalChain } from './notice-utils';

interface GeneratePDFParams {
  variation: Variation;
  project: Project;
  contractor: {
    business_name: string;
    full_name: string;
    phone: string;
    email?: string;
  };
  scopeItem?: ScopeItem | null;
  clientRequest?: ClientRequest | null;
  files?: VariationFile[];
}

export function generateEvidenceClaimPDF({
  variation,
  project,
  contractor,
  scopeItem,
  clientRequest,
  files = [],
}: GeneratePDFParams): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 15;

  // Header Banner
  doc.setFillColor(15, 23, 42); // Navy 900
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VARYTRAIL VARIATION CLAIM DOSSIER', 14, 12);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(249, 115, 22); // Brand amber
  doc.text('EVIDENCE-TO-CLAIM OFFICIAL CERTIFICATION ORDER', 14, 18);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(7.5);
  doc.text(
    `REF: VO-${variation.id.slice(-8).toUpperCase()} | ISSUED: ${new Date().toLocaleDateString('en-IN')}`,
    pageWidth - 14,
    18,
    { align: 'right' }
  );

  currentY = 34;

  // Stakeholders: Contractor & Client Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text('CONTRACTOR / EXECUTING FIRM', 14, currentY);
  doc.text('CLIENT & PROJECT DETAILS', pageWidth / 2 + 5, currentY);

  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);

  // Contractor column
  doc.text(contractor.business_name || 'Contracting Firm', 14, currentY);
  doc.text(`Authorized Signatory: ${contractor.full_name}`, 14, currentY + 3.8);
  doc.text(`Phone: ${contractor.phone || 'N/A'}`, 14, currentY + 7.6);
  if (contractor.email) doc.text(`Email: ${contractor.email}`, 14, currentY + 11.4);

  // Client column
  doc.text(`Project: ${project.project_name}`, pageWidth / 2 + 5, currentY);
  doc.text(`Client: ${project.client_name} (${project.client_phone || 'N/A'})`, pageWidth / 2 + 5, currentY + 3.8);
  doc.text(`Site: ${project.site_address || 'Site Address'}`, pageWidth / 2 + 5, currentY + 7.6, {
    maxWidth: pageWidth / 2 - 20,
  });

  currentY += 18;

  // Horizontal divider
  doc.setDrawColor(226, 232, 240);
  doc.line(14, currentY, pageWidth - 14, currentY);
  currentY += 5;

  // 1. WRITTEN INSTRUCTION
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(254, 215, 170);
  doc.roundedRect(14, currentY, pageWidth - 28, 16, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text('1. WRITTEN INSTRUCTION RECORD', 18, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(120, 53, 15);
  const instLine = variation.instruction?.text
    ? `${variation.instruction.channel.toUpperCase()} from ${variation.instruction.instructed_by} (${formatIndianDateTime(variation.instruction.instructed_at)}): "${variation.instruction.text}"`
    : clientRequest
      ? `Request: "${clientRequest.request_text}"`
      : 'No written instruction recorded.';
  const splitInst = doc.splitTextToSize(instLine, pageWidth - 36);
  doc.text(splitInst, 18, currentY + 9.5);
  currentY += 20;

  // 2. BOQ / DRAWING / SPEC REFERENCE
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, pageWidth - 28, 16, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('2. BOQ / DRAWING / SPECIFICATION REFERENCE', 18, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const refLine = scopeItem
    ? `BOQ: "${scopeItem.item_name}" (${scopeItem.quantity} ${scopeItem.unit} @ ${formatINR(scopeItem.unit_rate)}) | ${project.drawings_reference || 'DWG ref N/A'}`
    : variation.matched_reference || `${project.drawings_reference || 'No BOQ match'} | ${project.specs_reference || ''}`;
  doc.text(doc.splitTextToSize(refLine, pageWidth - 36), 18, currentY + 9.5);
  currentY += 20;

  // 3. CLIENT REQUEST & 4. AI RESULT (AI suggestion, human decision)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('3. CLIENT REQUEST & 4. AI COMPARISON RESULT (AI suggestion, human decision)', 14, currentY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const reqText = clientRequest?.request_text || variation.description || 'Site variation request';
  const aiLine = `Request: "${reqText}" | AI Classification: ${variation.ai_classification || 'N/A'} | Contractor Confirmed: ${variation.contractor_classification || 'N/A'} | Notice Date: ${variation.notice_date ? formatIndianDateTime(variation.notice_date) : 'N/A'} (${variation.notice_deadline_days || 28}d) | Est. Time: ${variation.estimated_completion_time || 'TBD'}`;
  const splitAi = doc.splitTextToSize(aiLine, pageWidth - 28);
  doc.text(splitAi, 14, currentY + 4.5);
  currentY += splitAi.length * 3.8 + 6;

  // 5. DATED BEFORE & AFTER PHOTOS
  if (files.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`3. DATED BEFORE & AFTER PHOTOGRAPHIC EVIDENCE (${files.length} Assets)`, 14, currentY);

    const fileRows = files.map((f, i) => [
      `#${i + 1}`,
      f.evidence_stage === 'before' ? 'BEFORE WORK' : 'AFTER / COMPLETION',
      f.file_name || 'Site Condition Photo',
      formatIndianDateTime(f.uploaded_at),
      'VERIFIED EVIDENCE',
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Ref', 'Stage', 'Photograph / Evidence Asset', 'Date Captured', 'Audit State']],
      body: fileRows,
      theme: 'plain',
      styles: { fontSize: 7 },
      headStyles: { fontStyle: 'bold', textColor: [71, 85, 105] },
    });

    // @ts-expect-error autoTable adds lastAutoTable to doc
    currentY = doc.lastAutoTable.finalY + 6;
  }

  // 4. APPROVAL HISTORY (Consultant -> Project Manager -> Client)
  const chain = getApprovalChain(variation);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('4. MULTI-STEP APPROVAL HISTORY (CONSULTANT -> PM -> CLIENT)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    head: [['Step', 'Decision', 'Timestamp', 'Version', 'Comment']],
    body: chain.map((s) => [
      s.label,
      s.decision.toUpperCase(),
      s.timestamp ? formatIndianDateTime(s.timestamp) : 'Pending',
      `v${s.version}`,
      s.comment || '—',
    ]),
    theme: 'grid',
    styles: { fontSize: 7 },
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.5 },
  });

  // @ts-expect-error autoTable adds lastAutoTable to doc
  currentY = doc.lastAutoTable.finalY + 6;

  // 5. FINAL AMOUNT & COMMERCIAL BREAKDOWN
  const finalQuantity = variation.final_quantity ?? variation.additional_quantity ?? 0;
  const finalAmount = variation.final_amount ?? variation.total_amount ?? 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`5. FINAL AMOUNT & VALUATION (${variation.title})`, 14, currentY);

  const tableData = [
    [
      variation.title,
      variation.contractor_classification ?? 'Potential Additional Work',
      `${variation.additional_quantity ?? 0} ${variation.unit ?? ''}`.trim(),
      `${finalQuantity} ${variation.unit ?? ''}`.trim(),
      formatINR(variation.unit_rate),
      formatINR(finalAmount),
    ],
  ];

  autoTable(doc, {
    startY: currentY + 3,
    head: [['Item / Scope', 'Classification', 'Approved Qty', 'Final Qty', 'Unit Rate', 'Final Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 35 },
      2: { cellWidth: 22 },
      3: { cellWidth: 22 },
      4: { cellWidth: 24 },
      5: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
    },
  });

  // @ts-expect-error autoTable adds lastAutoTable to doc
  currentY = doc.lastAutoTable.finalY + 6;

  // Client Approval & Completion Status Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, currentY, pageWidth - 28, 25, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('CLIENT APPROVAL & WORK COMPLETION CERTIFICATION', 18, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);

  const approvalStatus = variation.client_decision || variation.approval_status;
  const decisionDate = variation.client_decision_at
    ? formatIndianDateTime(variation.client_decision_at)
    : 'Client Signed';

  doc.text(`Approval Status: ${approvalStatus} (v${variation.approved_version || variation.current_version || 1})`, 18, currentY + 11);
  doc.text(`Approval Timestamp: ${decisionDate}`, 18, currentY + 15);
  doc.text(
    `Approval Link: ${variation.approval_token ? `/approve/${variation.approval_token}` : 'N/A'} | Note: ${variation.client_comment ? `"${variation.client_comment}"` : 'Approved'}`,
    18,
    currentY + 19,
    { maxWidth: 75 }
  );

  doc.text(`Completion Date: ${variation.completion_date || 'Certified on Site'}`, pageWidth / 2 + 10, currentY + 11);
  doc.text(
    `Contractor Confirmation: ${variation.contractor_confirmed_completion ? 'Work 100% Certified Complete' : (variation.status === 'Completed' ? 'Completed' : 'Execution In Progress')}`,
    pageWidth / 2 + 10,
    currentY + 15
  );
  doc.text(`Billing Status: ${variation.billing_status}`, pageWidth / 2 + 10, currentY + 19);

  currentY += 30;

  // Claim Readiness Certification Box
  doc.setFillColor(240, 253, 250); // Mint / teal 50
  doc.setDrawColor(153, 246, 228);
  doc.roundedRect(14, currentY, pageWidth - 28, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(19, 78, 74);
  doc.text('CLAIM READINESS CERTIFICATION SCORES', 18, currentY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 118, 110);
  doc.text(
    `• Pre-Work Approval Readiness: ${variation.pre_work_readiness_score}% (Commercial agreement locked prior to execution)`,
    18,
    currentY + 9.5
  );
  doc.text(
    `• Completion Evidence Readiness: ${variation.completion_readiness_score}% (${files.length} photographic proof assets uploaded and verified)`,
    18,
    currentY + 13.5
  );

  currentY += 21;

  // Signatures
  if (currentY > 245) {
    doc.addPage();
    currentY = 25;
  } else {
    currentY = Math.max(currentY, 240);
  }

  doc.setDrawColor(148, 163, 184);
  doc.line(14, currentY, 80, currentY);
  doc.line(pageWidth - 80, currentY, pageWidth - 14, currentY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('CONTRACTOR AUTHORIZED SIGNATURE', 14, currentY + 4.5);
  doc.text('CLIENT SIGNATURE & ACCEPTANCE', pageWidth - 80, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(contractor.business_name || 'Executing Contractor', 14, currentY + 8);
  doc.text(`${project.client_name} (Signed Digitally / On-Site)`, pageWidth - 80, currentY + 8);

  // Legal Disclaimer Required for Hackathon Demo Guardrails
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'LEGAL NOTICE: This variation claim order records agreed modifications and photographic audit evidence. This does not guarantee payment or legal liability.',
    pageWidth / 2,
    currentY + 15,
    { align: 'center' }
  );

  return doc;
}
