export interface PdfPageInfo {
  pageIndex: number; // 0-indexed
  pageNumber: number; // 1-indexed for display
  rotation: number; // 0, 90, 180, 270
  isDeleted: boolean;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
}

export interface PdfDocumentItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  thumbnailUrl: string;
  pages: PdfPageInfo[];
  rotation: number; // 0, 90, 180, 270 applied to all pages
  isLoading: boolean;
  error?: string;
}

export type MergeStage = 'idle' | 'parsing' | 'extracting' | 'merging' | 'rendering' | 'completed' | 'error';

export interface MergeProgress {
  stage: MergeStage;
  progress: number; // 0 to 100
  message: string;
  error?: string;
}

export type SortMode = 'manual' | 'name-asc' | 'name-desc' | 'size-asc' | 'size-desc' | 'pages-asc' | 'pages-desc';
export type ViewMode = 'grid' | 'list';
export type ThemeMode = 'dark' | 'light';

export interface PreviewModalState {
  isOpen: boolean;
  type: 'single' | 'merged';
  documentId?: string;
  documentName?: string;
  pdfBlob?: Blob;
  pdfUrl?: string;
  totalPages?: number;
}

export interface PageOrganizerState {
  isOpen: boolean;
  documentId: string | null;
}
