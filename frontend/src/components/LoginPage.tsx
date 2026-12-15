import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  KeyRound,
  Lock,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = [
  {
    label: "Sales — Bandung/Area",
    name: "Andi Pratama",
    email: "andi.sales@visitflow.test",
    password: "password123",
  },
  {
    label: "Sales — Jakarta/Area",
    name: "Siti Rahma",
    email: "siti.sales@visitflow.test",
    password: "password123",
  },
  {
    label: "Koordinator Lapangan",
    name: "Budi Santoso",
    email: "budi.koor@visitflow.test",
    password: "password123",
  },
];

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Tidak dapat terhubung ke server API.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-between">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-6 space-y-6 pt-2">
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-medium text-primary">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>FIELD OPERATIONS PROTOTYPE</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink">
              Visit Flow
            </h1>
            <p className="text-base text-secondary leading-relaxed max-w-md">
              Sistem rencana dan pencatatan realisasi kunjungan lapangan.
            </p>
          </div>

          <div className="rounded-[10px] border border-border bg-subtle/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink">
                <KeyRound
                  className="h-3.5 w-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>Petunjuk Akun Demo</span>
              </div>
              <span className="font-mono-data text-[11px] text-secondary">
                Pass: password123
              </span>
            </div>

            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email, acc.password)}
                  className="w-full text-left rounded-[6px] border border-border bg-surface px-3 py-2.5 transition-colors hover:border-primary hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink flex items-center gap-1.5">
                      <UserCheck
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                      {acc.name}
                    </span>
                    <span className="text-[11px] font-medium text-primary">
                      Isi Otomatis
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
                    <span className="font-mono-data">{acc.email}</span>
                    <span>{acc.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 lg:mt-4">
          <div className="rounded-[12px] border border-border bg-surface p-6 md:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 pb-5 border-b border-subtle">
              <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-primary text-surface">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  Masuk ke Workspace
                </h2>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-dark"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-ink"
                >
                  Email Akun
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@visitflow.test"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-ink"
                >
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-[6px] bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>
                  {submitting ? "Memverifikasi..." : "Masuk ke Visit Flow"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-subtle flex items-center gap-2 text-xs text-secondary">
              <ShieldCheck
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>
                Data kunjungan menggunakan data seed fiktif untuk simulasi
                operasional.
              </span>
            </div>
          </div>
        </section>
      </div>

      <footer className="border-t border-border bg-surface/60 py-3 px-4 text-center text-xs text-secondary">
        Visit Flow Prototype — Data Fiktif &amp; Autentikasi Terproteksi
      </footer>
    </div>
  );
}
