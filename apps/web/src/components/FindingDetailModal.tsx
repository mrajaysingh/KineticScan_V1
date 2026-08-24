"use client";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";

interface FindingDetailModalProps {
  finding: any;
  onClose: () => void;
}

export function FindingDetailModal({ finding, onClose }: FindingDetailModalProps) {
  if (!finding) return null;

  return (
    <Dialog open={!!finding} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-[#111111] border-white/10 text-white shadow-2xl">
        <DialogHeader className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-3 mb-2">
            <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
              finding.finding.severity === 'CRITICAL' ? 'border-rose-500/40 text-rose-500 bg-rose-500/10' :
              finding.finding.severity === 'HIGH' ? 'border-orange-500/40 text-orange-500 bg-orange-500/10' :
              finding.finding.severity === 'MEDIUM' ? 'border-amber-400/40 text-amber-400 bg-amber-400/10' :
              'border-[#9D7AFF]/40 text-[#9D7AFF] bg-[#9D7AFF]/10'
            }`}>
              {finding.finding.severity}
            </span>
            <span className="text-[10px] font-mono tracking-widest text-white/50 uppercase">
              {finding.finding.category}
            </span>
          </div>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight">
            {finding.finding.title}
          </DialogTitle>
          <DialogDescription className="text-white/70 font-mono text-xs">
            {finding.finding.rule_id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4 font-sans text-sm">
          <div>
            <h4 className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#9D7AFF] uppercase mb-2">Description</h4>
            <p className="text-white/80 leading-relaxed">{finding.finding.description}</p>
          </div>

          <div>
            <h4 className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#9D7AFF] uppercase mb-2">Business Impact</h4>
            <p className="text-white/80 leading-relaxed">{finding.finding.impact}</p>
          </div>

          <div className="bg-[#050505] border border-white/10 p-4 relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#9D7AFF]" />
            <h4 className="text-[10px] font-mono font-bold tracking-[0.2em] text-white/60 uppercase mb-2">Remediation Guidance</h4>
            <p className="text-white leading-relaxed">{finding.finding.recommendation}</p>
          </div>

          {finding.evidence && (
            <div>
              <h4 className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#9D7AFF] uppercase mb-2">Raw Evidence Vector</h4>
              <div className="bg-[#050505] p-3 border border-white/5 font-mono text-[10px] text-white/60 overflow-x-auto whitespace-pre-wrap">
                {finding.evidence}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
