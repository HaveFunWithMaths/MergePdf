import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle2, X } from 'lucide-react';

export type FeedbackType = 'error' | 'warning' | 'info' | 'confirm' | 'success';

export interface FeedbackModalState {
  isOpen: boolean;
  type: FeedbackType;
  title: string;
  message: string;
  details?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface FeedbackModalProps {
  modalState: FeedbackModalState;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ modalState, onClose }) => {
  if (!modalState.isOpen) return null;

  const {
    type,
    title,
    message,
    details,
    confirmText = 'OK',
    cancelText = 'Cancel',
    onConfirm,
    onCancel,
  } = modalState;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    onClose();
  };

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <AlertCircle size={28} style={{ color: '#ef4444' }} />;
      case 'warning':
      case 'confirm':
        return <AlertTriangle size={28} style={{ color: '#f59e0b' }} />;
      case 'success':
        return <CheckCircle2 size={28} style={{ color: '#10b981' }} />;
      case 'info':
      default:
        return <Info size={28} style={{ color: '#6366f1' }} />;
    }
  };

  const getIconBg = () => {
    switch (type) {
      case 'error':
        return 'rgba(239, 68, 68, 0.12)';
      case 'warning':
      case 'confirm':
        return 'rgba(245, 158, 11, 0.12)';
      case 'success':
        return 'rgba(16, 185, 129, 0.12)';
      case 'info':
      default:
        return 'rgba(99, 102, 241, 0.12)';
    }
  };

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div
        className="modal-dialog animate-modal-in"
        style={{ maxWidth: '480px', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        <button
          className="btn-icon"
          style={{ position: 'absolute', top: '1rem', right: '1rem', width: '2rem', height: '2rem' }}
          onClick={handleCancel}
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div className="modal-body" style={{ padding: '2.25rem 1.75rem 1.5rem', textAlign: 'center' }}>
          {/* Header Icon */}
          <div
            style={{
              width: '4rem',
              height: '4rem',
              borderRadius: '50%',
              background: getIconBg(),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            {getIcon()}
          </div>

          {/* Title */}
          <h3
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '0.65rem',
            }}
          >
            {title}
          </h3>

          {/* Message */}
          <p
            style={{
              fontSize: '0.925rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
              marginBottom: details ? '1rem' : '1.5rem',
            }}
          >
            {message}
          </p>

          {/* Optional Technical Details Box */}
          {details && (
            <div
              style={{
                background: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                textAlign: 'left',
                maxHeight: '120px',
                overflowY: 'auto',
                marginBottom: '1.5rem',
                wordBreak: 'break-word',
              }}
            >
              {details}
            </div>
          )}

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'center',
              marginTop: '0.5rem',
            }}
          >
            {type === 'confirm' && (
              <button
                className="btn-secondary"
                style={{ flex: 1, justifyContent: 'center', padding: '0.65rem 1rem' }}
                onClick={handleCancel}
              >
                {cancelText}
              </button>
            )}

            <button
              className="btn-merge-main"
              style={{
                flex: 1,
                justifyContent: 'center',
                padding: '0.65rem 1.25rem',
                background: type === 'error' ? '#ef4444' : undefined,
              }}
              onClick={handleConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
