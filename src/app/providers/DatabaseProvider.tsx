import React, { useEffect, useState } from 'react';
import { seedInitialDatabaseIfEmpty } from '@/database/seed';
import { Spinner } from '@/components/ui/spinner';
import { Sparkles } from 'lucide-react';

interface DatabaseProviderProps {
  children: React.ReactNode;
}

export const DatabaseProvider: React.FC<DatabaseProviderProps> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initDB() {
      try {
        await seedInitialDatabaseIfEmpty();
        if (isMounted) {
          setIsReady(true);
        }
      } catch (err: unknown) {
        console.error('Failed to initialize Rhea IndexedDB:', err);
        if (isMounted) {
          setError((err as Error).message || 'Database initialization failed');
        }
      }
    }

    initDB();

    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-space-950 text-slate-100 p-6">
        <div className="max-w-md w-full p-6 rounded-2xl bg-space-900 border border-flare-500/30 text-center">
          <h2 className="text-lg font-semibold text-flare-400 mb-2">Database Initialization Error</h2>
          <p className="text-xs text-slate-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-rhea-600 hover:bg-rhea-500 text-white text-xs font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-space-950 text-slate-100 relative space-grid-pattern">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          {/* Logo Brand Animation */}
          <div className="relative flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-rhea-500 to-indigo-700 shadow-glow-md text-white">
            <Sparkles className="h-8 w-8 text-indigo-100 animate-pulse-slow" />
            <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/30" />
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-100">Rhea</h1>
            <p className="text-xs text-slate-400">Loading your personal development universe...</p>
          </div>

          <Spinner size="sm" className="mt-2" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
