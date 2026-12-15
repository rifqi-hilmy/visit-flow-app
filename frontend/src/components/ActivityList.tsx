import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardEdit,
  Clock3,
  FolderSearch,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  User,
} from 'lucide-react';
import type { VisitActivity } from '../types/visit';

interface ActivityListProps {
  activities: VisitActivity[];
  loading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
  onOpenCreate?: () => void;
  onSelectActivity?: (activity: VisitActivity) => void;
}

function SegmentBadge({ segment }: { segment: VisitActivity['segment'] }) {
  const styles =
    segment === 'B2G'
      ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
      : 'border-[#e5d5b5] bg-[#f8f2e4] text-[#7c5319]';
  return (
    <span
      className={`inline-flex items-center rounded-[5px] border px-2 py-0.5 font-mono-data text-[11px] font-semibold ${styles}`}
    >
      {segment}
    </span>
  );
}

function StatusBadge({ status }: { status: VisitActivity['status'] }) {
  const isVisited = status === 'VISITED';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-data text-[11px] font-semibold ${
        isVisited
          ? 'bg-[#e5f5ed] text-[#0f7b55]'
          : 'bg-[#fef3c7] text-[#b45309]'
      }`}
    >
      {isVisited ? (
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Clock3 className="h-3 w-3" aria-hidden="true" />
      )}
      {status}
    </span>
  );
}

export function ActivityList({
  activities,
  loading,
  error,
  hasActiveFilters,
  onRetry,
  onResetFilters,
  onOpenCreate,
  onSelectActivity,
}: ActivityListProps) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar rencana kunjungan"
        className="rounded-[10px] border border-[#dedad0] bg-white p-4 space-y-3"
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 gap-3 items-center py-2.5 border-b border-[#efede6] last:border-b-0"
          >
            <div className="col-span-4 h-4 rounded skeleton-shimmer" />
            <div className="col-span-2 h-4 rounded skeleton-shimmer" />
            <div className="col-span-2 h-4 rounded skeleton-shimmer" />
            <div className="col-span-2 h-4 rounded skeleton-shimmer" />
            <div className="col-span-2 h-7 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[10px] border border-[#fecaca] bg-white p-8 text-center space-y-3"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#fef2f2] text-[#b91c1c]">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[#17191c]">
            Gagal Memuat Data Kunjungan
          </h3>
          <p className="text-sm text-[#545861] max-w-md mx-auto">{error}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-[6px] bg-[#0e5a56] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a4643] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e5a56]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-[10px] border border-dashed border-[#cbc6b8] bg-white p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#efede6] text-[#545861]">
          <FolderSearch className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[#17191c]">
            {hasActiveFilters
              ? 'Tidak Ada Kunjungan yang Cocok'
              : 'Belum Ada Rencana Kunjungan'}
          </h3>
          <p className="text-sm text-[#545861] max-w-md mx-auto">
            {hasActiveFilters
              ? 'Coba ubah kata kunci pencarian, segmen, status, atau rentang tanggal yang dipilih.'
              : 'Mulai jadwalkan kunjungan tim lapangan ke entitas B2G atau B2B.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-4 py-2 text-sm font-medium text-[#17191c] hover:bg-[#efede6]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Semua Filter
            </button>
          )}
          {onOpenCreate && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#0e5a56] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a4643]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Rencana
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[10px] border border-[#dedad0] bg-white overflow-hidden">
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#dedad0] bg-[#faf9f5] text-[11px] font-semibold uppercase tracking-wider text-[#545861]">
              <th className="py-3 px-4">Entitas</th>
              <th className="py-3 px-3">Segmen</th>
              <th className="py-3 px-3">Wilayah</th>
              <th className="py-3 px-3">Tanggal</th>
              <th className="py-3 px-3">Sales</th>
              <th className="py-3 px-3">Status</th>
              {onSelectActivity && <th className="py-3 px-4 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efede6] text-sm">
            {activities.map((item, idx) => (
              <tr
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 10) * 28}ms` }}
                className="animate-row-enter transition-colors hover:bg-[#faf9f5]"
              >
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-[#17191c]">{item.entityName}</div>
                  <div className="mt-0.5 text-xs text-[#545861] flex items-center gap-1.5">
                    <Building2 className="h-3 w-3 text-[#8b8e94]" aria-hidden="true" />
                    <span>{item.entityType}</span>
                  </div>
                </td>
                <td className="py-3.5 px-3">
                  <SegmentBadge segment={item.segment} />
                </td>
                <td className="py-3.5 px-3 text-[#3a3d45]">{item.region}</td>
                <td className="py-3.5 px-3 font-mono-data text-xs text-[#17191c]">
                  {item.visitDate}
                </td>
                <td className="py-3.5 px-3 text-[#17191c]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-[#8b8e94]" aria-hidden="true" />
                    {item.salesName}
                  </span>
                </td>
                <td className="py-3.5 px-3">
                  <StatusBadge status={item.status} />
                </td>
                {onSelectActivity && (
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectActivity(item)}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dedad0] bg-white px-3 py-1.5 text-xs font-semibold text-[#17191c] transition-colors hover:border-[#0e5a56] hover:text-[#0e5a56] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e5a56]"
                    >
                      <ClipboardEdit className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.status === 'NOT_VISITED' ? 'Catat Kunjungan' : 'Ubah Status'}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden divide-y divide-[#efede6]">
        {activities.map((item) => (
          <article key={item.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-[#17191c]">{item.entityName}</h3>
                <p className="text-xs text-[#545861]">{item.entityType}</p>
              </div>
              <SegmentBadge segment={item.segment} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-[#545861]">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#8b8e94]" aria-hidden="true" />
                <span>{item.region}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono-data text-[#17191c]">
                <Calendar className="h-3.5 w-3.5 text-[#8b8e94]" aria-hidden="true" />
                <span>{item.visitDate}</span>
              </div>
              <div className="col-span-2 flex items-center gap-1.5 text-[#17191c]">
                <User className="h-3.5 w-3.5 text-[#8b8e94]" aria-hidden="true" />
                <span>Sales: {item.salesName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <StatusBadge status={item.status} />
              {onSelectActivity && (
                <button
                  type="button"
                  onClick={() => onSelectActivity(item)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-3 py-1.5 text-xs font-semibold text-[#17191c] hover:border-[#0e5a56] hover:text-[#0e5a56]"
                >
                  <ClipboardEdit className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.status === 'NOT_VISITED' ? 'Catat Kunjungan' : 'Ubah Status'}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
