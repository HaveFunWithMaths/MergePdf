import React, { useState } from 'react';
import { LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import type { PdfDocumentItem, ViewMode, SortMode } from '../types/pdf';
import { PdfCard } from './PdfCard';

interface PdfListProps {
  documents: PdfDocumentItem[];
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  onSortChange: (sort: SortMode) => void;
  onReorder: (dragIndex: number, hoverIndex: number) => void;
  onRemoveDoc: (id: string) => void;
  onRotateDoc: (id: string) => void;
  onOpenOrganizer: (id: string) => void;
  onPreviewDoc: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export const PdfList: React.FC<PdfListProps> = ({
  documents,
  viewMode,
  onToggleViewMode,
  onSortChange,
  onReorder,
  onRemoveDoc,
  onRotateDoc,
  onOpenOrganizer,
  onPreviewDoc,
  onMoveUp,
  onMoveDown,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const totalPages = documents.reduce((sum, doc) => {
    return sum + doc.pages.filter(p => !p.isDeleted).length;
  }, 0);

  const handleDragStart = (_e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnter = (_e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    onReorder(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (documents.length === 0) {
    return null;
  }

  return (
    <section className="workspace-section">
      {/* Header & Controls Toolbar */}
      <div className="toolbar-header">
        <div className="section-title-group">
          <h3 className="section-title">Merge Queue</h3>
          <span className="count-badge">{documents.length} files</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            ({totalPages} total {totalPages === 1 ? 'page' : 'pages'})
          </span>
        </div>

        <div className="toolbar-controls">
          {/* Quick Sort Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowUpDown size={15} style={{ color: 'var(--text-muted)' }} />
            <select
              className="sort-select"
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              defaultValue="manual"
              aria-label="Sort PDF files"
            >
              <option value="manual">Manual (Drag & Drop)</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="size-asc">Size: Smallest First</option>
              <option value="size-desc">Size: Largest First</option>
              <option value="pages-asc">Pages: Least First</option>
              <option value="pages-desc">Pages: Most First</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="view-toggle-group">
            <button
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => onToggleViewMode('grid')}
              title="Grid View"
              aria-label="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onToggleViewMode('list')}
              title="List View"
              aria-label="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Cards Container */}
      <div className={viewMode === 'grid' ? 'pdf-grid' : 'pdf-list'}>
        {documents.map((doc, idx) => (
          <PdfCard
            key={doc.id}
            item={doc}
            index={idx}
            total={documents.length}
            viewMode={viewMode}
            onRemove={onRemoveDoc}
            onRotateDoc={onRotateDoc}
            onOpenOrganizer={onOpenOrganizer}
            onPreview={onPreviewDoc}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            onDragStart={handleDragStart}
            onDragEnter={handleDragEnter}
            onDragEnd={handleDragEnd}
            isDragging={draggedIndex === idx}
          />
        ))}
      </div>
    </section>
  );
};
