import React, { useState, useEffect } from 'react';
import { ViewMode, ThemeMode, AuditReportData, NotificationItem } from './types';
import { TopAppBar } from './components/TopAppBar';
import { SideNav } from './components/SideNav';
import { LandingView } from './components/LandingView';
import { ActiveScanView } from './components/ActiveScanView';
import { AuditReportView } from './components/AuditReportView';
import { HistoryView } from './components/HistoryView';
import { DocumentationView } from './components/DocumentationView';
import { NewScanModal } from './components/NewScanModal';
import { SettingsModal } from './components/SettingsModal';
import { 
  DEFAULT_AUDIT_REPORT, 
  CORE_API_PROD_REPORT, 
  MOCK_NOTIFICATIONS 
} from './data/mockData';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [currentView, setCurrentView] = useState<ViewMode>('landing');
  const [activeTarget, setActiveTarget] = useState<string>('production-cluster-01');
  const [currentReport, setCurrentReport] = useState<AuditReportData>(DEFAULT_AUDIT_REPORT);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  // Modals
  const [isNewScanModalOpen, setIsNewScanModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync theme with document element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleStartScan = (targetUrl: string) => {
    setActiveTarget(targetUrl);
    setCurrentView('active-scan');
  };

  const handleScanCompleted = () => {
    // Generate or select matching report
    if (activeTarget.includes('core-api')) {
      setCurrentReport(CORE_API_PROD_REPORT);
    } else {
      setCurrentReport({
        ...DEFAULT_AUDIT_REPORT,
        id: `rep-${Date.now()}`,
        target: activeTarget,
        generatedAt: 'Just now • ' + new Date().toLocaleTimeString(),
      });
    }
    setCurrentView('report');
  };

  const handleViewReportFromHistory = (scanId: string, target: string) => {
    setActiveTarget(target);
    if (target.includes('core-api')) {
      setCurrentReport(CORE_API_PROD_REPORT);
    } else {
      setCurrentReport({
        ...DEFAULT_AUDIT_REPORT,
        id: scanId,
        target: target,
        generatedAt: 'Historical Snapshot • ' + scanId,
      });
    }
    setCurrentView('report');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleUpgradePlan = () => {
    alert('SKYBER Sentinel Pro: 24/7 Monolithic Attack Surface Monitoring with Automated CVE Mitigation.');
  };

  const handleOpenSupport = () => {
    alert('Security Operations Center (SOC): Contact soc@skyber.io or initiate emergency perimeter triage.');
  };

  return (
    <div className={`min-h-screen flex flex-col font-body selection:bg-[#E2FF31] selection:text-black transition-colors duration-200 relative overflow-x-hidden ${
      theme === 'dark' ? 'bg-[#0A0A0A] text-[#F5F5F0]' : 'bg-[#F5F5F0] text-[#0A0A0A]'
    }`}>
      {/* Hairline Architectural Grid Lines */}
      <div className="absolute top-0 right-[30%] w-[1px] h-full bg-[#F5F5F0]/5 pointer-events-none z-0 hidden lg:block" />
      <div className="absolute top-0 left-[280px] w-[1px] h-full bg-[#F5F5F0]/5 pointer-events-none z-0 hidden lg:block" />

      {/* Top Application Bar */}
      <TopAppBar
        currentView={currentView}
        onNavigate={setCurrentView}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenNewScan={() => setIsNewScanModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Left Side Navigation (Desktop + Mobile drawer) */}
        <SideNav
          currentView={currentView}
          onNavigate={setCurrentView}
          theme={theme}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenSupport={handleOpenSupport}
          onUpgradePlan={handleUpgradePlan}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Dynamic Main Workspace View */}
        <main className="flex-1 overflow-y-auto">
          {currentView === 'landing' && (
            <LandingView
              theme={theme}
              onStartScan={handleStartScan}
            />
          )}

          {currentView === 'active-scan' && (
            <ActiveScanView
              target={activeTarget}
              theme={theme}
              onCancel={() => setCurrentView('landing')}
              onComplete={handleScanCompleted}
            />
          )}

          {currentView === 'report' && (
            <AuditReportView
              report={currentReport}
              theme={theme}
              onReScan={handleStartScan}
            />
          )}

          {currentView === 'history' && (
            <HistoryView
              theme={theme}
              onViewReport={handleViewReportFromHistory}
              onLaunchScan={handleStartScan}
            />
          )}

          {currentView === 'documentation' && (
            <DocumentationView
              theme={theme}
            />
          )}
        </main>
      </div>

      {/* New Scan Modal */}
      <NewScanModal
        isOpen={isNewScanModalOpen}
        theme={theme}
        onClose={() => setIsNewScanModalOpen(false)}
        onStartScan={handleStartScan}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        theme={theme}
        onClose={() => setIsSettingsModalOpen(false)}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}

export default App;
