import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, LogOut, MapPin, Plus, UserCheck } from 'lucide-react';
import { ApiError, fetchActivities } from '../api/client';
import { ActivityList } from '../components/ActivityList';
import { CreatePlanModal } from '../components/CreatePlanModal';
import { FilterBar } from '../components/FilterBar';
import { SummaryStrip } from '../components/SummaryStrip';
import { VisitActionModal } from '../components/VisitActionModal';
import { useAuth } from '../context/AuthContext';
import type { ActivityFilters, ActivitySummary, VisitActivity } from '../types/visit';

const INITIAL_FILTERS: ActivityFilters = {
  segment: '',
  status: '',
  from: '',
  to: '',
  search: '',
};

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState<ActivityFilters>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [activities, setActivities] = useState<VisitActivity[]>([]);
  const [summary, setSummary] = useState<ActivitySummary>({
    total: 0,
    visited: 0,
    notVisited: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<VisitActivity | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const dateRangeError =
    filters.from && filters.to && filters.from > filters.to
      ? 'Tanggal mulai tidak boleh melebihi tanggal akhir.'
      : null;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadActivities = useCallback(async () => {
    if (dateRangeError) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetchActivities({
        segment: filters.segment,
        status: filters.status,
        from: filters.from,
        to: filters.to,
        search: debouncedSearch,
      });
      setActivities(res.data);
      setSummary(res.summary);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengambil data rencana kunjungan dari server.',
      );
    } finally {
      setLoading(false);
    }
  }, [
    dateRangeError,
    debouncedSearch,
    filters.from,
    filters.segment,
    filters.status,
    filters.to,
  ]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const hasActiveFilters = Boolean(
    filters.segment || filters.status || filters.from || filters.to || filters.search.trim(),
  );

  function handleCreated(created: VisitActivity) {
    setShowCreateModal(false);
    setToast(`Rencana kunjungan ke ${created.entityName} (${created.salesName}) disimpan.`);
    loadActivities();
  }

  function handleUpdated(updated: VisitActivity) {
    setSelectedActivity(null);
    setToast(
      `Status ${updated.entityName} diubah menjadi ${updated.status} oleh ${updated.salesName}.`,
    );
    loadActivities();
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-primary text-surface">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-ink">
                Visit Flow
              </h1>
              <p className="text-xs text-secondary">
                Monitoring &amp; Rencana Kunjungan Lapangan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {user && (
              <div className="hidden sm:flex items-center gap-2 rounded-[6px] border border-border bg-surface-muted px-3 py-1.5 text-xs">
                <UserCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="font-semibold text-ink">{user.name}</span>
                <span className="font-mono-data text-[10px] rounded bg-subtle px-1.5 py-0.5 text-secondary">
                  {user.role}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Rencana</span>
            </button>

            <button
              type="button"
              onClick={logout}
              aria-label="Keluar dari akun"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-5">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-[8px] border border-toast-border bg-toast-bg px-4 py-2.5 text-sm text-toast-dark"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-toast" aria-hidden="true" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-semibold hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        <SummaryStrip
          summary={summary}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
        />

        <FilterBar
          filters={filters}
          dateRangeError={dateRangeError}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        <ActivityList
          activities={activities}
          loading={loading}
          error={error}
          hasActiveFilters={hasActiveFilters}
          onRetry={loadActivities}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
          onOpenCreate={() => setShowCreateModal(true)}
          onSelectActivity={setSelectedActivity}
        />
      </main>

      {showCreateModal && (
        <CreatePlanModal
          defaultSalesName={user?.name ?? ''}
          onClose={() => setShowCreateModal(false)}
          onCreated={handleCreated}
        />
      )}

      {selectedActivity && (
        <VisitActionModal
          activity={selectedActivity}
          defaultSalesName={user?.name ?? ''}
          onClose={() => setSelectedActivity(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
