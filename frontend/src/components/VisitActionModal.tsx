import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock3, X } from 'lucide-react';
import { ApiError, updateActivityStatus } from '../api/client';
import type { VisitActivity, VisitStatus } from '../types/visit';

interface VisitActionModalProps {
  activity: VisitActivity;
  defaultSalesName: string;
  onClose: () => void;
  onUpdated: (updated: VisitActivity) => void;
}

export function VisitActionModal({
  activity,
  defaultSalesName,
  onClose,
  onUpdated,
}: VisitActionModalProps) {
  const [status, setStatus] = useState<VisitStatus>(activity.status);
  const [salesName, setSalesName] = useState(activity.salesName || defaultSalesName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (salesName.trim().length < 2) {
      setError('Nama Sales minimal 2 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateActivityStatus(activity.id, {
        status,
        salesName: salesName.trim(),
      });
      onUpdated(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Gagal memperbarui status kunjungan.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-action-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
    >
      <div className="w-full max-w-md rounded-[12px] border border-border bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-subtle px-5 py-4">
          <div>
            <h2 id="visit-action-title" className="text-base font-bold text-ink">
              Catat Hasil Kunjungan
            </h2>
            <p className="text-xs text-secondary">{activity.entityName}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            onClick={onClose}
            className="rounded-[6px] p-1.5 text-secondary hover:bg-subtle"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-[6px] border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-dark"
            >
              {error}
            </div>
          )}

          <div className="rounded-[8px] border border-subtle bg-surface-muted px-3.5 py-2.5 text-xs text-secondary flex flex-wrap items-center justify-between gap-2">
            <span>
              {activity.entityType} • {activity.region}
            </span>
            <span className="font-mono-data font-medium text-ink">
              {activity.visitDate}
            </span>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-ink">
              Status Kunjungan
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={status === 'VISITED'}
                onClick={() => setStatus('VISITED')}
                className={`flex items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  status === 'VISITED'
                    ? 'border-visited bg-visited-soft text-visited-dark ring-2 ring-visited/20'
                    : 'border-border bg-surface text-secondary hover:bg-surface-muted'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                VISITED
              </button>
              <button
                type="button"
                aria-pressed={status === 'NOT_VISITED'}
                onClick={() => setStatus('NOT_VISITED')}
                className={`flex items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  status === 'NOT_VISITED'
                    ? 'border-pending bg-pending-soft text-pending-dark ring-2 ring-pending/20'
                    : 'border-border bg-surface text-secondary hover:bg-surface-muted'
                }`}
              >
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                NOT_VISITED
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="action-sales" className="block text-sm font-medium text-ink">
              Nama Sales yang Melakukan Kunjungan
            </label>
            <input
              id="action-sales"
              type="text"
              value={salesName}
              onChange={(e) => setSalesName(e.target.value)}
              placeholder="Masukkan nama sales"
              className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-subtle">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[6px] border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-[6px] bg-primary px-4 py-2 text-sm font-semibold text-surface hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
