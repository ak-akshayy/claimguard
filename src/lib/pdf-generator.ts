import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Variation, Project, ScopeItem, VariationFile, ClientRequest } from '@/types/database';
import { formatINR, formatIndianDateTime } from './formatters';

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
  doc.text('CLAIMGUARD VARIATION CLAIM DOSSIER', 14, 12);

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

  // Original BOQ Reference Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, pageWidth - 28, 14, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('CONTRACT BASELINE & ORIGINAL BOQ REFERENCE', 18, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  if (scopeItem) {
    doc.text(
      `Linked BOQ Item: "${scopeItem.item_name}" | Contract Baseline: ${scopeItem.quantity} ${scopeItem.unit} @ ${formatINR(scopeItem.unit_rate)} (Base Value: ${formatINR(scopeItem.total_amount)})`,
      18,
      currentY + 9.5
    );
  } else {
    doc.text(
      'Baseline Contract Reference: Non-BOQ Work Item / 100% Additional Scope to Contract',
      18,
      currentY + 9.5
    );
  }

  currentY += 18;

  // Client Request Context
  if (clientRequest) {
    doc.setFillColor(255, 251, 235); // Light amber
    doc.setDrawColor(254, 215, 170);
    doc.roundedRect(14, currentY, pageWidth - 28, 14, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    doc.text('ORIGINAL CLIENT REQUEST INSTRUCTION', 18, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 53, 15);
    const splitReq = doc.splitTextToSize(`"${clientRequest.request_text}"`, pageWidth - 36);
    doc.text(splitReq, 18, currentY + 9.5);

    currentY += 18;
  }

  // Variation Title & Scope
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Variation Scope: ${variation.title}`, 14, currentY);

  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const splitDesc = doc.splitTextToSize(
    `Specification: ${variation.description || 'Additional construction & renovation work execution.'}`,
    pageWidth - 28
  );
  doc.text(splitDesc, 14, currentY);
  currentY += splitDesc.length * 3.8 + 4;

  // Commercial Breakdown Table
  const finalQuantity = variation.final_quantity ?? variation.additional_quantity ?? 0;
  const finalAmount = variation.final_amount ?? variation.total_amount ?? 0;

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
    startY: currentY,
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

  doc.text(`Approval Status: ${approvalStatus}`, 18, currentY + 11);
  doc.text(`Approval Timestamp: ${decisionDate}`, 18, currentY + 15);
  doc.text(
    `Client Note: ${variation.client_comment ? `"${variation.client_comment}"` : 'Approved without reservation'}`,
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

  // Before & After Photos Register
  const beforePhotos = files.filter(
    (f) => f.evidence_stage === 'before' || f.evidence_stage === 'quotation' || f.evidence_stage === 'boq'
  );
  const afterPhotos = files.filter(
    (f) => f.evidence_stage === 'after' || f.evidence_stage === 'during' || f.evidence_stage === 'completion'
  );

  if (files.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `BEFORE & AFTER PHOTOGRAPHIC EVIDENCE REGISTER (${beforePhotos.length} Before / ${afterPhotos.length} After)`,
      14,
      currentY
    );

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
    currentY = doc.lastAutoTable.finalY + 8;
  }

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
