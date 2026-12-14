import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, type TestApp } from './helpers.js';

/**
 * In production one server hosts both the API and the built React app, so the
 * site and the API share an address (no CORS, no API URL to configure).
 */
describe('serving the built frontend', () => {
  let dir: string;
  let app: TestApp;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'tickettide-site-'));
    mkdirSync(join(dir, 'assets'));
    writeFileSync(join(dir, 'index.html'), '<!doctype html><title>TicketTide</title>');
    writeFileSync(join(dir, 'assets', 'app.js'), 'console.log("hi")');
    ({ app } = buildTestApp({ staticDir: dir }));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('serves the app at /', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('<title>TicketTide</title>');
  });

  it('serves built files', async () => {
    const res = await request(app).get('/assets/app.js');
    expect(res.status).toBe(200);
    expect(res.text).toContain('console.log');
  });

  it('serves the app for page links such as /events/3, so reloads and shared links work', async () => {
    const res = await request(app).get('/events/3');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
  });

  it('keeps unknown API routes as JSON 404s', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('serves no site when no folder is given (the API-only setup used in development)', async () => {
    expect((await request(buildTestApp().app).get('/')).status).toBe(404);
  });
});
