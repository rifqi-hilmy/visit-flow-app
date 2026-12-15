import { LogOut, MapPin, UserCheck } from 'lucide-react';
import { LoginPage } from './components/LoginPage';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppShell() {
  const { user, authLoading, logout } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f6f5f0] flex items-center justify-center p-4">
        <div className="rounded-[10px] border border-[#dedad0] bg-white px-6 py-4 text-sm font-medium text-[#545861]">
          Memverifikasi sesi Visit Flow...
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#17191c]">
      <header className="border-b border-[#dedad0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#0e5a56] text-white">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">Visit Flow</h1>
              <p className="text-xs text-[#545861]">Sesi Terautentikasi Aktif</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-[6px] border border-[#dedad0] bg-[#faf9f5] px-3 py-1.5 text-xs">
              <UserCheck className="h-3.5 w-3.5 text-[#0e5a56]" aria-hidden="true" />
              <span className="font-semibold">{user.name}</span>
              <span className="font-mono-data text-[10px] rounded bg-[#efede6] px-1.5 py-0.5 text-[#545861]">
                {user.role}
              </span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dedad0] bg-white px-3 py-2 text-xs font-medium text-[#545861] hover:bg-[#efede6] hover:text-[#17191c]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="rounded-[10px] border border-[#dedad0] bg-white p-6 text-sm text-[#545861]">
          Login berhasil sebagai <strong className="text-[#17191c]">{user.name}</strong>. Daftar
          rencana kunjungan dan filter akan ditambahkan pada Tahap 4.
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
