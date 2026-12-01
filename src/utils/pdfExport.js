/**
 * Generates and downloads a branded A4 PDF report of the user's
 * Identifine Identity Intelligence Challenge results.
 */
export async function downloadResultsPdf({ companyInfo, results }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  // Top dark header banner
  doc.setFillColor(17, 17, 17);
  doc.rect(0, 0, pageWidth, 44, 'F');

  // Gold accent bar
  doc.setFillColor(244, 203, 70);
  doc.rect(0, 44, pageWidth, 2.5, 'F');

  // Brand title & company contact on top
  doc.setTextColor(244, 203, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('Identifine', margin, 18);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text('Identity Intelligence Challenge — Assessment Report', margin, 27);

  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.setFontSize(9);
  doc.setTextColor(190, 190, 190);
  doc.text(`Generated on ${dateStr}`, margin, 35);

  // Right-aligned company contact details (Phone & Email)
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('+234 903 000 1851', pageWidth - margin, 17, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(244, 203, 70);
  doc.setFontSize(9.5);
  doc.text('hello@identifine.com', pageWidth - margin, 24, { align: 'right' });

  doc.setTextColor(190, 190, 190);
  doc.setFontSize(8.5);
  doc.text('identifinehr-h5ix.vercel.app', pageWidth - margin, 31, {
    align: 'right',
  });

  y = 56;

  // Participant & Organisation Summary Box
  const hasEmail = Boolean(companyInfo.email?.trim());
  const summaryBoxHeight = hasEmail ? 36 : 30;
  doc.setFillColor(255, 249, 230);
  doc.setDrawColor(93, 78, 21);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, summaryBoxHeight, 3, 3, 'FD');

  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    companyInfo.companyName || 'Organisation Assessment',
    margin + 6,
    y + 9
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(65, 65, 65);
  const leftX = margin + 6;
  const rightX = margin + contentWidth / 2 + 2;

  doc.text(`Participant: ${companyInfo.participantName || 'N/A'}`, leftX, y + 17);
  doc.text(`Role: ${companyInfo.role || 'N/A'}`, leftX, y + 23.5);
  if (hasEmail) {
    doc.text(`Email: ${companyInfo.email.trim()}`, leftX, y + 30);
  }

  doc.text(`Industry: ${companyInfo.industry || 'N/A'}`, rightX, y + 17);
  doc.text(`Employees: ${companyInfo.employeeRange || 'N/A'}`, rightX, y + 23.5);

  y += summaryBoxHeight + 10;

  // Overall Score & Maturity Section
  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Assessment Complete', margin, y);

  doc.setTextColor(210, 158, 16);
  doc.setFontSize(26);
  doc.text(`${results.scorePercent}%`, pageWidth - margin, y + 2, {
    align: 'right',
  });

  y += 8;
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 17, 17);
  doc.text(
    `Identity level: ${results.maturityLevel.label} (${results.maturityLevel.code})`,
    margin,
    y
  );

  y += 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(55, 55, 55);
  const focusLines = doc.splitTextToSize(
    `Recommended focus: ${results.maturityLevel.recommendedFocus}`,
    contentWidth
  );
  doc.text(focusLines, margin, y);
  y += focusLines.length * 5.2 + 6;

  // Divider
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.7);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Result Breakdown Section
  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Result breakdown', margin, y);
  y += 9;

  const hexToRgb = (hex) => {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };

  for (const pillar of results.pillarBreakdown) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(17, 17, 17);
    doc.text(pillar.resultLabel, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.text(`${pillar.percent}%`, pageWidth - margin, y, { align: 'right' });

    y += 3;
    // Track
    doc.setFillColor(74, 74, 74);
    doc.roundedRect(margin, y, contentWidth, 3.6, 1.8, 1.8, 'F');

    // Fill
    if (pillar.percent > 0) {
      const [r, g, b] = hexToRgb(pillar.barColor);
      doc.setFillColor(r, g, b);
      const fillWidth = Math.max(4, (contentWidth * pillar.percent) / 100);
      doc.roundedRect(margin, y, fillWidth, 3.6, 1.8, 1.8, 'F');
    }

    y += 12;
  }

  y += 4;

  // Biggest Improvement Opportunity
  doc.setFillColor(255, 249, 230);
  doc.setDrawColor(223, 172, 26);
  doc.setLineWidth(0.6);

  const oppLines = doc.splitTextToSize(
    results.biggestOpportunity.opportunityCopy,
    contentWidth - 12
  );
  const boxHeight = 24 + oppLines.length * 5.2;

  doc.roundedRect(margin, y, contentWidth, boxHeight, 3, 3, 'FD');

  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Your biggest improvement opportunity', margin + 6, y + 9);

  doc.setTextColor(210, 158, 16);
  doc.setFontSize(11);
  doc.text(results.biggestOpportunity.opportunityTitle, margin + 6, y + 16);

  doc.setTextColor(45, 45, 45);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.text(oppLines, margin + 6, y + 23);

  y += boxHeight + 12;

  // Closing Callout
  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text("There is more to your organisation's identity", margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(65, 65, 65);
  const closingLines = doc.splitTextToSize(
    "Your results offer a starting point. Let's explore how your organisation can create a more connected, consistent and effective identity experience.",
    contentWidth
  );
  doc.text(closingLines, margin, y);
  y += closingLines.length * 5 + 3;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 17, 17);
  doc.text("Explore your organisation's identity with Identifine.", margin, y);

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(140, 140, 140);
  doc.text(
    `Score: ${results.totalPoints}/${results.maxTotal} points  |  Identifine Identity Intelligence Challenge`,
    pageWidth / 2,
    286,
    { align: 'center' }
  );

  const safeSlug = (companyInfo.companyName || 'organisation')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  doc.save(`identifine-identity-report-${safeSlug || 'results'}.pdf`);
}
