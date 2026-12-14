import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { env } from '@/lib/env';
import { parseBearer } from '@/lib/ingest/schema';
import { revalidateCatalogData } from '@/lib/catalog/cache-public-read';
import { PLUGIN_RELEASE_TAG } from '@/lib/license-server/release-cache';

// Drops the cached public catalog and the cached "latest plugin release". For changes written straight into the
// database (theme packs, SEO copy, a plugin release row) that did not go through the app. Same token as the ingest API.
export async function POST(req: Request): Promise<Response> {
  const expected = env.INGEST_API_TOKEN;
  if (!expected) return NextResponse.json({ error: 'not_configured' }, { status: 500 });
  const token = parseBearer(req.headers.get('authorization'));
  if (!token || token !== expected) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  revalidateCatalogData();
  revalidateTag(PLUGIN_RELEASE_TAG);
  return NextResponse.json({ ok: true });
}
