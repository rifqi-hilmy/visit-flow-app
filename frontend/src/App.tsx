import { useEffect, useState } from 'react';
import { Activity, MapPin } from 'lucide-react';

export function App() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API error'))))
      .then((data) => {
        setApiStatus(data?.status === 'ok' ? 'ok' : 'error');
      })
      .catch(() => setApiStatus('error'));
  }, []);

  return (
    <main className="min-h-screen bg-[#f6f5f0] text-[#17191c] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[12px] border border-[#dedad0] bg-white p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#0e5a56] text-white">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Visit Flow</h1>
            <p className="text-xs text-[#545861]">Tahap 1 — Codebase Initialized</p>
          </div>
        </div>

        <div className="rounded-[8px] border border-[#efede6] bg-[#faf9f5] px-4 py-3 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-[#545861]">
            <Activity className="h-4 w-4 text-[#0e5a56]" aria-hidden="true" />
            Status Backend API
          </span>
          <span className="font-mono-data text-xs font-semibold">
            {apiStatus === 'checking' && 'CHECKING...'}
            {apiStatus === 'ok' && 'ONLINE (OK)'}
            {apiStatus === 'error' && 'OFFLINE'}
          </span>
        </div>
      </div>
    </main>
  );
}

export default App;
