import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { 
  PdfDocumentItem, 
  PdfPageInfo, 
  SortMode, 
  ViewMode, 
  ThemeMode, 
  MergeProgress, 
  PreviewModalState, 
  PageOrganizerState 
} from './types/pdf';
import { parsePdfFile } from './services/pdfPreviewService';
import { mergePdfDocuments, triggerFileDownload } from './services/pdfService';
import { generateDemoPdfFiles } from './services/demoPdfGenerator';

import { Navbar } from './components/Navbar';
import { Dropzone } from './components/Dropzone';
import { PdfList } from './components/PdfList';
import { PageOrganizerModal } from './components/PageOrganizerModal';
import { PreviewModal } from './components/PreviewModal';
import { ActionBar } from './components/ActionBar';
import { FeedbackModal, type FeedbackModalState } from './components/FeedbackModal';

import './App.css';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('mergepdf_theme');
    return (saved as ThemeMode) || 'dark';
  });

  const [documents, setDocuments] = useState<PdfDocumentItem[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [, setSortMode] = useState<SortMode>('manual');
  const [outputFilename, setOutputFilename] = useState('merged_document.pdf');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const [mergeProgress, setMergeProgress] = useState<MergeProgress>({
    stage: 'idle',
    progress: 0,
    message: '',
  });

  const [previewModal, setPreviewModal] = useState<PreviewModalState>({
    isOpen: false,
    type: 'merged',
  });

  const [organizerState, setOrganizerState] = useState<PageOrganizerState>({
    isOpen: false,
    documentId: null,
  });

  const [feedbackModal, setFeedbackModal] = useState<FeedbackModalState>({
    isOpen: false,
    type: 'error',
    title: '',
    message: '',
  });

  // Helper to open error modal
  const showErrorModal = (title: string, message: string, details?: string) => {
    setFeedbackModal({
      isOpen: true,
      type: 'error',
      title,
      message,
      details,
      confirmText: 'Dismiss',
    });
  };

  // Apply theme class to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mergepdf_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Process and add newly selected PDF files
  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;
    setIsLoadingFiles(true);

    const newDocs: PdfDocumentItem[] = [];

    for (const file of files) {
      const docId = `pdf_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      // Create a temporary loading placeholder
      const placeholder: PdfDocumentItem = {
        id: docId,
        file,
        name: file.name,
        size: file.size,
        pageCount: 0,
        thumbnailUrl: '',
        pages: [],
        rotation: 0,
        isLoading: true,
      };

      setDocuments(prev => [...prev, placeholder]);

      try {
        const parsed = await parsePdfFile(file);
        const completeDoc: PdfDocumentItem = {
          id: docId,
          file,
          name: file.name,
          size: file.size,
          pageCount: parsed.pageCount,
          thumbnailUrl: parsed.thumbnailUrl,
          pages: parsed.pages,
          rotation: 0,
          isLoading: false,
        };

        setDocuments(prev => prev.map(d => (d.id === docId ? completeDoc : d)));
        newDocs.push(completeDoc);
      } catch (err: any) {
        console.error(`Failed to parse PDF file ${file.name}:`, err);
        setDocuments(prev =>
          prev.map(d =>
            d.id === docId
              ? { ...d, isLoading: false, error: 'Could not read PDF. File might be corrupted.' }
              : d
          )
        );
        showErrorModal(
          'Failed to Load PDF',
          `Could not read "${file.name}". The file might be corrupted, password-protected, or not a valid PDF.`,
          err?.message
        );
      }
    }

    setIsLoadingFiles(false);
  };

  // Load sample demo files
  const handleLoadDemo = async () => {
    try {
      setIsLoadingDemo(true);
      const demoFiles = await generateDemoPdfFiles();
      await handleFilesSelected(demoFiles);
    } catch (err: any) {
      console.error('Failed to generate demo files:', err);
      showErrorModal(
        'Demo Generation Error',
        'Unable to generate demo sample files in browser.',
        err?.message
      );
    } finally {
      setIsLoadingDemo(false);
    }
  };

  // Clear all uploaded documents with custom confirmation modal
  const handleClearAll = () => {
    setFeedbackModal({
      isOpen: true,
      type: 'confirm',
      title: 'Clear All Documents?',
      message: 'Are you sure you want to remove all PDF files from the merge queue? This action cannot be undone.',
      confirmText: 'Clear All',
      cancelText: 'Cancel',
      onConfirm: () => {
        setDocuments([]);
        setMergeProgress({ stage: 'idle', progress: 0, message: '' });
      },
    });
  };

  // Remove single document
  const handleRemoveDoc = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  // Rotate entire document (+90 degrees)
  const handleRotateDoc = (id: string) => {
    setDocuments(prev =>
      prev.map(doc => {
        if (doc.id !== id) return doc;
        return {
          ...doc,
          rotation: (doc.rotation + 90) % 360,
        };
      })
    );
  };

  // Reorder documents via drag-and-drop
  const handleReorder = (dragIndex: number, hoverIndex: number) => {
    setDocuments(prev => {
      const updated = [...prev];
      const [draggedItem] = updated.splice(dragIndex, 1);
      updated.splice(hoverIndex, 0, draggedItem);
      return updated;
    });
    setSortMode('manual');
  };

  // Move document up/down with buttons
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    handleReorder(index, index - 1);
  };

  const handleMoveDown = (index: number) => {
    if (index === documents.length - 1) return;
    handleReorder(index, index + 1);
  };

  // Sort queue by criteria
  const handleSortChange = (mode: SortMode) => {
    setSortMode(mode);
    if (mode === 'manual') return;

    setDocuments(prev => {
      const copy = [...prev];
      switch (mode) {
        case 'name-asc':
          return copy.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
        case 'name-desc':
          return copy.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }));
        case 'size-asc':
          return copy.sort((a, b) => a.size - b.size);
        case 'size-desc':
          return copy.sort((a, b) => b.size - a.size);
        case 'pages-asc':
          return copy.sort((a, b) => a.pageCount - b.pageCount);
        case 'pages-desc':
          return copy.sort((a, b) => b.pageCount - a.pageCount);
        default:
          return copy;
      }
    });
  };

  // Open single document preview
  const handlePreviewDoc = async (id: string) => {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;

    let blob: Blob = doc.file;
    // If doc has custom rotation or deleted pages, create a sub-merged blob
    const hasModifications = doc.rotation > 0 || doc.pages.some(p => p.isDeleted || p.rotation > 0);
    if (hasModifications) {
      try {
        const res = await mergePdfDocuments([doc]);
        blob = res.blob;
      } catch (e: any) {
        console.error('Failed to generate modified preview:', e);
        showErrorModal('Preview Error', 'Failed to generate preview for modified document.', e?.message);
        return;
      }
    }

    setPreviewModal({
      isOpen: true,
      type: 'single',
      documentId: doc.id,
      documentName: doc.name,
      pdfBlob: blob,
      totalPages: doc.pageCount,
    });
  };

  // Open live merged preview of all documents combined
  const handlePreviewMerged = async () => {
    try {
      setIsLoadingPreview(true);
      const { blob, totalMergedPages } = await mergePdfDocuments(documents);
      setPreviewModal({
        isOpen: true,
        type: 'merged',
        documentName: outputFilename,
        pdfBlob: blob,
        totalPages: totalMergedPages,
      });
    } catch (err: any) {
      showErrorModal(
        'Merged Preview Failed',
        err?.message || 'Could not generate live preview of combined PDF.',
        err?.stack
      );
    } finally {
      setIsLoadingPreview(false);
    }
  };

  // Execute Merge & Download
  const handleMergeAndDownload = async () => {
    try {
      const { blob } = await mergePdfDocuments(documents, (progress) => {
        setMergeProgress(progress);
      });

      // Trigger Confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.85 },
      });

      // Trigger download
      triggerFileDownload(blob, outputFilename);

      setTimeout(() => {
        setMergeProgress({ stage: 'idle', progress: 0, message: '' });
      }, 3000);
    } catch (err: any) {
      showErrorModal(
        'PDF Merge Error',
        err?.message || 'An unexpected error occurred while combining your PDF files.',
        err?.stack
      );
      setMergeProgress({ stage: 'idle', progress: 0, message: '' });
    }
  };

  // Update pages from PageOrganizerModal
  const handleUpdatePages = (documentId: string, updatedPages: PdfPageInfo[]) => {
    setDocuments(prev =>
      prev.map(d => {
        if (d.id !== documentId) return d;
        return {
          ...d,
          pages: updatedPages,
        };
      })
    );
  };

  const selectedOrganizerDoc = organizerState.documentId
    ? documents.find(d => d.id === organizerState.documentId) || null
    : null;

  const totalActivePages = documents.reduce((sum, doc) => {
    return sum + doc.pages.filter(p => !p.isDeleted).length;
  }, 0);

  return (
    <div className="app-wrapper">
      {/* Top Navigation */}
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onLoadDemo={handleLoadDemo}
        onClearAll={handleClearAll}
        hasFiles={documents.length > 0}
        isLoadingDemo={isLoadingDemo}
      />

      {/* Main Workspace */}
      <main className="main-content">
        <div className="app-container">
          {/* Hero Section */}
          <div className="hero-section">
            <div className="hero-pill">
              ✨ Fast, Private & Free Client-Side Merger
            </div>
            <h1 className="hero-title">Merge Multiple PDFs with Precision</h1>
            <p className="hero-subtitle">
              Drag and drop files to combine them. Reorder documents, rotate pages, and preview before downloading.
            </p>
          </div>

          {/* Upload Dropzone */}
          <Dropzone
            onFilesSelected={handleFilesSelected}
            isLoading={isLoadingFiles || isLoadingDemo}
          />

          {/* Queue & Reorder Grid */}
          <PdfList
            documents={documents}
            viewMode={viewMode}
            onToggleViewMode={setViewMode}
            onSortChange={handleSortChange}
            onReorder={handleReorder}
            onRemoveDoc={handleRemoveDoc}
            onRotateDoc={handleRotateDoc}
            onOpenOrganizer={(id) => setOrganizerState({ isOpen: true, documentId: id })}
            onPreviewDoc={handlePreviewDoc}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
          />
        </div>
      </main>

      {/* Floating Action Bar */}
      <ActionBar
        fileCount={documents.length}
        totalPages={totalActivePages}
        outputFilename={outputFilename}
        onChangeFilename={setOutputFilename}
        onPreviewMerged={handlePreviewMerged}
        onMergeAndDownload={handleMergeAndDownload}
        mergeProgress={mergeProgress}
        isLoadingPreview={isLoadingPreview}
      />

      {/* Page Organizer Modal */}
      <PageOrganizerModal
        isOpen={organizerState.isOpen}
        document={selectedOrganizerDoc}
        onClose={() => setOrganizerState({ isOpen: false, documentId: null })}
        onUpdatePages={handleUpdatePages}
      />

      {/* Fullscreen Document Preview Modal */}
      <PreviewModal
        modalState={previewModal}
        onClose={() => setPreviewModal(prev => ({ ...prev, isOpen: false }))}
        outputFilename={outputFilename}
      />

      {/* Custom Error & Feedback Modal */}
      <FeedbackModal
        modalState={feedbackModal}
        onClose={() => setFeedbackModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default App;
