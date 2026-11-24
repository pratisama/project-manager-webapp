import React, { useEffect, useState } from 'react';
import { seedInitialDatabaseIfEmpty } from '@/database/seed';
import { Spinner } from '@/components/ui/spinner';
import { Folder } from 'lucide-react';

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
      <div className="h-screen w-screen flex items-center justify-center bg-base text-content-primary p-6">
        <div className="max-w-md w-full p-6 rounded-xl bg-panel border border-red-500/30 text-center">
          <h2 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">Database Initialization Error</h2>
          <p className="text-xs text-content-secondary mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-3.5 py-1.5 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-base text-content-primary relative canvas-grid-pattern">
        <div className="flex flex-col items-center gap-3 animate-fade-in">
          <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-surface border border-line-subtle text-amber-500">
            <Folder className="h-5 w-5" />
          </div>

          <div className="text-center space-y-0.5">
            <h1 className="text-sm font-semibold tracking-tight text-content-primary">Rhea</h1>
            <p className="text-xs text-content-muted">Opening workspace...</p>
          </div>

          <Spinner size="sm" className="mt-2" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
