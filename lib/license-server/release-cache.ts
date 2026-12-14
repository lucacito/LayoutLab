import { unstable_cache } from 'next/cache';
import type { LicenseStore } from './handlers';

export const PLUGIN_RELEASE_TAG = 'plugin-releases';

/** How long "the latest release of a product" is reused. WordPress sites ask every few hours each; a release is
 * visible to them within this time (or at once after `npm run revalidate`). */
export const PLUGIN_RELEASE_SECONDS = 60 * 60;

/**
 * The update check asked the database for the latest release on EVERY call (about 290 a day, one every five
 * minutes), which alone kept the Neon compute awake. Only update-check uses this: the download route stays live.
 */
export function withCachedLatestRelease(store: LicenseStore): LicenseStore {
  const cached = unstable_cache(
    async (productSlug: string) => store.latestRelease(productSlug),
    ['plugin-latest-release'],
    { revalidate: PLUGIN_RELEASE_SECONDS, tags: [PLUGIN_RELEASE_TAG] },
  );
  return { ...store, latestRelease: (productSlug: string) => cached(productSlug) };
}
