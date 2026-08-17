import { PDFDocument, degrees } from 'pdf-lib';
import type { PdfDocumentItem, MergeProgress } from '../types/pdf';

/**
 * Merges multiple PDF documents with respect to their custom order,
 * individual page deletions, and page rotations.
 */
export async function mergePdfDocuments(
  documents: PdfDocumentItem[],
  onProgress?: (progress: MergeProgress) => void
): Promise<{ blob: Blob; totalMergedPages: number }> {
  if (!documents || documents.length === 0) {
    throw new Error('No PDF documents provided to merge.');
  }

  const validDocs = documents.filter(doc => !doc.isLoading && !doc.error);
  if (validDocs.length === 0) {
    throw new Error('No valid PDF files available for merging.');
  }

  onProgress?.({
    stage: 'parsing',
    progress: 10,
    message: 'Initializing merger engine...',
  });

  const mergedPdf = await PDFDocument.create();
  mergedPdf.setProducer('MergePDF Pro (Client-Side Private Engine)');
  mergedPdf.setCreator('MergePDF Pro');

  let totalMergedPages = 0;
  const totalDocs = validDocs.length;

  for (let docIdx = 0; docIdx < totalDocs; docIdx++) {
    const docItem = validDocs[docIdx];
    const docProgressBase = 15 + Math.floor((docIdx / totalDocs) * 65);

    onProgress?.({
      stage: 'extracting',
      progress: docProgressBase,
      message: `Processing "${docItem.name}" (${docIdx + 1}/${totalDocs})...`,
    });

    // Always fetch fresh ArrayBuffer from the File instance to avoid detached buffers
    const buffer = await docItem.file.arrayBuffer();
    const sourcePdf = await PDFDocument.load(buffer, { ignoreEncryption: true });

    // Determine which pages to copy and in what order
    const pagesToInclude = docItem.pages.filter(p => !p.isDeleted);

    if (pagesToInclude.length === 0) {
      continue;
    }

    const pageIndices = pagesToInclude.map(p => p.pageIndex);
    const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);

    for (let i = 0; i < copiedPages.length; i++) {
      const pageInfo = pagesToInclude[i];
      const copiedPage = copiedPages[i];

      // Calculate total rotation: existing page rotation + doc rotation + individual page rotation
      const existingRotation = copiedPage.getRotation().angle;
      const totalRotation = (existingRotation + docItem.rotation + pageInfo.rotation) % 360;
      copiedPage.setRotation(degrees(totalRotation));

      mergedPdf.addPage(copiedPage);
      totalMergedPages++;
    }
  }

  if (totalMergedPages === 0) {
    throw new Error('All pages have been excluded. Please include at least one page to merge.');
  }

  onProgress?.({
    stage: 'merging',
    progress: 85,
    message: 'Combining pages and optimizing structure...',
  });

  const mergedPdfBytes = await mergedPdf.save({ useObjectStreams: true });

  onProgress?.({
    stage: 'rendering',
    progress: 95,
    message: 'Generating output PDF blob...',
  });

  const blob = new Blob([mergedPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });

  onProgress?.({
    stage: 'completed',
    progress: 100,
    message: `Merged ${totalMergedPages} pages from ${validDocs.length} files successfully!`,
  });

  return { blob, totalMergedPages };
}

/**
 * Triggers a direct browser file download for a Blob
 */
export function triggerFileDownload(blob: Blob, filename: string): void {
  const safeFilename = filename.trim().endsWith('.pdf') ? filename.trim() : `${filename.trim()}.pdf`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Formats bytes to human readable string (KB, MB)
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
