import { env } from './config/env.js';
import { createApp } from './app.js';
import { createDatabase } from './db/database.js';

const db = createDatabase(env.dbPath);
const app = createApp(db);

app.listen(env.port, () => {
  console.log(`Visit Flow API running at http://localhost:${env.port}`);
});
