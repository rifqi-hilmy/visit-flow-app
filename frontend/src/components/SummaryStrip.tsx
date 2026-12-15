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
      <div className="md:col-span-5 rounded-[10px] border border-[#dedad0] bg-white p-4 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#545861]">
              Total Rencana {hasActiveFilters ? '(Terfilter)' : ''}
            </p>
            <p className="mt-1 font-mono-data text-3xl font-semibold text-[#17191c]">
              {loading ? '—' : summary.total}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#efede6] text-[#0e5a56]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#545861]">
            <span>Progres realisasi</span>
            <span className="font-mono-data font-medium text-[#17191c]">
              {loading ? '—' : `${completionPct}%`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#efede6]">
            <div
              className="h-full bg-[#0e5a56] transition-all duration-300"
              style={{ width: `${loading ? 0 : completionPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="md:col-span-3 rounded-[10px] border border-[#cde8dc] bg-[#f4fbf7] p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f7b55]">
            VISITED
          </p>
          <p className="mt-1 font-mono-data text-2xl font-semibold text-[#0c593e]">
            {loading ? '—' : summary.visited}
          </p>
          <p className="mt-0.5 text-xs text-[#2b6c53]">Sudah dikunjungi</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#dff3e9] text-[#0f7b55]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      <div className="md:col-span-4 rounded-[10px] border border-[#f2dcba] bg-[#fffaf0] p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#b45309]">
            NOT_VISITED
          </p>
          <p className="mt-1 font-mono-data text-2xl font-semibold text-[#92400e]">
            {loading ? '—' : summary.notVisited}
          </p>
          <p className="mt-0.5 text-xs text-[#9a5c1d]">Menunggu kunjungan</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#fdeccd] text-[#b45309]">
          <Clock3 className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
