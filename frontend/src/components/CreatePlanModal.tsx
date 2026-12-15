import { useEffect, useState, type FormEvent } from 'react';
import { History, Search, X } from 'lucide-react';
import { ApiError, createActivity, fetchEntities } from '../api/client';
import type { EntityOption, Segment, VisitActivity } from '../types/visit';

interface CreatePlanModalProps {
  defaultSalesName: string;
  onClose: () => void;
  onCreated: (created: VisitActivity) => void;
}

export function CreatePlanModal({
  defaultSalesName,
  onClose,
  onCreated,
}: CreatePlanModalProps) {
  const [segment, setSegment] = useState<Segment>('B2G');
  const [filterBySegment, setFilterBySegment] = useState<boolean>(false);
  const [entitySearch, setEntitySearch] = useState('');
  const [entities, setEntities] = useState<EntityOption[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(true);
  const [entitiesError, setEntitiesError] = useState<string | null>(null);

  const [entityId, setEntityId] = useState('');
  const [visitDate, setVisitDate] = useState('2026-03-20');
  const [salesName, setSalesName] = useState(defaultSalesName);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingEntities(true);
      setEntitiesError(null);
      fetchEntities({
        segment: filterBySegment ? segment : '',
        search: entitySearch,
      })
        .then((res) => {
          setEntities(res.data);
          setEntityId((prev) =>
            res.data.some((item) => item.id === prev) ? prev : (res.data[0]?.id ?? ''),
          );
        })
        .catch((err) => {
          setEntitiesError(
            err instanceof ApiError ? err.message : 'Gagal memuat daftar entitas.',
          );
        })
        .finally(() => setLoadingEntities(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [entitySearch, filterBySegment, segment]);

  function handleSelectEntity(nextId: string) {
    setEntityId(nextId);
    const chosen = entities.find((e) => e.id === nextId);
    if (chosen) {
      setSegment(chosen.segment);
    }
    setFieldErrors((prev) => ({ ...prev, entityId: '' }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (!entityId) nextErrors.entityId = 'Pilih entitas tujuan terlebih dahulu.';
    if (!visitDate) nextErrors.visitDate = 'Tanggal kunjungan wajib diisi.';
    if (salesName.trim().length < 2) {
      nextErrors.salesName = 'Nama Sales wajib diisi (minimal 2 karakter).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await createActivity({
        entityId,
        segment,
        visitDate,
        salesName: salesName.trim(),
      });
      onCreated(res.data);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.details) {
          const mapped: Record<string, string> = {};
          for (const [k, msgs] of Object.entries(err.details)) {
            if (msgs[0]) mapped[k] = msgs[0];
          }
          setFieldErrors(mapped);
        }
      } else {
        setFormError('Gagal menyimpan rencana kunjungan.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const selectedEntity = entities.find((e) => e.id === entityId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
    >
      <div className="w-full max-w-lg rounded-[12px] border border-border bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-subtle px-5 py-4">
          <div>
            <h2 id="create-modal-title" className="text-base font-bold text-ink">
              Tambah Rencana Kunjungan
            </h2>
            <p className="text-xs text-secondary">
              Jadwalkan kunjungan baru untuk tim sales lapangan
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            onClick={onClose}
            className="rounded-[6px] p-1.5 text-secondary hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-[6px] border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-dark"
            >
              {formError}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="entity-search" className="text-sm font-medium text-ink">
                Cari &amp; Pilih Entitas <span className="text-danger">*</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterBySegment}
                  onChange={(e) => setFilterBySegment(e.target.checked)}
                  className="accent-primary"
                />
                Filter sesuai segmen ({segment})
              </label>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="entity-search"
                type="text"
                value={entitySearch}
                onChange={(e) => setEntitySearch(e.target.value)}
                placeholder="Ketik nama entitas (mis: Melati, Sinar, Arsip)..."
                className="w-full rounded-[6px] border border-border bg-surface-muted pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>

            {entitiesError ? (
              <p className="text-xs text-danger">{entitiesError}</p>
            ) : (
              <select
                id="create-entity"
                aria-label="Pilih Entitas"
                value={entityId}
                disabled={loadingEntities || entities.length === 0}
                onChange={(e) => handleSelectEntity(e.target.value)}
                className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-subtle"
              >
                {loadingEntities && <option value="">Memuat entitas...</option>}
                {!loadingEntities && entities.length === 0 && (
                  <option value="">Tidak ada entitas ditemukan</option>
                )}
                {!loadingEntities &&
                  entities.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.displayLabel} • {ent.region} [{ent.segment}]
                      {ent.source === 'HISTORY_FALLBACK' ? ' (Riwayat)' : ''}
                    </option>
                  ))}
              </select>
            )}

            {selectedEntity?.source === 'HISTORY_FALLBACK' && (
              <p className="inline-flex items-center gap-1.5 text-xs text-primary">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Diambil otomatis dari riwayat kunjungan (fallback master data).
              </p>
            )}

            {fieldErrors.entityId && (
              <p className="text-xs text-danger">{fieldErrors.entityId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="create-segment" className="block text-sm font-medium text-ink">
                Segmen <span className="text-danger">*</span>
              </label>
              <select
                id="create-segment"
                value={segment}
                onChange={(e) => setSegment(e.target.value as Segment)}
                className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              >
                <option value="B2G">B2G</option>
                <option value="B2B">B2B</option>
              </select>
              {fieldErrors.segment && (
                <p className="text-xs text-danger">{fieldErrors.segment}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="create-date" className="block text-sm font-medium text-ink">
                Tanggal Kunjungan <span className="text-danger">*</span>
              </label>
              <input
                id="create-date"
                type="date"
                value={visitDate}
                onChange={(e) => {
                  setVisitDate(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, visitDate: '' }));
                }}
                className="w-full font-mono-data rounded-[6px] border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
              {fieldErrors.visitDate && (
                <p className="text-xs text-danger">{fieldErrors.visitDate}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="create-sales" className="block text-sm font-medium text-ink">
              Nama Sales Bertugas <span className="text-danger">*</span>
            </label>
            <input
              id="create-sales"
              type="text"
              value={salesName}
              onChange={(e) => {
                setSalesName(e.target.value);
                setFieldErrors((prev) => ({ ...prev, salesName: '' }));
              }}
              placeholder="Nama sales lapangan"
              className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
            {fieldErrors.salesName && (
              <p className="text-xs text-danger">{fieldErrors.salesName}</p>
            )}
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
              {submitting ? 'Menyimpan...' : 'Simpan Rencana'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
