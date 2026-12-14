import { unstable_cache, revalidateTag } from 'next/cache';

/** Tag on every public catalog read. Anything that changes what the catalog shows calls revalidateCatalogData(). */
export const CATALOG_CACHE_TAG = 'public-catalog';

/**
 * Safety-net lifetime of a cached read: 7 days. Freshness comes from revalidateCatalogData(), not from this timer.
 * It used to be 300 s; with about 450 layout pages crawled all day (mostly by AI crawlers) a 5-minute lifetime
 * meant a database read every few seconds, which kept the Neon compute awake around the clock. The cost of the
 * long lifetime: a catalog change written straight into the database (not through the app) shows after
 * `npm run revalidate`, or after this lifetime ends.
 */
export const CATALOG_CACHE_SECONDS = 7 * 24 * 60 * 60;

/** Drop every cached public catalog read (the next request reads the database again). */
export function revalidateCatalogData(): void {
  revalidateTag(CATALOG_CACHE_TAG);
}

/** Public display data only. Commerce, authorization, and admin reads stay live.
 * Revalidation is request-driven: the first request after the lifetime may receive stale
 * data while Next refreshes it in the background. This is not a polling timer.
 */
export function cachePublicRead<Args extends unknown[], Result>(
  name: string,
  read: (...args: Args) => Promise<Result>,
): (...args: Args) => Promise<Result> {
  // Next's Data Cache JSON-serializes values. Preserve Drizzle Date fields so
  // existing callers can still use toISOString()/getTime() on cache hits.
  const cached = unstable_cache(async (...args: Args) => {
    return JSON.stringify(await read(...args), function (key, value) {
      const original = this[key];
      return original instanceof Date ? { __publicCatalogDate: original.toISOString() } : value;
    });
  }, ['public-catalog-v2', name], { revalidate: CATALOG_CACHE_SECONDS, tags: [CATALOG_CACHE_TAG] });

  return async (...args: Args) => JSON.parse(await cached(...args), (_key, value) => {
    if (value && typeof value === 'object' && Object.keys(value).length === 1
      && typeof value.__publicCatalogDate === 'string') {
      return new Date(value.__publicCatalogDate);
    }
    return value;
  }) as Result;
}
