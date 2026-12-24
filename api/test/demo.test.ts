import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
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

it('demo: cria uma vez, reaproveita e renova em segundo plano quando fica velha', async () => {
  const [a, b] = await Promise.all([demo(), demo()]);
  expect(b.user.id).toBe(a.user.id);

  const accounts = async () =>
    (await app.inject({ url: '/api/v1/accounts', headers: { authorization: `Bearer ${a.token}` } })).json().data.length;
  expect(await accounts()).toBeGreaterThan(0);

  await app.db.update(users).set({ createdAt: new Date('2020-01-01') }).where(eq(users.email, DEMO_EMAIL));
  expect((await demo()).user.id).toBe(a.user.id); // não espera a renovação
  await vi.waitFor(async () => expect((await demo()).user.id).not.toBe(a.user.id), { timeout: 30_000, interval: 1000 });
  expect(await accounts()).toBeGreaterThan(0); // quem estava na antiga continua
}, 60_000);
