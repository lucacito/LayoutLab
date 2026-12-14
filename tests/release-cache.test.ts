import { describe, it, expect, vi } from 'vitest';

const registered = vi.hoisted(() => ({ options: undefined as { revalidate: number; tags: string[] } | undefined }));
vi.mock('next/cache', () => ({
  unstable_cache: (fn: (...a: unknown[]) => unknown, _keys: string[], options: { revalidate: number; tags: string[] }) => {
    registered.options = options;
    return fn;
  },
}));

import { withCachedLatestRelease, PLUGIN_RELEASE_TAG } from '@/lib/license-server/release-cache';

describe('withCachedLatestRelease', () => {
  it('caches only latestRelease, for at least an hour, under the release tag; every other store method is untouched', async () => {
    const latestRelease = vi.fn(async (slug: string) => ({ version: '1.0.0', blobKey: `k/${slug}`, changelog: null }));
    const findByKey = vi.fn();
    const store = { latestRelease, findByKey } as never;
    const wrapped = withCachedLatestRelease(store);
    expect(await wrapped.latestRelease('p')).toEqual({ version: '1.0.0', blobKey: 'k/p', changelog: null });
    expect(wrapped.findByKey).toBe(findByKey);
    expect(registered.options?.tags).toEqual([PLUGIN_RELEASE_TAG]);
    expect(registered.options?.revalidate).toBeGreaterThanOrEqual(3600);
  });
});
