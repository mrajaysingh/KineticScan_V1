import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { 
  X, 
  Settings as SettingsIcon, 
  Bell, 
  Key, 
  Sliders, 
  Check, 
  Save 
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  onClose: () => void;
  onToggleTheme: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  theme,
  onClose,
  onToggleTheme,
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'general' | 'alerts' | 'api'>('general');
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.slack.com/services/T00/B00/XXXXX');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        id="settings-modal-dialog"
        className={`w-full max-w-2xl border shadow-2xl overflow-hidden ${
          isDark 
            ? 'bg-[#121212] border-[#F5F5F0]/15 text-[#F5F5F0]' 
            : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
        }`}
      >
        {/* Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          isDark ? 'border-[#F5F5F0]/10 bg-[#141414]' : 'border-[#0A0A0A]/10 bg-[#F9F9F6]'
        }`}>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block mb-1">
              SYSTEM / ARCHITECTURE
            </span>
            <h2 className="font-display text-2xl uppercase tracking-tight">ENGINE CONFIGURATION</h2>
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

        {/* Tab Navigation */}
        <div className="flex border-b text-xs font-mono font-bold border-inherit">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`px-6 py-3 border-b-2 transition-all flex items-center gap-2 uppercase tracking-wider ${
              activeTab === 'general'
                ? isDark
                  ? 'border-[#E2FF31] text-[#E2FF31]'
                  : 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent opacity-40 hover:opacity-100'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>ENGINE</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className={`px-6 py-3 border-b-2 transition-all flex items-center gap-2 uppercase tracking-wider ${
              activeTab === 'alerts'
                ? isDark
                  ? 'border-[#E2FF31] text-[#E2FF31]'
                  : 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent opacity-40 hover:opacity-100'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>DISPATCH / WEBHOOKS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('api')}
            className={`px-6 py-3 border-b-2 transition-all flex items-center gap-2 uppercase tracking-wider ${
              activeTab === 'api'
                ? isDark
                  ? 'border-[#E2FF31] text-[#E2FF31]'
                  : 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent opacity-40 hover:opacity-100'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>API CREDENTIALS</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6 text-xs font-mono">
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
                  CONCURRENCY LIMIT (PARALLEL PROBES)
                </label>
                <select className={`w-full p-3 border font-mono ${
                  isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
                }`}>
                  <option value="10">10 Threads (Low Impact, Safe for Production)</option>
                  <option value="25">25 Threads (Standard Enterprise)</option>
                  <option value="50">50 Threads (High Velocity)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
                  REQUEST TIMEOUT (SECONDS)
                </label>
                <input
                  type="number"
                  defaultValue={15}
                  className={`w-full p-3 border font-mono ${
                    isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-inherit">
                <div>
                  <div className="font-bold text-sm uppercase font-display">APPEARANCE THEME</div>
                  <div className="opacity-50 text-xs mt-0.5">
                    Current: {theme === 'dark' ? 'SENTINEL OBSIDIAN (DARK)' : 'ARCHIVE ALABASTER (LIGHT)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`px-4 py-2 font-bold uppercase border transition-colors ${
                    isDark ? 'border-[#E2FF31] text-[#E2FF31] hover:bg-[#E2FF31]/10' : 'border-[#0A0A0A] text-[#0A0A0A] hover:bg-black/5'
                  }`}
                >
                  SWITCH THEME
                </button>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
                  SLACK / DISCORD WEBHOOK URL
                </label>
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className={`w-full p-3 border font-mono ${
                    isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
                  }`}
                />
              </div>

              <div className="flex items-center gap-3 p-3 border border-inherit">
                <input
                  type="checkbox"
                  id="email-alerts-toggle"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#E2FF31]"
                />
                <label htmlFor="email-alerts-toggle" className="font-sans text-xs opacity-80 cursor-pointer">
                  Send immediate telemetry dispatch when Critical or High CVEs are discovered.
                </label>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-2">
                  ACTIVE LIVE API KEY
                </label>
                <div className={`p-4 font-mono text-xs border flex items-center justify-between ${
                  isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-[#E2FF31]' : 'bg-[#F9F9F6] border-[#0A0A0A]/15 text-[#0A0A0A]'
                }`}>
                  <span>sk_live_9942a8fe72b****************</span>
                  <button 
                    type="button" 
                    onClick={() => alert('API Key rotated successfully.')}
                    className="text-xs uppercase opacity-70 hover:opacity-100 hover:underline"
                  >
                    ROTATE KEY
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-4 border-t border-inherit flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono font-semibold uppercase border border-inherit opacity-60 hover:opacity-100 transition-opacity"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className={`px-6 py-2.5 text-xs font-bold font-mono tracking-[0.15em] uppercase flex items-center gap-2 transition-all ${
                isDark
                  ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                  : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
              }`}
            >
              {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saved ? 'SAVED' : 'SAVE CHANGES'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
