import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { DatabaseProvider } from './providers/DatabaseProvider';
import { AppRoutes } from './routes';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <DatabaseProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </DatabaseProvider>
    </ErrorBoundary>
  );
};

export default App;
