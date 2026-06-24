/** Vite base path without trailing slash (e.g. `/pharmacy-mvp` on GitHub Pages). */
export const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '');

export const appConfig = {
  mode: (import.meta.env.VITE_APP_MODE || 'mock') as 'mock' | 'api',
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  isMock: (import.meta.env.VITE_APP_MODE || 'mock') === 'mock',
  mockServiceWorkerUrl: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
};
