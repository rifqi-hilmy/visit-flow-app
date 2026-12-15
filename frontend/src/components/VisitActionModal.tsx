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
  const [status, setStatus] = useState<VisitStatus>(
    activity.status === 'NOT_VISITED' ? 'VISITED' : 'NOT_VISITED',
  );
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191c]/45 p-4"
    >
      <div className="w-full max-w-md rounded-[12px] border border-[#dedad0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#efede6] px-5 py-4">
          <div>
            <h2 id="visit-action-title" className="text-base font-bold text-[#17191c]">
              Catat Hasil Kunjungan
            </h2>
            <p className="text-xs text-[#545861]">{activity.entityName}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            onClick={onClose}
            className="rounded-[6px] p-1.5 text-[#545861] hover:bg-[#efede6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#991b1b]"
            >
              {error}
            </div>
          )}

          <div className="rounded-[8px] border border-[#efede6] bg-[#faf9f5] px-3.5 py-2.5 text-xs text-[#545861] flex flex-wrap items-center justify-between gap-2">
            <span>
              {activity.entityType} • {activity.region}
            </span>
            <span className="font-mono-data font-medium text-[#17191c]">
              {activity.visitDate}
            </span>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[#17191c]">
              Status Kunjungan
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStatus('VISITED')}
                className={`flex items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  status === 'VISITED'
                    ? 'border-[#0f7b55] bg-[#e5f5ed] text-[#0c593e]'
                    : 'border-[#dedad0] bg-white text-[#545861] hover:bg-[#faf9f5]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                VISITED
              </button>
              <button
                type="button"
                onClick={() => setStatus('NOT_VISITED')}
                className={`flex items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  status === 'NOT_VISITED'
                    ? 'border-[#b45309] bg-[#fef3c7] text-[#92400e]'
                    : 'border-[#dedad0] bg-white text-[#545861] hover:bg-[#faf9f5]'
                }`}
              >
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                NOT_VISITED
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="action-sales" className="block text-sm font-medium text-[#17191c]">
              Nama Sales yang Melakukan Kunjungan
            </label>
            <input
              id="action-sales"
              type="text"
              value={salesName}
              onChange={(e) => setSalesName(e.target.value)}
              placeholder="Masukkan nama sales"
              className="w-full rounded-[6px] border border-[#dedad0] bg-white px-3 py-2 text-sm text-[#17191c] focus:border-[#0e5a56] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#efede6]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[6px] border border-[#dedad0] bg-white px-4 py-2 text-sm font-medium text-[#17191c] hover:bg-[#efede6]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-[6px] bg-[#0e5a56] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a4643] disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
