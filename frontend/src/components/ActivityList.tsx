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
      ? 'border-b2g-border bg-b2g-bg text-b2g'
      : 'border-b2b-border bg-b2b-bg text-b2b';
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
          ? 'bg-visited-soft text-visited'
          : 'bg-pending-soft text-pending'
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
        className="rounded-[10px] border border-border bg-surface p-4 space-y-3"
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 gap-3 items-center py-2.5 border-b border-subtle last:border-b-0"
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
        className="rounded-[10px] border border-danger-border bg-surface p-8 text-center space-y-3"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-danger-bg text-danger">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            Gagal Memuat Data Kunjungan
          </h3>
          <p className="text-sm text-secondary max-w-md mx-auto">{error}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-[6px] bg-primary px-4 py-2 text-sm font-semibold text-surface hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-[10px] border border-dashed border-border-strong bg-surface p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-secondary">
          <FolderSearch className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            {hasActiveFilters
              ? 'Tidak Ada Kunjungan yang Cocok'
              : 'Belum Ada Rencana Kunjungan'}
          </h3>
          <p className="text-sm text-secondary max-w-md mx-auto">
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
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-muted px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Semua Filter
            </button>
          )}
          {onOpenCreate && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-primary px-4 py-2 text-sm font-semibold text-surface hover:bg-primary-hover"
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
    <div className="rounded-[10px] border border-border bg-surface overflow-hidden">
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <th className="py-3 px-4">Entitas</th>
              <th className="py-3 px-3">Segmen</th>
              <th className="py-3 px-3">Wilayah</th>
              <th className="py-3 px-3">Tanggal</th>
              <th className="py-3 px-3">Sales</th>
              <th className="py-3 px-3">Status</th>
              {onSelectActivity && <th className="py-3 px-4 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle text-sm">
            {activities.map((item, idx) => (
              <tr
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 10) * 28}ms` }}
                className="animate-row-enter transition-colors hover:bg-surface-muted"
              >
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-ink">{item.entityName}</div>
                  <div className="mt-0.5 text-xs text-secondary flex items-center gap-1.5">
                    <Building2 className="h-3 w-3 text-muted" aria-hidden="true" />
                    <span>{item.entityType}</span>
                  </div>
                </td>
                <td className="py-3.5 px-3">
                  <SegmentBadge segment={item.segment} />
                </td>
                <td className="py-3.5 px-3 text-ink-soft">{item.region}</td>
                <td className="py-3.5 px-3 font-mono-data text-xs text-ink">
                  {item.visitDate}
                </td>
                <td className="py-3.5 px-3 text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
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
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

      <div className="lg:hidden divide-y divide-subtle">
        {activities.map((item) => (
          <article key={item.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-ink">{item.entityName}</h3>
                <p className="text-xs text-secondary">{item.entityType}</p>
              </div>
              <SegmentBadge segment={item.segment} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-secondary">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span>{item.region}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono-data text-ink">
                <Calendar className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span>{item.visitDate}</span>
              </div>
              <div className="col-span-2 flex items-center gap-1.5 text-ink">
                <User className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span>Sales: {item.salesName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <StatusBadge status={item.status} />
              {onSelectActivity && (
                <button
                  type="button"
                  onClick={() => onSelectActivity(item)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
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
