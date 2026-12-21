import { readFile, writeFile, mkdir, readdir, cp } from 'node:fs/promises';
import { record, counts } from '../site/record.mjs';
import { valid } from '../site/schema.mjs';
import { publicRecord, portal } from '../site/community.mjs';
const read = async (path) => JSON.parse(await readFile(path, 'utf8'));
const seen = new Set(),
  rows = [];
const links = await read('data/links.json');
async function add(raw, lab = false) {
  const clean = await record(raw, true);
  valid(raw.id === clean.id && !seen.has(clean.id));
  seen.add(clean.id);
  if (!lab) valid(Number.isSafeInteger(raw.issue) && raw.issue > 0);
  const link = links[clean.id] || {};
  const discussion = link.discussion ?? null;
  if (discussion !== null) valid(Number.isSafeInteger(discussion) && discussion > 0);
  const discourse = link.discourse ?? null;
  if (discourse) valid(/^https:\/\/[a-z0-9.-]+\/t\/topic\/[1-9]\d{0,11}$/.test(discourse));
  rows.push({
    ...clean,
    source: lab ? 'lab' : 'community',
    issue: lab ? null : raw.issue,
    discussion,
    discourse,
  });
}
for (const raw of (await read('data/lab.json')).records) await add(raw, true);
for (const file of (await readdir('data')).sort()) {
  if (['lab.json', 'links.json'].includes(file)) continue;
  const raw = await read('data/' + file);
  valid(file === raw.id + '.json');
  await add(raw);
}
valid(rows.length > 0 && rows.length <= 10000 && Object.keys(links).every((id) => seen.has(id)));
rows.sort((a, b) => b.report.utc.localeCompare(a.report.utc));
await cp('site', 'public', { recursive: true });
await mkdir('public/v1/records', { recursive: true });
const json = (path, data) => writeFile('public/v1/' + path + '.json', JSON.stringify(data) + '\n');
const html = await readFile('site/index.html', 'utf8');
for (const row of rows) {
  const { id, report: r } = row;
  await json('records/' + id, row);
  await mkdir('public/r/' + id, { recursive: true });
  const { score, native, edits } = counts(r);
  const title = r.model.name + ' · ' + score + ' edits · Orbit Check';
  const desc =
    'EDIT-01 · ' +
    r.os +
    ' ' +
    r.arch +
    ' · OpenCode ' +
    r.opencode +
    ' · Ollama ' +
    r.ollama +
    ' · Native ' +
    native +
    ' · ' +
    edits.map((s) => s.code).join(' / ');
  const page = html
    .replace(
      '<head>',
      '<head><base href="../../"><meta property="og:title" content="' +
        title +
        '"><meta property="og:type" content="article"><meta property="og:url" content="' +
        publicRecord(id) +
        '"><meta property="og:description" content="' +
        desc +
        '"><link rel="canonical" href="' +
        publicRecord(id) +
        '">',
    )
    .replace('<title>Orbit Check · Registry</title>', '<title>' + title + '</title>')
    .replace('data-record=""', 'data-record="' + id + '"')
    .replace('Loading…', title + '<br>' + desc);
  await writeFile('public/r/' + id + '/index.html', page);
}
for (let n = 0; n < rows.length; n += 100)
  await json(n ? 'catalog-' + n : 'catalog', {
    format: 'orbit-check/1',
    total: rows.length,
    records: rows.slice(n, n + 100),
    next: n + 100 < rows.length ? n + 100 : null,
  });
await json('status', {
  version: 1,
  records: rows.length,
  community: rows.filter((r) => r.source === 'community').length,
  models: new Set(rows.map((r) => r.report.model.name)).size,
  latest: rows[0].report.utc,
  site: portal,
});
console.log('Verified registry records', rows.length);
