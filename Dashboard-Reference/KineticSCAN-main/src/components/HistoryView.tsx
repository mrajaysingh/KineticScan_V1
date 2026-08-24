import React, { useState } from 'react';
import { ScanHistoryRecord, ScoreTrendPoint, ThemeMode } from '../types';
import { 
  MOCK_HISTORY_RECORDS, 
  MOCK_TREND_POINTS_6M, 
  MOCK_TREND_POINTS_1Y 
} from '../data/mockData';
import { 
  TrendingUp, 
  Globe, 
  Plus, 
  ArrowUpRight, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';

interface HistoryViewProps {
  theme: ThemeMode;
  onViewReport: (scanId: string, target: string) => void;
  onLaunchScan: (target: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  theme,
  onViewReport,
  onLaunchScan,
}) => {
  const isDark = theme === 'dark';
  const [timeRange, setTimeRange] = useState<'6M' | '1Y'>('6M');
  const [selectedTarget, setSelectedTarget] = useState<string>('example.com');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [hoveredPoint, setHoveredPoint] = useState<ScoreTrendPoint | null>(null);

  const trendData = timeRange === '6M' ? MOCK_TREND_POINTS_6M : MOCK_TREND_POINTS_1Y;

  const filteredHistory = MOCK_HISTORY_RECORDS.filter((rec) => {
    const matchesTarget = selectedTarget === 'ALL' || rec.target === selectedTarget;
    const matchesStatus = statusFilter === 'ALL' || rec.status.toUpperCase() === statusFilter.toUpperCase();
    return matchesTarget && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'border-[#E2FF31]/40 text-[#E2FF31] bg-[#E2FF31]/10';
      case 'Review':
        return 'border-amber-400/40 text-amber-400 bg-amber-400/10';
      case 'Partial':
        return 'border-inherit text-inherit opacity-60';
      default:
        return 'border-sky-400/40 text-sky-400 bg-sky-400/10';
    }
  };

  const getGradeBadge = (grade: string) => {
    if (grade.startsWith('A')) return 'border-[#E2FF31]/40 text-[#E2FF31] bg-[#E2FF31]/10';
    if (grade.startsWith('B')) return 'border-sky-400/40 text-sky-400 bg-sky-400/10';
    if (grade.startsWith('C')) return 'border-amber-400/40 text-amber-400 bg-amber-400/10';
    return 'border-rose-500/40 text-rose-500 bg-rose-500/10';
  };

  return (
    <div id="history-view-container" className="p-6 sm:p-12 max-w-7xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className={`p-8 border flex flex-col md:flex-row md:items-end justify-between gap-6 ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40">
              CHRONICLE / AUDIT LOG
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 border border-[#E2FF31]/40 text-[#E2FF31] uppercase">
              ACTIVE RECORD
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl uppercase tracking-tight">
            {selectedTarget}
          </h1>
          <p className="text-xs font-mono opacity-50 mt-1">
            Historical security score progression &amp; compliance ledger
          </p>
        </div>

        {/* Target Switcher & Scan CTA */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono opacity-50">TARGET:</span>
            <select
              id="history-target-selector"
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className={`px-3 py-1.5 text-xs font-mono font-bold border outline-hidden ${
                isDark 
                  ? 'bg-[#0A0A0A] border-[#F5F5F0]/20 text-[#F5F5F0]' 
                  : 'bg-slate-50 border-[#0A0A0A]/20 text-[#0A0A0A]'
              }`}
            >
              <option value="example.com">example.com</option>
              <option value="core-api-prod">core-api-prod</option>
              <option value="ALL">All Targets</option>
            </select>
          </div>

          <button
            id="launch-new-scan-history-button"
            onClick={() => onLaunchScan(selectedTarget === 'ALL' ? 'example.com' : selectedTarget)}
            className={`px-5 py-2 text-xs font-bold font-mono tracking-[0.15em] uppercase flex items-center gap-2 transition-all ${
              isDark
                ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>SCAN DOMAIN</span>
          </button>
        </div>
      </div>

      {/* Top Grid: Trend Chart & Current Score Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Security Score Trend Chart Card */}
        <div 
          id="security-score-trend-card"
          className={`lg:col-span-8 p-8 border flex flex-col justify-between ${
            isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
          }`}
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block">
                  01. PROGRESSION
                </span>
                <h2 className="font-display text-2xl uppercase tracking-wide">
                  SECURITY SCORE TREND
                </h2>
              </div>

              {/* Timeframe switcher */}
              <div className="flex items-center gap-1">
                {['6M', '1Y'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTimeRange(t as '6M' | '1Y')}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase transition-all border ${
                      timeRange === t
                        ? isDark
                          ? 'bg-[#E2FF31] text-black border-[#E2FF31]'
                          : 'bg-[#0A0A0A] text-[#F5F5F0] border-[#0A0A0A]'
                        : isDark
                          ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 opacity-60 hover:opacity-100'
                          : 'bg-slate-100 border-[#0A0A0A]/15 opacity-60 hover:opacity-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Interactive Bar Chart */}
            <div className="h-56 flex items-end justify-between gap-4 pt-6 pb-2 px-2 border-b border-inherit">
              {trendData.map((item, index) => {
                const heightPercent = (item.score / 100) * 100;
                const isHighest = item.score >= 90;

                return (
                  <div
                    key={index}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer relative"
                    onMouseEnter={() => setHoveredPoint(item)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 px-2 py-1 bg-black text-[#E2FF31] border border-[#E2FF31]/30 text-[10px] font-mono whitespace-nowrap pointer-events-none shadow-lg z-20">
                      {item.month}: {item.score}/100 ({item.grade})
                    </div>

                    <div className="w-full max-w-[40px] bg-[#0A0A0A] border border-[#F5F5F0]/10 h-full flex items-end overflow-hidden">
                      <div
                        className={`w-full transition-all duration-500 group-hover:brightness-125 ${
                          isHighest
                            ? 'bg-[#E2FF31]'
                            : item.score >= 75
                              ? 'bg-amber-400'
                              : 'bg-rose-500'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono opacity-50 group-hover:text-[#E2FF31] transition-colors">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-inherit flex items-center justify-between text-xs font-mono opacity-60">
            <span className="flex items-center gap-1.5 text-[#E2FF31] font-bold">
              <TrendingUp className="w-4 h-4" />
              <span>+36 PTS POSTURE ADVANCE</span>
            </span>
            <span>TARGET BASELINE: 90.0</span>
          </div>
        </div>

        {/* Current Score / Posture Bento Card */}
        <div 
          id="current-posture-card"
          className={`lg:col-span-4 p-8 border flex flex-col justify-between ${
            isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
          }`}
        >
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block mb-2">
              02. CURRENT POSTURE
            </span>

            <div className="flex items-baseline gap-3 my-4">
              <span className="font-display text-7xl text-[#E2FF31]">
                96
              </span>
              <span className="font-mono text-xs opacity-50">/ 100</span>
              <span className="px-2 py-0.5 border border-[#E2FF31]/40 text-[#E2FF31] text-xs font-mono font-bold flex items-center gap-1 ml-auto">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +4
              </span>
            </div>

            <div className={`p-4 border mt-4 space-y-2 ${
              isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
            }`}>
              <div className="flex items-center gap-2 text-xs font-bold text-[#E2FF31] uppercase font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Grade A+ • Fully Resilient</span>
              </div>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                Zero critical vulnerabilities detected. All web services comply with OWASP ASVS Level 2 standards.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-inherit flex items-center justify-between text-xs opacity-50 font-mono">
            <span>LAST SCAN: 2H AGO</span>
            <span>POLICY: ENFORCED</span>
          </div>
        </div>
      </div>

      {/* Historical Scan Records Table */}
      <div 
        id="scan-history-table-card"
        className={`border overflow-hidden ${
          isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
        }`}
      >
        {/* Toolbar */}
        <div className="p-6 border-b border-inherit flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl uppercase tracking-wide">
              HISTORICAL SNAPSHOTS
            </h3>
            <p className="text-xs font-mono opacity-50 mt-0.5">
              Audit trails and execution snapshots for compliance tracking
            </p>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1">
            {['ALL', 'COMPLETED', 'REVIEW', 'PARTIAL'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors border ${
                  statusFilter === st
                    ? isDark
                      ? 'bg-[#E2FF31] text-black border-[#E2FF31]'
                      : 'bg-[#0A0A0A] text-[#F5F5F0] border-[#0A0A0A]'
                    : isDark
                      ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 opacity-60 hover:opacity-100'
                      : 'bg-slate-100 border-[#0A0A0A]/15 opacity-60 hover:opacity-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className={`border-b opacity-60 ${
              isDark ? 'bg-[#0F0F0F] border-[#F5F5F0]/10' : 'bg-slate-100 border-[#0A0A0A]/10'
            }`}>
              <tr>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">DATE &amp; TIME</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">SCAN ID</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">TARGET</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">STATUS</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">GRADE</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">SCORE</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-inherit">
              {filteredHistory.map((rec) => (
                <tr key={rec.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-4 px-6 opacity-60 whitespace-nowrap">
                    {rec.date}
                  </td>
                  <td className="py-4 px-6 font-bold text-[#E2FF31] whitespace-nowrap">
                    {rec.scanId}
                  </td>
                  <td className="py-4 px-6 font-bold whitespace-nowrap">
                    {rec.target}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(rec.status)}`}>
                      {rec.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${getGradeBadge(rec.grade)}`}>
                      {rec.grade}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-bold text-sm whitespace-nowrap">
                    {rec.score}/100
                  </td>
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <button
                      id={`view-report-history-${rec.id}`}
                      onClick={() => onViewReport(rec.scanId, rec.target)}
                      className={`px-3 py-1 text-xs font-mono font-bold tracking-wider uppercase transition-colors inline-flex items-center gap-1 border ${
                        isDark 
                          ? 'bg-[#0A0A0A] text-[#F5F5F0] border-[#F5F5F0]/20 hover:border-[#E2FF31]' 
                          : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/20 hover:border-[#0A0A0A]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>REPORT</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
