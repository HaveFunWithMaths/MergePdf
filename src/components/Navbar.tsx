import React from 'react';
import { 
  FileStack, 
  Sun, 
  Moon, 
  Sparkles, 
  Trash2 
} from 'lucide-react';
import type { ThemeMode } from '../types/pdf';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
  hasFiles: boolean;
  isLoadingDemo: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  onLoadDemo,
  onClearAll,
  hasFiles,
  isLoadingDemo,
}) => {
  return (
    <header className="navbar">
      <div className="app-container">
        <div className="navbar-content">
          {/* Logo Group */}
          <div className="logo-group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="logo-icon">
              <FileStack size={22} strokeWidth={2.3} />
            </div>
            <div className="logo-text">
              MergePDF
              <span className="logo-badge">PRO</span>
            </div>
          </div>

          {/* Nav Actions */}
          <div className="nav-actions">
            {/* Try Demo Files */}
            <button
              className="btn-secondary"
              onClick={onLoadDemo}
              disabled={isLoadingDemo}
              title="Load sample PDFs to test the merger instantly"
            >
              <Sparkles size={16} className={isLoadingDemo ? 'animate-spin' : ''} />
              <span>{isLoadingDemo ? 'Generating Demo...' : 'Try Demo Files'}</span>
            </button>

            {/* Clear All Files */}
            {hasFiles && (
              <button
                className="btn-ghost"
                onClick={onClearAll}
                title="Remove all uploaded PDFs"
              >
                <Trash2 size={16} />
                <span className="hidden-mobile">Clear All</span>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              className="btn-icon"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* GitHub Link */}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon"
              title="View on GitHub / Deploy to Vercel"
              aria-label="GitHub Repository"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
                <path d="M9 18c-4.51 2-5-2-7-2"></path>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};
