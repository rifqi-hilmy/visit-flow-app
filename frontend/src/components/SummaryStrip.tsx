import { CheckCircle2, Clock3, Layers } from 'lucide-react';
import type { ActivitySummary } from '../types/visit';

interface SummaryStripProps {
  summary: ActivitySummary;
  loading: boolean;
  hasActiveFilters: boolean;
}

export function SummaryStrip({ summary, loading, hasActiveFilters }: SummaryStripProps) {
  const completionPct =
    summary.total > 0 ? Math.round((summary.visited / summary.total) * 100) : 0;

  return (
    <section
      aria-label="Ringkasan kunjungan"
      className="grid grid-cols-1 md:grid-cols-12 gap-3"
    >
      <div className="md:col-span-5 rounded-[10px] border border-border bg-surface p-4 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Total Rencana {hasActiveFilters ? '(Terfilter)' : ''}
            </p>
            <p className="mt-1 font-mono-data text-3xl font-semibold text-ink">
              {loading ? '—' : summary.total}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-subtle text-primary">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-secondary">
            <span>Progres realisasi</span>
            <span className="font-mono-data font-medium text-ink">
              {loading ? '—' : `${completionPct}%`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${loading ? 0 : completionPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="md:col-span-3 rounded-[10px] border border-visited-border bg-visited-bg p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-visited">
            VISITED
          </p>
          <p className="mt-1 font-mono-data text-2xl font-semibold text-visited-dark">
            {loading ? '—' : summary.visited}
          </p>
          <p className="mt-0.5 text-xs text-visited-sub">Sudah dikunjungi</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-visited-tint text-visited">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      <div className="md:col-span-4 rounded-[10px] border border-pending-border bg-pending-bg p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-pending">
            NOT_VISITED
          </p>
          <p className="mt-1 font-mono-data text-2xl font-semibold text-pending-dark">
            {loading ? '—' : summary.notVisited}
          </p>
          <p className="mt-0.5 text-xs text-pending-sub">Menunggu kunjungan</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-pending-tint text-pending">
          <Clock3 className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
