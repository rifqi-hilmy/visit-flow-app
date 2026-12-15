import { RotateCcw, Search, X } from 'lucide-react';
import type { ActivityFilters, Segment, VisitStatus } from '../types/visit';

interface FilterBarProps {
  filters: ActivityFilters;
  dateRangeError: string | null;
  onChange: (next: ActivityFilters) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  dateRangeError,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasAnyFilter = Boolean(
    filters.segment || filters.status || filters.from || filters.to || filters.search.trim(),
  );

  return (
    <section
      aria-label="Filter dan pencarian kunjungan"
      className="rounded-[10px] border border-[#dedad0] bg-white p-4 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4 space-y-1">
          <label htmlFor="filter-search" className="block text-xs font-semibold text-[#545861]">
            Cari Nama Entitas
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8b8e94]"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Contoh: Melati, Sinar Jaya..."
              className="w-full rounded-[6px] border border-[#dedad0] bg-[#faf9f5] pl-9 pr-8 py-2 text-sm text-[#17191c] placeholder:text-[#8b8e94] focus:border-[#0e5a56] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0e5a56]/20"
            />
            {filters.search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => onChange({ ...filters, search: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8b8e94] hover:text-[#17191c]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label htmlFor="filter-segment" className="block text-xs font-semibold text-[#545861]">
            Segmen
          </label>
          <select
            id="filter-segment"
            value={filters.segment}
            onChange={(e) =>
              onChange({ ...filters, segment: e.target.value as '' | Segment })
            }
            className="w-full rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-3 py-2 text-sm text-[#17191c] focus:border-[#0e5a56] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0e5a56]/20"
          >
            <option value="">Semua Segmen</option>
            <option value="B2G">B2G</option>
            <option value="B2B">B2B</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label htmlFor="filter-status" className="block text-xs font-semibold text-[#545861]">
            Status Kunjungan
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) =>
              onChange({ ...filters, status: e.target.value as '' | VisitStatus })
            }
            className="w-full rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-3 py-2 text-sm text-[#17191c] focus:border-[#0e5a56] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0e5a56]/20"
          >
            <option value="">Semua Status</option>
            <option value="NOT_VISITED">NOT_VISITED</option>
            <option value="VISITED">VISITED</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label htmlFor="filter-from" className="block text-xs font-semibold text-[#545861]">
            Tanggal Mulai
          </label>
          <input
            id="filter-from"
            type="date"
            value={filters.from}
            onChange={(e) => onChange({ ...filters, from: e.target.value })}
            className="w-full font-mono-data rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-2.5 py-2 text-sm text-[#17191c] focus:border-[#0e5a56] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0e5a56]/20"
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label htmlFor="filter-to" className="block text-xs font-semibold text-[#545861]">
            Tanggal Akhir
          </label>
          <input
            id="filter-to"
            type="date"
            value={filters.to}
            onChange={(e) => onChange({ ...filters, to: e.target.value })}
            className="w-full font-mono-data rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-2.5 py-2 text-sm text-[#17191c] focus:border-[#0e5a56] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0e5a56]/20"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {dateRangeError ? (
          <p role="alert" className="text-xs font-medium text-[#b91c1c]">
            {dateRangeError}
          </p>
        ) : (
          <p className="text-xs text-[#545861]">
            Filter tanggal mencakup tanggal awal dan akhir secara inklusif.
          </p>
        )}

        {hasAnyFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-2.5 py-1 text-xs font-medium text-[#17191c] transition-colors hover:bg-[#efede6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e5a56]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset Filter
          </button>
        )}
      </div>
    </section>
  );
}
