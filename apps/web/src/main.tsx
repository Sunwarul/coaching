import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useOfflineStore } from '@coaching/shared';
import './index.css';

const App = lazy(() => import('./App'));

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((registration) => {
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        }
      });
    }).catch(() => {});
  });
}

// Online/offline detection
const setOnline = useOfflineStore.getState().setOnline;
window.addEventListener('online', () => {
  setOnline(true);
  // Trigger sync of pending actions
  window.dispatchEvent(new CustomEvent('coaching-sync'));
});
window.addEventListener('offline', () => setOnline(false));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <i className="pi pi-spin pi-spinner text-4xl text-blue-600"></i>
        <p className="mt-3 text-gray-500">Loading...</p>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<LoadingFallback />}>
          <App />
        </Suspense>
      </Layout>
    </BrowserRouter>
  </React.StrictMode>
);
