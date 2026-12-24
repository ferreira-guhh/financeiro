/** Uso: npm run db:seed:demo   →  login: demo@financeiro.local / demo12345 */
import { buildApp } from '../app.js';
import { env } from '../config/env.js';
import { DEMO_EMAIL, DEMO_PASSWORD, seedDemo } from './demo-data.js';

const app = await buildApp({ ...env, NODE_ENV: 'test', AUTH_RATE_LIMIT_PER_MINUTE: 1000 });
await seedDemo(app);
console.log(`✅ Demo criada. Login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
await app.close();
