// Pings every project's live URL and repo link and reports what changed.
// Usage: npm run check-links   (exits 1 if anything needs attention)
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const isUp = (status) => status >= 200 && status < 400;

async function statusOf(url, fetchFn) {
  try {
    const res = await fetchFn(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
    return res.status;
  } catch (err) {
    return `error (${err.message})`;
  }
}

export async function checkLinks(projects, fetchFn = fetch) {
  const problems = [];
  for (const p of projects) {
    if (p.url) {
      const s = await statusOf(p.url, fetchFn);
      if (p.offline && isUp(s)) problems.push(`${p.name}: ${p.url} is back up (${s}), remove "offline"`);
      if (!p.offline && !isUp(s)) problems.push(`${p.name}: ${p.url} answered ${s}`);
    }
    if (p.repo) {
      const s = await statusOf(p.repo, fetchFn);
      if (!isUp(s)) problems.push(`${p.name}: repo ${p.repo} answered ${s}`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = new URL('../src/data/projects.json', import.meta.url);
  const problems = await checkLinks(JSON.parse(await readFile(file, 'utf8')));
  for (const p of problems) console.log(`✗ ${p}`);
  console.log(problems.length ? `${problems.length} problem(s)` : '✓ all links as expected');
  process.exitCode = problems.length ? 1 : 0;
}
