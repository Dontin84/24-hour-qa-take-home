import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import postSchema from '../schemas/post.schema.json';

const JSONPLACEHOLDER = 'https://jsonplaceholder.typicode.com';
const HTTPBIN = 'https://httpbin.org';

const ajv = new Ajv({ allErrors: true });
const validatePost = ajv.compile(postSchema);

test.describe('Public APIs — Contract, CRUD, Auth & Resilience Suite', () => {
  test('API-01: JSON Schema contract check on GET /posts/1', async ({ request }) => {
    const res = await request.get(`${JSONPLACEHOLDER}/posts/1`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    const valid = validatePost(body);
    expect(valid, `Schema errors: ${ajv.errorsText(validatePost.errors)}`).toBe(true);
    expect(body.id).toBe(1);
  });

  test('API-02: pagination and filtering return non-overlapping pages and exact userId match', async ({ request }) => {
    const [page1Res, page2Res, filterRes] = await Promise.all([
      request.get(`${JSONPLACEHOLDER}/posts?_page=1&_limit=10`),
      request.get(`${JSONPLACEHOLDER}/posts?_page=2&_limit=10`),
      request.get(`${JSONPLACEHOLDER}/posts?userId=2`),
    ]);

    expect(page1Res.status()).toBe(200);
    expect(page2Res.status()).toBe(200);
    expect(filterRes.status()).toBe(200);

    const page1: Array<{ id: number }> = await page1Res.json();
    const page2: Array<{ id: number }> = await page2Res.json();
    const filtered: Array<{ userId: number }> = await filterRes.json();

    expect(page1).toHaveLength(10);
    expect(page2).toHaveLength(10);

    const page1Ids = new Set(page1.map((p) => p.id));
    for (const post of page2) {
      expect(page1Ids.has(post.id)).toBe(false);
    }

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.userId === 2)).toBe(true);
  });

  test('API-03: CRUD lifecycle (POST -> PUT -> PATCH -> DELETE) with resilient teardown', async ({ request }) => {
    let createdId: number | undefined;

    try {
      const createRes = await request.post(`${JSONPLACEHOLDER}/posts`, {
        data: {
          title: 'QA take-home post',
          body: 'Testing create lifecycle',
          userId: 1,
        },
      });
      expect(createRes.status()).toBe(201);
      const created = await createRes.json();
      expect(created.title).toBe('QA take-home post');
      expect(created.id).toBeDefined();
      createdId = created.id;

      // JSONPlaceholder mocks writes, so PUT/PATCH use an existing resource id (1)
      const putRes = await request.put(`${JSONPLACEHOLDER}/posts/1`, {
        data: {
          id: 1,
          title: 'Updated title via PUT',
          body: 'Updated body',
          userId: 1,
        },
      });
      expect(putRes.status()).toBe(200);
      const putBody = await putRes.json();
      expect(putBody.title).toBe('Updated title via PUT');

      const patchRes = await request.patch(`${JSONPLACEHOLDER}/posts/1`, {
        data: { title: 'Patched title' },
      });
      expect(patchRes.status()).toBe(200);
      const patchBody = await patchRes.json();
      expect(patchBody.title).toBe('Patched title');
    } finally {
      if (createdId !== undefined) {
        const deleteRes = await request.delete(`${JSONPLACEHOLDER}/posts/${createdId}`);
        expect(deleteRes.status()).toBe(200);
      }
    }
  });

  test('API-04: negative — missing resource returns 404 and empty object', async ({ request }) => {
    const res = await request.get(`${JSONPLACEHOLDER}/posts/999999`);
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({});
  });

  test('API-05: negative — nonexistent route returns 404', async ({ request }) => {
    const res = await request.get(`${JSONPLACEHOLDER}/nonexistent-resource`);
    expect(res.status()).toBe(404);
  });

  test('API-06: response headers include JSON content-type and security/cache metadata', async ({ request }) => {
    const res = await request.get(`${JSONPLACEHOLDER}/posts/1`);
    expect(res.status()).toBe(200);

    const headers = res.headers();
    expect(headers['content-type']).toContain('application/json');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['cache-control']).toBeTruthy();
  });

  test('API-07: auth — valid Bearer token returns 200 and echoes token', async ({ request }) => {
    const token = 'qa-take-home-demo-token';
    const res = await request.get(`${HTTPBIN}/bearer`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      authenticated: true,
      token,
    });
  });

  test('API-08: auth — missing Bearer token returns 401 Unauthorized', async ({ request }) => {
    const res = await request.get(`${HTTPBIN}/bearer`);
    expect(res.status()).toBe(401);
  });

  test('API-09: resilience — 429 Too Many Requests status is surfaced cleanly', async ({ request }) => {
    const res = await request.get(`${HTTPBIN}/status/429`);
    expect(res.status()).toBe(429);
  });

  test('API-10: idempotency — request echoes Idempotency-Key header and JSON payload', async ({ request }) => {
    const idempotencyKey = 'qa-idem-2026-0001';
    const payload = { orderId: 'ORD-100', amount: 49.99, currency: 'USD' };

    const res = await request.post(`${HTTPBIN}/anything`, {
      headers: { 'Idempotency-Key': idempotencyKey },
      data: payload,
    });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.headers['Idempotency-Key']).toBe(idempotencyKey);
    expect(body.json).toEqual(payload);
  });
});
