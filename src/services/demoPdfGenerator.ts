import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

/**
 * Helper to create a colorful test PDF in memory
 */
async function createDemoDocument(
  title: string,
  subtitle: string,
  pageCount: number,
  themeColor: { r: number; g: number; b: number }
): Promise<File> {
  const pdfDoc = await PDFDocument.create();
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  for (let i = 0; i < pageCount; i++) {
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 Size
    const { width, height } = page.getSize();

    // Top decorative bar
    page.drawRectangle({
      x: 0,
      y: height - 12,
      width: width,
      height: 12,
      color: rgb(themeColor.r, themeColor.g, themeColor.b),
    });

    // Top card accent header
    page.drawRectangle({
      x: 40,
      y: height - 140,
      width: width - 80,
      height: 90,
      color: rgb(themeColor.r * 0.15 + 0.85, themeColor.g * 0.15 + 0.85, themeColor.b * 0.15 + 0.85),
    });

    // Header Title
    page.drawText(title, {
      x: 60,
      y: height - 90,
      size: 24,
      font: helveticaBold,
      color: rgb(0.1, 0.15, 0.25),
    });

    page.drawText(`${subtitle} — Page ${i + 1} of ${pageCount}`, {
      x: 60,
      y: height - 115,
      size: 13,
      font: helvetica,
      color: rgb(0.3, 0.35, 0.45),
    });

    // Body content box
    page.drawRectangle({
      x: 40,
      y: 120,
      width: width - 80,
      height: height - 290,
      borderColor: rgb(0.85, 0.88, 0.92),
      borderWidth: 1,
      color: rgb(0.98, 0.99, 1.0),
    });

    // Mock graphic / chart bar visual
    const barWidths = [0.75, 0.9, 0.6, 0.85, 0.7];
    for (let b = 0; b < 5; b++) {
      const barY = height - 200 - b * 45;
      page.drawText(`Section ${i + 1}.${b + 1}: Data Metric & Overview`, {
        x: 60,
        y: barY + 15,
        size: 11,
        font: helveticaBold,
        color: rgb(0.2, 0.25, 0.35),
      });

      page.drawRectangle({
        x: 60,
        y: barY,
        width: (width - 160) * barWidths[(b + i) % barWidths.length],
        height: 8,
        color: rgb(themeColor.r, themeColor.g, themeColor.b),
      });
    }

    // Additional informational text
    page.drawText(
      `This is an automated sample document generated in-browser for MergePDF testing.\n` +
      `You can reorder this card, rotate its pages, delete unwanted pages, or preview it live.`,
      {
        x: 60,
        y: 180,
        size: 10,
        font: helvetica,
        color: rgb(0.4, 0.45, 0.55),
        lineHeight: 16,
      }
    );

    // Footer
    page.drawLine({
      start: { x: 40, y: 70 },
      end: { x: width - 40, y: 70 },
      thickness: 1,
      color: rgb(0.85, 0.88, 0.92),
    });

    page.drawText(`Confidential • MergePDF Pro Demo`, {
      x: 40,
      y: 50,
      size: 9,
      font: helvetica,
      color: rgb(0.55, 0.6, 0.68),
    });

    page.drawText(`Page ${i + 1} / ${pageCount}`, {
      x: width - 100,
      y: 50,
      size: 9,
      font: helveticaBold,
      color: rgb(0.4, 0.45, 0.55),
    });
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const filename = `${title.replace(/\s+/g, '_')}.pdf`;
  return new File([blob], filename, { type: 'application/pdf', lastModified: Date.now() });
}

/**
 * Generates 3 rich sample PDF files for instant demoing
 */
export async function generateDemoPdfFiles(): Promise<File[]> {
  const file1 = await createDemoDocument(
    'Executive_Summary',
    'Quarterly Performance Report',
    2,
    { r: 0.24, g: 0.42, b: 0.98 } // Royal Blue
  );

  const file2 = await createDemoDocument(
    'Financial_Analytics',
    'Audited Balance Sheet & Figures',
    3,
    { r: 0.06, g: 0.72, b: 0.51 } // Emerald Green
  );

  const file3 = await createDemoDocument(
    'Project_Roadmap',
    'Product Milestones & Timelines',
    2,
    { r: 0.55, g: 0.27, b: 0.93 } // Indigo Violet
  );

  return [file1, file2, file3];
}
