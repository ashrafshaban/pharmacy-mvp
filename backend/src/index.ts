import { config } from './config';
import { initDatabase } from './database/connection';
import { regenerateAllAlerts } from './modules/inventory-alerts/inventory-alerts.service';
import { createApp } from './app';

let appStarted = false;

export async function startServer() {
  if (appStarted) return;
  await initDatabase(config.databasePath);
  regenerateAllAlerts();

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
    console.log(`API docs at http://localhost:${config.port}/api/docs`);
  });
  appStarted = true;
}

if (require.main === module) {
  startServer();
}
