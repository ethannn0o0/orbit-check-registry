import { readFile, writeFile, appendFile } from 'node:fs/promises';
import { digest, record, parseOne } from '../site/record.mjs';
import { valid } from '../site/schema.mjs';
import { registryRepo } from '../site/community.mjs';
const { ISSUE, APPROVE, GH_TOKEN, GITHUB_STEP_SUMMARY } = process.env;
valid(/^[1-9][0-9]{0,9}$/.test(ISSUE));
const res = await fetch(
  'https://api.github.com/repos/' + registryRepo.split('github.com/')[1] + '/issues/' + ISSUE,
  {
    headers: { authorization: 'Bearer ' + GH_TOKEN, 'user-agent': 'Orbit Check moderator' },
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  },
);
valid(res.ok);
const issue = await res.json();
valid(!issue.pull_request && issue.state === 'open' && issue.number === Number(ISSUE));
const entry = await record(parseOne(issue.body, true), true);
const fingerprint = await digest(entry);
const baseline = JSON.parse(await readFile('data/lab.json', 'utf8'));
valid(!baseline.records.some((s) => s.id === entry.id));
if (!APPROVE) {
  await appendFile(
    GITHUB_STEP_SUMMARY,
    'Review issue #' +
      ISSUE +
      ' and the complete normalized record below. To accept this exact payload, rerun with approval fingerprint `' +
      fingerprint +
      '`.\n\n```json\n' +
      JSON.stringify(entry, null, 2) +
      '\n```\n',
  );
} else {
  valid(APPROVE === fingerprint);
  await writeFile(
    'data/' + entry.id + '.json',
    JSON.stringify({ ...entry, issue: Number(ISSUE) }, null, 2) + '\n',
    { flag: 'wx' },
  );
}
