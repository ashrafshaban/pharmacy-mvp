import { initDatabase } from './connection';
import { config } from '../config';

initDatabase(config.databasePath).then(() => {
  console.log('Database initialized at', config.databasePath);
});
