import { cleanReport, valid } from './schema.mjs';
import { consent } from './community.mjs';
export async function digest(value) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(value)));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}
export async function record(input, hardware = false) {
  const { report, device } = cleanReport(input);
  const id = (await digest(report)).slice(0, 24);
  valid(report.opencode.startsWith('2.') && report.model.digest && (!input.id || input.id === id));
  return { id, report, device: hardware ? device : null };
}
export function parseOne(text, submission = false) {
  valid(typeof text === 'string' && text.length <= 65536);
  const matches = [...text.matchAll(/^```json[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*\r?$/gim)];
  valid(matches.length <= 1);
  if (submission) valid(matches.length === 1 && text.split(/\r?\n/).includes(consent));
  const data = JSON.parse(matches[0]?.[1] ?? text.trim());
  if (data.format === 'orbit-check/1') {
    valid(data.records.length === 1);
    return data.records[0];
  }
  return data;
}
export function counts(r) {
  const edits = r.stages.filter((s) => s.id === 'edit');
  const native = r.stages.find((s) => s.id === 'native').code;
  const passed = edits.filter((s) => s.ok).length;
  return {
    native,
    edits,
    passed,
    score: passed + '/' + edits.length,
    status: r.ok ? 'pass' : edits.length < r.requestedRuns ? 'incomplete' : passed ? 'partial' : 'fail',
  };
}
