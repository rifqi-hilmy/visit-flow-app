import { LoginPage } from './components/LoginPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardPage } from './pages/DashboardPage';

function AppShell() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f6f5f0] flex items-center justify-center p-4">
        <div className="rounded-[10px] border border-[#dedad0] bg-white px-6 py-4 text-sm font-medium text-[#545861]">
          Memverifikasi sesi Visit Flow...
        </div>
      </div>
    );
  }

  return user ? <DashboardPage /> : <LoginPage />;
}

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
