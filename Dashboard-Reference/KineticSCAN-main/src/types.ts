export type ViewMode = 'landing' | 'active-scan' | 'report' | 'history' | 'documentation';
export type ThemeMode = 'light' | 'dark';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type ScanStatus = 'Completed' | 'Review' | 'Partial' | 'In Progress' | 'Running' | 'Failed';

export interface ScanModule {
  id: string;
  name: string;
  code: string;
  icon: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: string;
  progress?: number;
  substatus?: string;
}

export interface VulnerabilityFinding {
  id: string;
  vulnId: string;
  description: string;
  severity: SeverityLevel;
  cvss: number;
  category: string;
  endpoint?: string;
  impact?: string;
  recommendation?: string;
  evidence?: string;
  remediationSnippet?: string;
  references?: string[];
  resolved?: boolean;
}

export interface AuditReportData {
  id: string;
  target: string;
  generatedAt: string;
  overallGrade: string;
  overallScore: number;
  summary: string;
  distribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  findings: VulnerabilityFinding[];
}

export interface ScanHistoryRecord {
  id: string;
  date: string;
  scanId: string;
  status: 'Completed' | 'Review' | 'Partial' | 'In Progress';
  grade: string;
  score: number;
  target: string;
  actionText?: string;
}

export interface ScoreTrendPoint {
  month: string;
  score: number;
  grade: string;
}

export interface TerminalLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'OK' | 'WARN' | 'EXEC' | 'DEBUG' | 'ERROR';
  module: string;
  message: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  read: boolean;
}
