import React from 'react';
import { Eye, Download, Loader2, FileEdit } from 'lucide-react';
import type { MergeProgress } from '../types/pdf';

interface ActionBarProps {
  fileCount: number;
  totalPages: number;
  outputFilename: string;
  onChangeFilename: (name: string) => void;
  onPreviewMerged: () => void;
  onMergeAndDownload: () => void;
  mergeProgress: MergeProgress;
  isLoadingPreview: boolean;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  fileCount,
  totalPages,
  outputFilename,
  onChangeFilename,
  onPreviewMerged,
  onMergeAndDownload,
  mergeProgress,
  isLoadingPreview,
}) => {
  if (fileCount === 0) return null;

  const isMerging = mergeProgress.stage !== 'idle' && mergeProgress.stage !== 'completed' && mergeProgress.stage !== 'error';

  return (
    <div className="action-bar-wrapper animate-fade-in">
      <div className="action-bar-card">
        {/* Left: Summary */}
        <div className="action-summary-group">
          <div className="action-summary-text">
            <h4>Ready to Merge</h4>
            <p>
              {fileCount} {fileCount === 1 ? 'file' : 'files'} • {totalPages} total {totalPages === 1 ? 'page' : 'pages'}
            </p>
          </div>

          {/* Custom Output Filename */}
          <div className="action-name-input-group" title="Set output filename">
            <FileEdit size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="action-name-input"
              value={outputFilename}
              onChange={(e) => onChangeFilename(e.target.value)}
              placeholder="merged_document.pdf"
              disabled={isMerging}
            />
          </div>
        </div>

        {/* Center / Progress when merging */}
        {isMerging && (
          <div style={{ flex: 1, maxWidth: '240px', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>{mergeProgress.message}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{mergeProgress.progress}%</span>
            </div>
            <div className="progress-container">
              <div className="progress-bar-fill" style={{ width: `${mergeProgress.progress}%` }} />
            </div>
          </div>
        )}

        {/* Right: Actions */}
        <div className="action-btn-group">
          {/* Live Preview Button */}
          <button
            className="btn-secondary"
            onClick={onPreviewMerged}
            disabled={isMerging || isLoadingPreview || totalPages === 0}
            title="Preview merged PDF before downloading"
          >
            {isLoadingPreview ? (
              <Loader2 size={16} className="animate-spin text-indigo" />
            ) : (
              <Eye size={16} />
            )}
            <span>Preview</span>
          </button>

          {/* Merge & Download Main CTA */}
          <button
            className="btn-merge-main"
            onClick={onMergeAndDownload}
            disabled={isMerging || totalPages === 0}
          >
            {isMerging ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Merging ({mergeProgress.progress}%)...</span>
              </>
            ) : (
              <>
                <Download size={18} />
                <span>Merge & Download</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
