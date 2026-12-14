import { describe, it, expect, vi, beforeEach } from 'vitest';

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock('next/cache', () => ({ revalidateTag, unstable_cache: (fn: unknown) => fn }));

const envState = vi.hoisted(() => ({ INGEST_API_TOKEN: 'secret-token' as string | undefined }));
vi.mock('@/lib/env', () => ({ env: envState }));

import { POST } from '@/app/api/revalidate/route';

const call = (auth?: string) =>
  POST(new Request('http://t.local/api/revalidate', { method: 'POST', headers: auth ? { authorization: auth } : {} }));

beforeEach(() => { revalidateTag.mockClear(); envState.INGEST_API_TOKEN = 'secret-token'; });

describe('POST /api/revalidate', () => {
  it('drops the public catalog and plugin release caches with the ingest token', async () => {
    const res = await call('Bearer secret-token');
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith('public-catalog');
    expect(revalidateTag).toHaveBeenCalledWith('plugin-releases');
  });
  it('refuses a missing or wrong token and touches nothing', async () => {
    expect((await call()).status).toBe(401);
    expect((await call('Bearer nope')).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
  it('is closed when no token is configured', async () => {
    envState.INGEST_API_TOKEN = undefined;
    expect((await call('Bearer anything')).status).toBe(500);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
