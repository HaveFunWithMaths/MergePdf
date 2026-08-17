import React, { useEffect, useState } from 'react';
import { 
  X, 
  RotateCw, 
  Trash2, 
  Undo2, 
  ChevronLeft, 
  ChevronRight, 
  CheckCheck, 
  Loader2 
} from 'lucide-react';
import type { PdfDocumentItem, PdfPageInfo } from '../types/pdf';
import { loadAllPageThumbnails } from '../services/pdfPreviewService';

interface PageOrganizerModalProps {
  isOpen: boolean;
  document: PdfDocumentItem | null;
  onClose: () => void;
  onUpdatePages: (documentId: string, updatedPages: PdfPageInfo[]) => void;
}

export const PageOrganizerModal: React.FC<PageOrganizerModalProps> = ({
  isOpen,
  document,
  onClose,
  onUpdatePages,
}) => {
  const [pages, setPages] = useState<PdfPageInfo[]>([]);
  const [isLoadingThumbs, setIsLoadingThumbs] = useState(false);
  const [loadProgress, setLoadProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    if (!isOpen || !document) {
      setPages([]);
      return;
    }

    setPages([...document.pages]);

    // Check if any pages need thumbnails rendered
    const hasMissingThumbs = document.pages.some(p => !p.thumbnailUrl);
    if (hasMissingThumbs && document.file) {
      setIsLoadingThumbs(true);
      setLoadProgress({ current: 1, total: document.pageCount });

      loadAllPageThumbnails(
        document.file,
        document.pages,
        (current, total) => setLoadProgress({ current, total })
      ).then(updated => {
        setPages(updated);
        setIsLoadingThumbs(false);
      }).catch(err => {
        console.error('Error loading page thumbnails:', err);
        setIsLoadingThumbs(false);
      });
    }
  }, [isOpen, document]);

  if (!isOpen || !document) return null;

  const handleRotatePage = (index: number) => {
    const updated = [...pages];
    updated[index] = {
      ...updated[index],
      rotation: (updated[index].rotation + 90) % 360,
    };
    setPages(updated);
  };

  const handleToggleDelete = (index: number) => {
    const updated = [...pages];
    updated[index] = {
      ...updated[index],
      isDeleted: !updated[index].isDeleted,
    };
    setPages(updated);
  };

  const handleMovePage = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pages.length) return;

    const updated = [...pages];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setPages(updated);
  };

  const handleRotateAll = () => {
    const updated = pages.map(p => ({
      ...p,
      rotation: (p.rotation + 90) % 360,
    }));
    setPages(updated);
  };

  const handleResetPages = () => {
    const updated = pages.map(p => ({
      ...p,
      rotation: 0,
      isDeleted: false,
    }));
    setPages(updated);
  };

  const handleSaveAndClose = () => {
    onUpdatePages(document.id, pages);
    onClose();
  };

  const activePagesCount = pages.filter(p => !p.isDeleted).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog modal-xl animate-modal-in" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Organize Pages: {document.name}</h3>
            <p className="modal-subtitle">
              {activePagesCount} of {pages.length} pages active • Rotate, reorder, or exclude pages
            </p>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Action bar inside modal */}
        <div style={{
          padding: '0.75rem 1.5rem',
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={handleRotateAll}>
              <RotateCw size={14} />
              <span>Rotate All +90°</span>
            </button>
            <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={handleResetPages}>
              <Undo2 size={14} />
              <span>Reset Page Actions</span>
            </button>
          </div>

          {isLoadingThumbs && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
              <Loader2 size={14} className="animate-spin" />
              <span>Rendering preview {loadProgress.current}/{loadProgress.total}...</span>
            </div>
          )}
        </div>

        {/* Body Grid */}
        <div className="modal-body">
          <div className="organizer-grid">
            {pages.map((page, index) => (
              <div
                key={page.pageIndex}
                className={`organizer-page-card ${page.isDeleted ? 'deleted' : ''}`}
              >
                {/* Thumb */}
                <div className="organizer-thumb-wrap">
                  {page.thumbnailUrl ? (
                    <img
                      src={page.thumbnailUrl}
                      alt={`Page ${page.pageNumber}`}
                      className="organizer-thumb-img"
                      style={{
                        transform: `rotate(${(page.rotation + document.rotation) % 360}deg)`,
                      }}
                    />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                      <Loader2 size={20} className="animate-spin" />
                    </div>
                  )}
                </div>

                {/* Page Label & Meta */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Page {page.pageNumber}
                  </span>
                  {page.rotation > 0 && (
                    <span style={{ fontSize: '0.72rem', color: '#818cf8', fontWeight: 600 }}>
                      +{page.rotation}°
                    </span>
                  )}
                  {page.isDeleted && (
                    <span style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 600 }}>
                      Excluded
                    </span>
                  )}
                </div>

                {/* Controls */}
                <div className="organizer-controls-row">
                  {/* Reorder Left/Right */}
                  <div style={{ display: 'flex', gap: '0.15rem' }}>
                    <button
                      className="quick-btn"
                      style={{ width: '1.65rem', height: '1.65rem' }}
                      onClick={() => handleMovePage(index, 'left')}
                      disabled={index === 0}
                      title="Move page left"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      className="quick-btn"
                      style={{ width: '1.65rem', height: '1.65rem' }}
                      onClick={() => handleMovePage(index, 'right')}
                      disabled={index === pages.length - 1}
                      title="Move page right"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  {/* Rotate Single Page */}
                  <button
                    className="quick-btn"
                    style={{ width: '1.65rem', height: '1.65rem' }}
                    onClick={() => handleRotatePage(index)}
                    title="Rotate 90°"
                  >
                    <RotateCw size={13} />
                  </button>

                  {/* Delete / Restore Single Page */}
                  <button
                    className="quick-btn"
                    style={{
                      width: '1.65rem',
                      height: '1.65rem',
                      color: page.isDeleted ? '#10b981' : '#ef4444',
                    }}
                    onClick={() => handleToggleDelete(index)}
                    title={page.isDeleted ? 'Include page' : 'Exclude page'}
                  >
                    {page.isDeleted ? <Undo2 size={13} /> : <Trash2 size={13} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-merge-main" onClick={handleSaveAndClose} style={{ padding: '0.5rem 1.25rem' }}>
            <CheckCheck size={16} />
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
