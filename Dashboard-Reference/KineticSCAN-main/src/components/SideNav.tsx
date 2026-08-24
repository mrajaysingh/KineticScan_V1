import React from 'react';
import { ViewMode, ThemeMode } from '../types';
import { 
  LayoutDashboard, 
  Globe, 
  ShieldAlert, 
  Settings as SettingsIcon, 
  HelpCircle, 
  LogOut, 
  Zap,
  X,
  ArrowUpRight
} from 'lucide-react';

interface SideNavProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  theme: ThemeMode;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
  onUpgradePlan: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const SideNav: React.FC<SideNavProps> = ({
  currentView,
  onNavigate,
  theme,
  onOpenSettings,
  onOpenSupport,
  onUpgradePlan,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const isDark = theme === 'dark';

  const navItems = [
    {
      id: 'dashboard',
      num: '01',
      label: 'DASHBOARD',
      view: 'landing' as ViewMode,
      icon: LayoutDashboard,
    },
    {
      id: 'assets',
      num: '02',
      label: 'CHRONICLE / ASSETS',
      view: 'history' as ViewMode,
      icon: Globe,
    },
    {
      id: 'vulnerabilities',
      num: '03',
      label: 'AUDIT REPORT',
      view: 'report' as ViewMode,
      icon: ShieldAlert,
    },
    {
      id: 'settings',
      num: '04',
      label: 'CONFIG',
      onClick: onOpenSettings,
      icon: SettingsIcon,
    },
  ];

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/80 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        id="side-nav-bar"
        className={`w-64 h-full shrink-0 border-r flex flex-col p-6 transition-all duration-200 z-50 ${
          isDark
            ? 'bg-[#0A0A0A] border-[#F5F5F0]/10 text-[#F5F5F0]'
            : 'bg-[#F5F5F0] border-[#0A0A0A]/10 text-[#0A0A0A]'
        } ${
          isOpenMobile 
            ? 'fixed left-0 top-0 bottom-0 flex' 
            : 'hidden lg:flex'
        }`}
      >
        {/* Header Branding */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex flex-col space-y-1">
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] opacity-40">
              ARCHITECTURE / CORE
            </span>
            <h2 className="font-display text-xl tracking-wider uppercase">
              SKYBER CONSOLE
            </h2>
            <span className="font-mono text-[10px] tracking-[0.2em] opacity-50">
              MMXXIV — v2.4
            </span>
          </div>

          {/* Close button on mobile */}
          {isOpenMobile && (
            <button 
              onClick={onCloseMobile}
              className="p-1 rounded-none border border-inherit lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="border-t border-[#F5F5F0]/10 pt-4 mb-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.4em] opacity-40 block mb-3">
            SECTIONS
          </span>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = 
              (item.view === 'landing' && (currentView === 'landing' || currentView === 'active-scan')) ||
              (item.view === 'history' && currentView === 'history') ||
              (item.view === 'report' && currentView === 'report');

            return (
              <button
                key={item.id}
                id={`side-nav-${item.id}`}
                onClick={() => {
                  if (item.view) {
                    onNavigate(item.view);
                  } else if (item.onClick) {
                    item.onClick();
                  }
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-none text-xs font-semibold tracking-[0.15em] transition-all text-left border ${
                  isActive
                    ? isDark
                      ? 'bg-[#181818] text-[#E2FF31] border-[#E2FF31] shadow-none font-bold'
                      : 'bg-[#ECECE8] text-[#0A0A0A] border-[#0A0A0A] shadow-none font-bold'
                    : isDark
                      ? 'border-transparent opacity-60 hover:opacity-100 hover:bg-[#141414] hover:border-[#F5F5F0]/20'
                      : 'border-transparent opacity-60 hover:opacity-100 hover:bg-slate-200/50 hover:border-[#0A0A0A]/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] opacity-60">{item.num}</span>
                  <span>{item.label}</span>
                </div>
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-70" />
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className={`mt-auto space-y-3 pt-6 border-t ${
          isDark ? 'border-[#F5F5F0]/10' : 'border-[#0A0A0A]/10'
        }`}>
          {/* Upgrade Plan Promo Button */}
          <button
            id="upgrade-plan-button"
            onClick={onUpgradePlan}
            className={`w-full py-2.5 px-3 rounded-none text-[11px] font-bold tracking-[0.15em] uppercase flex items-center justify-between border transition-all ${
              isDark
                ? 'bg-[#141414] text-[#F5F5F0] border-[#F5F5F0]/20 hover:border-[#E2FF31] hover:text-[#E2FF31]'
                : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/20 hover:border-[#0A0A0A]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-[#E2FF31]" />
              <span>SENTINEL PRO</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </button>

          <button
            id="side-nav-support"
            onClick={onOpenSupport}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-mono tracking-wider opacity-60 hover:opacity-100 transition-opacity text-left"
          >
            <span className="text-[11px] uppercase">SUPPORT / SOC</span>
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            id="side-nav-logout"
            onClick={() => alert('Secure session terminated.')}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-mono tracking-wider opacity-60 hover:opacity-100 hover:text-rose-400 transition-all text-left"
          >
            <span className="text-[11px] uppercase">TERMINATE</span>
            <LogOut className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </aside>
    </>
  );
};
