import * as pdfjsLib from 'pdfjs-dist';
import type { PdfPageInfo } from '../types/pdf';

// Set up PDF.js worker using reliable CDN matching the installed version
if (typeof window !== 'undefined') {
  const version = pdfjsLib.version || '3.11.174';
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
}

/**
 * Creates an empty SVG placeholder thumbnail when a page thumbnail fails to render
 */
function createFallbackThumbnail(pageNumber: number, label: string = 'PDF Page'): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400" fill="#1e293b">
      <rect width="300" height="400" rx="8" fill="#1e293b" stroke="#334155" stroke-width="2"/>
      <path d="M120 140h60a10 10 0 0 1 10 10v90a10 10 0 0 1-10 10h-60a10 10 0 0 1-10-10v-90a10 10 0 0 1 10-10z" fill="#3b82f6" opacity="0.2"/>
      <path d="M130 160h40M130 180h40M130 200h25" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
      <text x="150" y="270" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="14" font-weight="500">Page ${pageNumber}</text>
      <text x="150" y="295" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="11">${label}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Loads a PDF document from ArrayBuffer, Uint8Array or File safely
 * without detaching the caller's buffer.
 */
export async function loadPdfDocument(source: ArrayBuffer | Uint8Array | Blob | File) {
  let bytes: Uint8Array;

  if (source instanceof Blob || source instanceof File) {
    const buffer = await source.arrayBuffer();
    bytes = new Uint8Array(buffer);
  } else if (source instanceof Uint8Array) {
    // Clone bytes so PDF.js worker transfer doesn't neuter the original buffer
    bytes = new Uint8Array(source.slice(0));
  } else {
    // ArrayBuffer: clone it before passing
    bytes = new Uint8Array(source.slice(0));
  }

  const loadingTask = pdfjsLib.getDocument({
    data: bytes,
    cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
    cMapPacked: true,
  });

  return await loadingTask.promise;
}

/**
 * Renders a specific page of a PDF document to a high-res image Data URL
 */
export async function renderPageThumbnail(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  targetWidth: number = 320
): Promise<{ dataUrl: string; width: number; height: number }> {
  try {
    const page = await pdfDoc.getPage(pageNumber);
    const unscaledViewport = page.getViewport({ scale: 1.0 });
    const scale = targetWidth / unscaledViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    
    if (!context) {
      throw new Error('Canvas 2D context not available');
    }

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    // Paint white background
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };

    await page.render(renderContext).promise;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    return {
      dataUrl,
      width: canvas.width,
      height: canvas.height,
    };
  } catch (error) {
    console.warn(`Failed to render page ${pageNumber} thumbnail:`, error);
    return {
      dataUrl: createFallbackThumbnail(pageNumber),
      width: 300,
      height: 400,
    };
  }
}

/**
 * Parses a PDF file and generates metadata + first page thumbnail + page structure
 */
export async function parsePdfFile(file: File): Promise<{
  pageCount: number;
  thumbnailUrl: string;
  pages: PdfPageInfo[];
}> {
  // Always load from File safely
  const pdfDoc = await loadPdfDocument(file);
  const pageCount = pdfDoc.numPages;

  // Render first page thumbnail for quick card preview
  const firstPageThumb = await renderPageThumbnail(pdfDoc, 1, 320);

  // Initialize page metadata
  const pages: PdfPageInfo[] = [];
  for (let i = 0; i < pageCount; i++) {
    pages.push({
      pageIndex: i,
      pageNumber: i + 1,
      rotation: 0,
      isDeleted: false,
      thumbnailUrl: i === 0 ? firstPageThumb.dataUrl : undefined,
    });
  }

  return {
    pageCount,
    thumbnailUrl: firstPageThumb.dataUrl,
    pages,
  };
}

/**
 * Loads thumbnails for all remaining pages of a document (on demand when user expands document)
 */
export async function loadAllPageThumbnails(
  source: File | Blob | ArrayBuffer,
  pages: PdfPageInfo[],
  onProgress?: (loaded: number, total: number) => void
): Promise<PdfPageInfo[]> {
  const pdfDoc = await loadPdfDocument(source);
  const updatedPages: PdfPageInfo[] = [...pages];

  for (let i = 0; i < updatedPages.length; i++) {
    if (!updatedPages[i].thumbnailUrl) {
      const thumb = await renderPageThumbnail(pdfDoc, updatedPages[i].pageNumber, 280);
      updatedPages[i] = {
        ...updatedPages[i],
        thumbnailUrl: thumb.dataUrl,
        width: thumb.width,
        height: thumb.height,
      };
    }
    if (onProgress) {
      onProgress(i + 1, updatedPages.length);
    }
  }

  return updatedPages;
}
