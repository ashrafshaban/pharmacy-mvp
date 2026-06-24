import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { appConfig } from './config';
import { App } from './App';

async function enableMocking() {
  if (appConfig.isMock) {
    const { worker } = await import('@/mocks/browser');
    return worker.start({
      onUnhandledRequest: 'bypass',
      serviceWorker: { url: appConfig.mockServiceWorkerUrl },
    });
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
