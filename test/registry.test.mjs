import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { record, parseOne, digest, counts } from '../site/record.mjs';
import { contribution, consent } from '../site/community.mjs';
const { records } = JSON.parse(await readFile(new URL('../data/lab.json', import.meta.url)));
test('lab IDs match their evidence', async () => {
  for (const r of records) assert.deepEqual(await record(r, true), r);
  assert.equal(
    records.map((r) => counts(r.report).passed).reduce((a, b) => a + b),
    17,
  );
  assert.equal(new Set(records.map(r => r.id)).size, 14);
  assert.equal(records.flatMap(r => counts(r.report).edits).length, 42);
});
test('a real contribution round trips with explicit MIT declaration and default minimization', async () => {
  const raw = records[0],
    payload = await record({ ...raw, origin: 'fake', secret: 'omit' });
  const body = contribution(payload);
  assert.ok(!body.includes('omit'));
  assert.equal(payload.device, null);
  assert.deepEqual(await record(parseOne(body.replaceAll('\n', '\r\n'), true)), payload);
  assert.throws(() => parseOne(body.replace(consent, ''), true));
  assert.throws(() => parseOne(body + '\n' + body, true));
  assert.notEqual(await digest(payload), await digest(raw));
});
test('edited IDs or missing edit evidence cannot enter the registry', async () => {
  const row = structuredClone(records[0]);
  await assert.rejects(record({ ...row, id: 'edited' }));
  delete row.id;
  delete row.report.stages[4].evidence;
  await assert.rejects(record(row));
});
