import React, { useRef, useState } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { UploadCloud, ShieldCheck, Zap, Layers, Plus } from 'lucide-react';

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  isLoading: boolean;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFilesSelected, isLoading }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Only deactivate if leaving the container
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const pdfFiles = Array.from(e.dataTransfer.files).filter(
        file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      );
      if (pdfFiles.length > 0) {
        onFilesSelected(pdfFiles);
      }
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const pdfFiles = Array.from(e.target.files).filter(
        file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      );
      if (pdfFiles.length > 0) {
        onFilesSelected(pdfFiles);
      }
      // Reset input value so same files can be re-selected if desired
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCardClick = () => {
    if (!isLoading && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div
      className={`dropzone-card ${isDragActive ? 'drag-active' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      aria-label="Upload PDF files zone"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="application/pdf,.pdf"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        disabled={isLoading}
      />

      <div className="dropzone-icon-wrap">
        <UploadCloud size={38} strokeWidth={1.8} />
      </div>

      <h3 className="dropzone-title">
        {isDragActive ? 'Drop your PDF files here' : 'Drag & Drop PDF files here'}
      </h3>
      <p className="dropzone-desc">
        Select multiple files at once. Drag to reorder, rotate pages, and combine into a single document.
      </p>

      <button
        type="button"
        className="dropzone-browse-btn"
        onClick={(e) => {
          e.stopPropagation();
          fileInputRef.current?.click();
        }}
        disabled={isLoading}
      >
        <Plus size={18} strokeWidth={2.5} />
        <span>Choose PDF Files</span>
      </button>

      <div className="dropzone-meta">
        <div className="meta-item">
          <ShieldCheck size={16} className="text-emerald" style={{ color: '#10b981' }} />
          <span>100% In-Browser Private</span>
        </div>
        <div className="meta-item">
          <Zap size={16} className="text-amber" style={{ color: '#f59e0b' }} />
          <span>No File Size Limits</span>
        </div>
        <div className="meta-item">
          <Layers size={16} className="text-indigo" style={{ color: '#6366f1' }} />
          <span>Multi-Page Visual Reordering</span>
        </div>
      </div>
    </div>
  );
};
