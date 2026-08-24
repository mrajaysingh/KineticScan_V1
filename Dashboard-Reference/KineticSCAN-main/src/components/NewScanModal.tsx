import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { 
  X, 
  Shield, 
  Globe, 
  ArrowRight 
} from 'lucide-react';

interface NewScanModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  onClose: () => void;
  onStartScan: (target: string) => void;
}

export const NewScanModal: React.FC<NewScanModalProps> = ({
  isOpen,
  theme,
  onClose,
  onStartScan,
}) => {
  const [target, setTarget] = useState('');
  const [scanType, setScanType] = useState<'full' | 'quick' | 'ports'>('full');
  const [error, setError] = useState('');
  const isDark = theme === 'dark';

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTarget = target.trim();
    if (!cleanTarget) {
      setError('Please enter a valid hostname or IP address.');
      return;
    }
    setError('');
    onStartScan(cleanTarget);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        id="new-scan-modal-dialog"
        className={`w-full max-w-xl border shadow-2xl overflow-hidden ${
          isDark 
            ? 'bg-[#121212] border-[#F5F5F0]/15 text-[#F5F5F0]' 
            : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
        }`}
      >
        {/* Modal Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          isDark ? 'border-[#F5F5F0]/10 bg-[#141414]' : 'border-[#0A0A0A]/10 bg-[#F9F9F6]'
        }`}>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block mb-1">
              NEW SEQUENCE / 01
            </span>
            <h2 className="font-display text-2xl uppercase tracking-tight">CONFIGURE PERIMETER SCAN</h2>
          </div>

          <button
            onClick={onClose}
            className={`p-2 border transition-colors ${
              isDark ? 'border-[#F5F5F0]/10 hover:border-[#E2FF31] text-[#F5F5F0]' : 'border-[#0A0A0A]/10 hover:border-[#0A0A0A] text-[#0A0A0A]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Target Host Input */}
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
              TARGET DOMAIN OR IP ADDRESS
            </label>
            <div className={`flex items-center gap-3 p-3 border transition-colors ${
              isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 focus-within:border-[#E2FF31]' : 'bg-white border-[#0A0A0A]/15 focus-within:border-[#0A0A0A]'
            }`}>
              <Globe className="w-4 h-4 opacity-40 shrink-0" />
              <input
                id="modal-scan-target-input"
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="e.g. app.domain.com or 198.51.100.42"
                className="w-full bg-transparent text-sm font-mono outline-hidden placeholder:opacity-40"
              />
            </div>
            {error && <p className="text-rose-500 text-xs mt-1.5 font-mono">{error}</p>}
          </div>

          {/* Scan Profile Selection */}
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
              DIAGNOSTIC PROFILE
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <button
                type="button"
                onClick={() => setScanType('full')}
                className={`p-4 border text-left transition-all ${
                  scanType === 'full'
                    ? isDark
                      ? 'bg-[#181818] border-[#E2FF31] text-[#E2FF31]'
                      : 'bg-[#ECECE8] border-[#0A0A0A] text-[#0A0A0A]'
                    : isDark
                      ? 'bg-[#0A0A0A] border-[#F5F5F0]/10 opacity-60 hover:opacity-100'
                      : 'bg-[#F9F9F6] border-[#0A0A0A]/10 opacity-60 hover:opacity-100'
                }`}
              >
                <div className="font-display text-sm uppercase tracking-wide mb-1">FULL DIAGNOSTIC</div>
                <div className="text-[11px] opacity-70 font-light font-sans">HTTP, TLS, DNS, Ports &amp; JS analysis</div>
              </button>

              <button
                type="button"
                onClick={() => setScanType('quick')}
                className={`p-4 border text-left transition-all ${
                  scanType === 'quick'
                    ? isDark
                      ? 'bg-[#181818] border-[#E2FF31] text-[#E2FF31]'
                      : 'bg-[#ECECE8] border-[#0A0A0A] text-[#0A0A0A]'
                    : isDark
                      ? 'bg-[#0A0A0A] border-[#F5F5F0]/10 opacity-60 hover:opacity-100'
                      : 'bg-[#F9F9F6] border-[#0A0A0A]/10 opacity-60 hover:opacity-100'
                }`}
              >
                <div className="font-display text-sm uppercase tracking-wide mb-1">QUICK HEADERS</div>
                <div className="text-[11px] opacity-70 font-light font-sans">HTTP security headers &amp; TLS certificate</div>
              </button>

              <button
                type="button"
                onClick={() => setScanType('ports')}
                className={`p-4 border text-left transition-all ${
                  scanType === 'ports'
                    ? isDark
                      ? 'bg-[#181818] border-[#E2FF31] text-[#E2FF31]'
                      : 'bg-[#ECECE8] border-[#0A0A0A] text-[#0A0A0A]'
                    : isDark
                      ? 'bg-[#0A0A0A] border-[#F5F5F0]/10 opacity-60 hover:opacity-100'
                      : 'bg-[#F9F9F6] border-[#0A0A0A]/10 opacity-60 hover:opacity-100'
                }`}
              >
                <div className="font-display text-sm uppercase tracking-wide mb-1">PORT PROBES</div>
                <div className="text-[11px] opacity-70 font-light font-sans">Top 1,000 ports &amp; admin endpoints</div>
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="opacity-40 uppercase tracking-widest text-[10px]">PRESETS:</span>
            {['example.com', 'production-cluster-01', 'core-api-prod'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTarget(p)}
                className={`px-2 py-0.5 border text-[11px] transition-colors ${
                  isDark
                    ? 'border-[#F5F5F0]/15 hover:border-[#E2FF31] text-[#F5F5F0]/80'
                    : 'border-[#0A0A0A]/15 hover:border-[#0A0A0A] text-[#0A0A0A]/80'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-inherit flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono font-semibold uppercase border border-inherit opacity-60 hover:opacity-100 transition-opacity"
            >
              CANCEL
            </button>
            <button
              id="submit-modal-scan-button"
              type="submit"
              className={`px-6 py-2.5 text-xs font-bold font-mono tracking-[0.15em] uppercase flex items-center gap-2 transition-all ${
                isDark
                  ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                  : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
              }`}
            >
              <span>EXECUTE SCAN</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
