import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { DEMO_EMAIL } from '../src/db/demo-data.js';
import { users } from '../src/db/schema.js';

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp(env);
});
afterAll(async () => {
  await app.close();
});

const demo = async () => {
  const res = await app.inject({ method: 'POST', url: '/api/v1/auth/demo', payload: {} });
  expect(res.statusCode).toBe(200);
  return res.json() as { token: string; user: { id: string } };
};

it('demo: cria uma vez, reaproveita e recria quando fica velha', async () => {
  const [a, b] = await Promise.all([demo(), demo()]);
  expect(b.user.id).toBe(a.user.id);

  const res = await app.inject({ url: '/api/v1/accounts', headers: { authorization: `Bearer ${a.token}` } });
  expect(res.json().data.length).toBeGreaterThan(0);

  await app.db.update(users).set({ createdAt: new Date('2020-01-01') }).where(eq(users.email, DEMO_EMAIL));
  expect((await demo()).user.id).not.toBe(a.user.id);
}, 60_000);
