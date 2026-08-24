import React, { useState } from 'react';
import { ViewMode, ThemeMode, NotificationItem } from '../types';
import { 
  Shield, 
  Bell, 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Menu, 
  X,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Info,
  ArrowUpRight
} from 'lucide-react';

interface TopAppBarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenNewScan: () => void;
  onOpenSettings: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onOpenMobileMenu: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentView,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenNewScan,
  onOpenSettings,
  notifications,
  onMarkNotificationRead,
  onOpenMobileMenu,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const isDark = theme === 'dark';

  return (
    <header 
      id="top-app-bar"
      className={`h-16 w-full px-4 sm:px-8 border-b sticky top-0 z-40 transition-colors duration-200 flex items-center justify-between backdrop-blur-md ${
        isDark 
          ? 'bg-[#0A0A0A]/90 border-[#F5F5F0]/10 text-[#F5F5F0]' 
          : 'bg-[#F5F5F0]/90 border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}
    >
      <div className="flex items-center gap-6">
        {/* Mobile menu trigger */}
        <button 
          id="mobile-menu-button"
          onClick={onOpenMobileMenu}
          className={`lg:hidden p-2 rounded-none border transition-colors ${
            isDark ? 'border-[#F5F5F0]/20 text-[#F5F5F0] hover:bg-[#F5F5F0]/10' : 'border-[#0A0A0A]/20 text-[#0A0A0A] hover:bg-[#0A0A0A]/10'
          }`}
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Brand */}
        <div 
          onClick={() => onNavigate('landing')} 
          className="cursor-pointer flex items-center gap-3 group"
        >
          <span className="font-display text-2xl tracking-wider uppercase">
            SKYBER
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono tracking-[0.3em] uppercase opacity-50 pl-2 border-l border-inherit">
            DIAGNOSTICS
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6 ml-6 text-[11px] font-semibold tracking-[0.2em] uppercase">
          <button
            id="nav-scan-link"
            onClick={() => onNavigate('landing')}
            className={`transition-all py-1 border-b-2 ${
              currentView === 'landing' || currentView === 'active-scan'
                ? isDark
                  ? 'text-[#E2FF31] border-[#E2FF31]'
                  : 'text-[#0A0A0A] border-[#0A0A0A]'
                : 'border-transparent opacity-50 hover:opacity-100'
            }`}
          >
            01. SCAN
          </button>
          <button
            id="nav-reports-link"
            onClick={() => onNavigate('report')}
            className={`transition-all py-1 border-b-2 ${
              currentView === 'report'
                ? isDark
                  ? 'text-[#E2FF31] border-[#E2FF31]'
                  : 'text-[#0A0A0A] border-[#0A0A0A]'
                : 'border-transparent opacity-50 hover:opacity-100'
            }`}
          >
            02. REPORTS
          </button>
          <button
            id="nav-history-link"
            onClick={() => onNavigate('history')}
            className={`transition-all py-1 border-b-2 ${
              currentView === 'history'
                ? isDark
                  ? 'text-[#E2FF31] border-[#E2FF31]'
                  : 'text-[#0A0A0A] border-[#0A0A0A]'
                : 'border-transparent opacity-50 hover:opacity-100'
            }`}
          >
            03. CHRONICLE
          </button>
          <button
            id="nav-docs-link"
            onClick={() => onNavigate('documentation')}
            className={`transition-all py-1 border-b-2 ${
              currentView === 'documentation'
                ? isDark
                  ? 'text-[#E2FF31] border-[#E2FF31]'
                  : 'text-[#0A0A0A] border-[#0A0A0A]'
                : 'border-transparent opacity-50 hover:opacity-100'
            }`}
          >
            04. RUNBOOK
          </button>
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Editorial time indicator */}
        <div className="hidden xl:flex items-center space-x-3 mr-2">
          <div className="w-8 h-[1px] bg-current opacity-30"></div>
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase opacity-60">
            ENGINE ACTIVE
          </span>
        </div>

        {/* Theme Switcher Toggle */}
        <button
          id="theme-toggle-button"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className={`p-2 rounded-none border transition-colors ${
            isDark
              ? 'bg-[#141414] text-[#F5F5F0] border-[#F5F5F0]/15 hover:border-[#E2FF31]'
              : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/15 hover:border-[#0A0A0A]'
          }`}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-3.5 h-3.5 text-[#E2FF31]" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            id="notifications-button"
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-none border transition-colors relative ${
              isDark
                ? 'bg-[#141414] text-[#F5F5F0] border-[#F5F5F0]/15 hover:border-[#E2FF31]'
                : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/15 hover:border-[#0A0A0A]'
            }`}
            aria-label="Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#E2FF31] rounded-full ring-2 ring-black" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div 
              id="notifications-dropdown"
              className={`absolute right-0 mt-3 w-80 sm:w-96 rounded-none border shadow-2xl p-5 z-50 animate-in fade-in duration-150 ${
                isDark 
                  ? 'bg-[#121212] border-[#F5F5F0]/20 text-[#F5F5F0]' 
                  : 'bg-white border-[#0A0A0A]/20 text-[#0A0A0A]'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-inherit mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm tracking-wider uppercase">PERIMETER DISPATCH</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 border border-inherit font-semibold uppercase">
                  {unreadCount} UNREAD
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1 terminal-scrollbar">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onMarkNotificationRead(item.id)}
                    className={`p-3 rounded-none border transition-all cursor-pointer ${
                      item.read
                        ? isDark
                          ? 'bg-[#181818]/60 border-[#F5F5F0]/10 opacity-50'
                          : 'bg-slate-50 border-[#0A0A0A]/10 opacity-50'
                        : isDark
                          ? 'bg-[#1C1C1C] border-[#F5F5F0]/30 hover:border-[#E2FF31]'
                          : 'bg-[#F9F9F6] border-[#0A0A0A]/30 hover:border-[#0A0A0A]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {item.type === 'critical' && <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                      {item.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                      {item.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#E2FF31] shrink-0 mt-0.5" />}
                      {item.type === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-semibold tracking-wide uppercase truncate">{item.title}</p>
                          <span className="text-[10px] font-mono opacity-50 shrink-0">{item.timestamp}</span>
                        </div>
                        <p className="text-xs opacity-70 mt-1 line-clamp-2 leading-relaxed">{item.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings button */}
        <button
          id="top-settings-button"
          onClick={onOpenSettings}
          className={`p-2 rounded-none border transition-colors ${
            isDark
              ? 'bg-[#141414] text-[#F5F5F0] border-[#F5F5F0]/15 hover:border-[#E2FF31]'
              : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/15 hover:border-[#0A0A0A]'
          }`}
          aria-label="Settings"
        >
          <SettingsIcon className="w-3.5 h-3.5" />
        </button>

        {/* New Scan CTA Button */}
        <button
          id="top-new-scan-button"
          onClick={onOpenNewScan}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] transition-all flex items-center gap-2 ${
            isDark
              ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
              : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>New Scan</span>
        </button>
      </div>
    </header>
  );
};
