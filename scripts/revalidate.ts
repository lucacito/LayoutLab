// Drops the production caches after a change written straight into the database (a theme pack, SEO copy, a plugin
// release row). Usage: INGEST_API_TOKEN=... [NEXT_PUBLIC_SITE_URL=https://divi5lab.com] npm run revalidate
async function main(): Promise<void> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://divi5lab.com').replace(/\/$/, '');
  const token = process.env.INGEST_API_TOKEN;
  if (!token) {
    console.error('INGEST_API_TOKEN is not set.');
    process.exit(1);
  }
  const res = await fetch(`${base}/api/revalidate`, { method: 'POST', headers: { authorization: `Bearer ${token}` } });
  console.log(`${base}/api/revalidate -> ${res.status} ${await res.text()}`);
  process.exit(res.ok ? 0 : 1);
}

void main();
