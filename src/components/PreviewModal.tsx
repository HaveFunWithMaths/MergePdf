import React, { useEffect, useRef, useState } from 'react';
import { 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Loader2 
} from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import type { PreviewModalState } from '../types/pdf';
import { triggerFileDownload } from '../services/pdfService';
import { loadPdfDocument } from '../services/pdfPreviewService';

interface PreviewModalProps {
  modalState: PreviewModalState;
  onClose: () => void;
  outputFilename: string;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  modalState,
  onClose,
  outputFilename,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [isLoadingPage, setIsLoadingPage] = useState(false);
  const [pdfDocProxy, setPdfDocProxy] = useState<pdfjsLib.PDFDocumentProxy | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Load PDF Document when modal opens
  useEffect(() => {
    if (!modalState.isOpen || !modalState.pdfBlob) {
      setPdfDocProxy(null);
      return;
    }

    let isMounted = true;
    setIsLoadingPage(true);
    setCurrentPage(1);

    loadPdfDocument(modalState.pdfBlob)
      .then((doc) => {
        if (isMounted) {
          setPdfDocProxy(doc);
          setTotalPages(doc.numPages);
          setIsLoadingPage(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load PDF for preview:', err);
        if (isMounted) setIsLoadingPage(false);
      });

    return () => {
      isMounted = false;
    };
  }, [modalState.isOpen, modalState.pdfBlob]);

  // Render Current Page
  useEffect(() => {
    if (!pdfDocProxy || !canvasRef.current) return;

    let isMounted = true;
    setIsLoadingPage(true);

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
    }

    pdfDocProxy.getPage(currentPage).then((page) => {
      if (!isMounted) return;

      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: context,
        viewport,
      };

      const renderTask = page.render(renderContext);
      renderTaskRef.current = renderTask;

      renderTask.promise.then(() => {
        if (isMounted) setIsLoadingPage(false);
      }).catch((err: any) => {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Page render error:', err);
        }
      });
    });

    return () => {
      isMounted = false;
    };
  }, [pdfDocProxy, currentPage, scale]);

  if (!modalState.isOpen) return null;

  const handleZoomIn = () => setScale(s => Math.min(s + 0.25, 3.0));
  const handleZoomOut = () => setScale(s => Math.max(s - 0.25, 0.5));
  const handleResetZoom = () => setScale(1.2);

  const handlePrevPage = () => setCurrentPage(p => Math.max(p - 1, 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(p + 1, totalPages));

  const handleDownload = () => {
    if (modalState.pdfBlob) {
      const name = modalState.type === 'merged' 
        ? outputFilename 
        : (modalState.documentName || 'preview.pdf');
      triggerFileDownload(modalState.pdfBlob, name);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog modal-xl animate-modal-in" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title">
              {modalState.type === 'merged' ? 'Live Merged Document Preview' : `Preview: ${modalState.documentName}`}
            </h3>
            <p className="modal-subtitle">
              Page {currentPage} of {totalPages} • Zoom: {Math.round(scale * 100)}%
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn-secondary" onClick={handleDownload} title="Download this PDF">
              <Download size={15} />
              <span>Download</span>
            </button>
            <button className="btn-icon" onClick={onClose} aria-label="Close modal">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div style={{
          padding: '0.65rem 1.5rem',
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}>
          {/* Page Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              className="quick-btn"
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
              title="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600, minWidth: '90px', textAlign: 'center' }}>
              {currentPage} / {totalPages}
            </span>
            <button
              className="quick-btn"
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
              title="Next Page"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Zoom Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button className="btn-icon" style={{ width: '2rem', height: '2rem' }} onClick={handleZoomOut} title="Zoom Out">
              <ZoomOut size={14} />
            </button>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: '45px', textAlign: 'center' }}>
              {Math.round(scale * 100)}%
            </span>
            <button className="btn-icon" style={{ width: '2rem', height: '2rem' }} onClick={handleZoomIn} title="Zoom In">
              <ZoomIn size={14} />
            </button>
            <button className="btn-icon" style={{ width: '2rem', height: '2rem' }} onClick={handleResetZoom} title="Reset Zoom">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Canvas Display Viewport */}
        <div className="modal-body" style={{
          background: '#090d16',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '450px',
          overflow: 'auto',
          position: 'relative',
        }}>
          {isLoadingPage && (
            <div style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(15, 23, 42, 0.85)',
              padding: '0.35rem 0.75rem',
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: '#818cf8',
              fontSize: '0.75rem',
              zIndex: 10,
            }}>
              <Loader2 size={13} className="animate-spin" />
              <span>Rendering...</span>
            </div>
          )}

          <div style={{
            boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
            borderRadius: '4px',
            overflow: 'hidden',
            background: '#ffffff',
          }}>
            <canvas ref={canvasRef} />
          </div>
        </div>
      </div>
    </div>
  );
};
