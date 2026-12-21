import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { record } from '../site/record.mjs';
import { contribution } from '../site/community.mjs';

// Run the dispatch script on an isolated copy with a local fixture, never a live issue.
test('review makes no changes, acceptance binds all fields and cannot overwrite a result', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'orbit-review-'));
  const prev = process.cwd(),
    oldFetch = globalThis.fetch;
  t.after(async () => {
    process.chdir(prev);
    globalThis.fetch = oldFetch;
    await rm(root, { recursive: true, force: true });
  });
  const lab = JSON.parse(await readFile(new URL('../data/lab.json', import.meta.url)));
  const original = lab.records[0];
  await mkdir(join(root, 'data'));
  await writeFile(join(root, 'data', 'lab.json'), JSON.stringify({ records: [] }));
  process.chdir(root);
  let text = contribution(original);
  globalThis.fetch = async () => Response.json({ number: 17, state: 'open', body: text });
  process.env.ISSUE = '17';
  process.env.GITHUB_STEP_SUMMARY = join(root, 'summary.md');
  process.env.APPROVE = '';
  await import('../scripts/review.mjs?review');
  assert.deepEqual(await readdir('data'), ['lab.json']);
  const summary = await readFile('summary.md', 'utf8');
  process.env.APPROVE = summary.match(/[0-9a-f]{64}/)[0];
  text = contribution(await record(original, false));
  await assert.rejects(import('../scripts/review.mjs?changed'), /INVALID_RECORD/);
  text = contribution(original);
  await import('../scripts/review.mjs?accepted');
  const result = JSON.parse(await readFile('data/' + original.id + '.json', 'utf8'));
  assert.deepEqual(result, { ...original, issue: 17 });
  await assert.rejects(import('../scripts/review.mjs?replayed'), { code: 'EEXIST' });
});
