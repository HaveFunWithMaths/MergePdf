import React, { useState } from 'react';
import { 
  GripVertical, 
  RotateCw, 
  Trash2, 
  Eye, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight,
  FileText,
  Loader2
} from 'lucide-react';
import type { PdfDocumentItem, ViewMode } from '../types/pdf';
import { formatBytes } from '../services/pdfService';

interface PdfCardProps {
  item: PdfDocumentItem;
  index: number;
  total: number;
  viewMode: ViewMode;
  onRemove: (id: string) => void;
  onRotateDoc: (id: string) => void;
  onOpenOrganizer: (id: string) => void;
  onPreview: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnter: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
}

export const PdfCard: React.FC<PdfCardProps> = ({
  item,
  index,
  total,
  viewMode: _viewMode,
  onRemove,
  onRotateDoc,
  onOpenOrganizer,
  onPreview,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragEnter,
  onDragEnd,
  isDragging = false,
}) => {
  const [isTouchMoving, setIsTouchMoving] = useState(false);

  const activePages = item.pages.filter(p => !p.isDeleted).length;

  return (
    <div
      className={`pdf-card animate-fade-in ${isDragging ? 'dragging' : ''} ${isTouchMoving ? 'touch-active' : ''}`}
      draggable={!item.isLoading}
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnter={(e) => onDragEnter(e, index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      onTouchStart={() => setIsTouchMoving(true)}
      onTouchEnd={() => setIsTouchMoving(false)}
    >
      {/* Card Header Bar */}
      <div className="card-header-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="order-badge">#{index + 1}</span>
          <div className="drag-handle" title="Drag to reorder">
            <GripVertical size={16} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {/* Quick Rotate Doc */}
          <button
            className="btn-icon"
            style={{ width: '2rem', height: '2rem' }}
            onClick={() => onRotateDoc(item.id)}
            title="Rotate document 90° clockwise"
            disabled={item.isLoading}
          >
            <RotateCw size={14} />
          </button>

          {/* Remove Card */}
          <button
            className="btn-icon"
            style={{ width: '2rem', height: '2rem', color: '#ef4444' }}
            onClick={() => onRemove(item.id)}
            title="Remove document"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Thumbnail Area */}
      <div className="card-thumb-wrapper">
        {item.isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: '#94a3b8' }}>
            <Loader2 size={24} className="animate-spin text-indigo" />
            <span style={{ fontSize: '0.75rem' }}>Processing PDF...</span>
          </div>
        ) : item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.name}
            className="card-thumb-img"
            style={{
              transform: `rotate(${item.rotation}deg)`,
            }}
          />
        ) : (
          <div style={{ color: '#64748b' }}>
            <FileText size={36} />
          </div>
        )}

        {/* Hover Quick Preview Action */}
        {!item.isLoading && (
          <div className="card-quick-overlay">
            <button
              className="card-overlay-btn"
              onClick={() => onPreview(item.id)}
            >
              <Eye size={14} />
              <span>Preview</span>
            </button>
            <button
              className="card-overlay-btn"
              onClick={() => onOpenOrganizer(item.id)}
            >
              <SlidersHorizontal size={14} />
              <span>Pages ({activePages})</span>
            </button>
          </div>
        )}
      </div>

      {/* Card Info & Meta */}
      <div className="card-body">
        <h4 className="card-filename" title={item.name}>
          {item.name}
        </h4>

        <div className="card-meta-line">
          <span>{formatBytes(item.size)}</span>
          <span>•</span>
          <span>
            {activePages === item.pageCount
              ? `${item.pageCount} ${item.pageCount === 1 ? 'page' : 'pages'}`
              : `${activePages}/${item.pageCount} pages included`}
          </span>
          {item.rotation > 0 && (
            <>
              <span>•</span>
              <span style={{ color: '#818cf8', fontWeight: 600 }}>{item.rotation}°</span>
            </>
          )}
        </div>

        {/* Actions Row */}
        <div className="card-actions-row">
          <button
            className="btn-ghost"
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
            onClick={() => onOpenOrganizer(item.id)}
            disabled={item.isLoading}
          >
            <SlidersHorizontal size={13} />
            <span>Manage Pages</span>
          </button>

          {/* Quick Reorder Arrows for Mobile & Touch */}
          <div className="quick-move-group">
            <button
              className="quick-btn"
              onClick={() => onMoveUp(index)}
              disabled={index === 0 || item.isLoading}
              title="Move left/up"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              className="quick-btn"
              onClick={() => onMoveDown(index)}
              disabled={index === total - 1 || item.isLoading}
              title="Move right/down"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
