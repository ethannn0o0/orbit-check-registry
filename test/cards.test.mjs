import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { publicRecord } from '../site/community.mjs';
import { counts } from '../site/record.mjs';
import { baseline } from '../discourse/javascripts/discourse/lib/orbit-baseline.js';
import { decorate, findReport } from '../discourse/javascripts/discourse/lib/orbit-report.js';
const rows = JSON.parse(await readFile(new URL('../data/lab.json', import.meta.url))).records;
test('Discourse card labels agree with lab evidence', () => {
  assert.equal(Object.keys(baseline).length, rows.length);
  for (const { id, report: r } of rows) {
    const s = baseline[id];
    assert.deepEqual(s, {
      name: r.model.name,
      native: counts(r).native,
      score: counts(r).score,
      opencode: r.opencode,
      ollama: r.ollama,
    });
    assert.equal(findReport(publicRecord(id)), id);
  }
});
test('no forum links, arbitrary hosts, query strings or malformed IDs are accepted', () => {
  const href = publicRecord(rows[0].id);
  for (const input of [
    href + '?token=a',
    href + '#foo',
    href.replace('github.io', 'github.io.example.com'),
    '/t/topic/8',
    null,
    href.replace(rows[0].id, 'arbitrary'),
  ])
    assert.equal(findReport(input), null);
});
test('post decorator deduplicates, skips quoted links, and offers retest, data and contribution', () => {
  const node = () => ({
    children: [],
    append(...nodes) {
      this.children.push(...nodes);
    },
  });
  const links = [rows[0], rows[0], rows[1]].map((r, i) => ({
    closest: () => i === 2,
    getAttribute: () => publicRecord(r.id),
  }));
  const element = {
    ...node(),
    ownerDocument: { documentElement: { lang: 'zh-CN' }, createElement: node },
    querySelectorAll: (s) => (s === 'a[href]' ? links : []),
  };
  decorate(element, baseline);
  assert.equal(element.children.length, 1);
  const [title, body, actions] = element.children[0].children;
  assert.ok(title.textContent.includes(rows[0].report.model.name));
  assert.match(body.textContent, /编辑通过 3\/3/);
  assert.equal(actions.children.length, 3);
  assert.equal(actions.children[0].href, publicRecord(rows[0].id));
  assert.ok(actions.children.every((a) => a.rel.includes('noreferrer')));
});
