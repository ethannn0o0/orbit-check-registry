import { globe } from './art.mjs';
import { record, counts, parseOne } from './record.mjs';
import {
  contribution,
  portal,
  registryRepo,
  project,
  issueForm,
  publicRecord,
  discussionUrl,
} from './community.mjs';
import { question } from './discussion.mjs';
const $ = (s) => document.querySelector(s);
const main = $('main'),
  modal = $('dialog'),
  id = document.body.dataset.record;
let zh = (localStorage.getItem('orbitLanguage') || navigator.language).startsWith('zh');
const t = (ch, en) => (zh ? ch : en);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const os = (r) =>
  ({ win32: 'Windows', darwin: 'macOS', linux: 'Linux', freebsd: 'FreeBSD' })[r.os] || r.os;
const status = (k) =>
  ({
    pass: t('通过', 'Pass'),
    partial: t('部分通过', 'Partial'),
    incomplete: t('未完成', 'Incomplete'),
    fail: t('未通过', 'Failed'),
  })[k];
const badge = (k) => '<span class="badge ' + k + '">' + status(k) + '</span>';
const via = (row) => (row.source === 'lab' ? t('基准实测', 'Lab') : t('社区审核', 'Reviewed'));
const external = (href, label, style = '') =>
  '<a class="' +
  style +
  '" href="' +
  esc(href) +
  '" target="_blank" rel="noopener noreferrer">' +
  esc(label) +
  ' ↗</a>';
const submit = () =>
  '<button class="btn primary" data-contribute>＋ ' + t('贡献实测', 'Contribute') + '</button>';
const dl = project + '/releases/latest';
const website = 'https://ethannn0o0.github.io/orbit-check/';
const home = () => website + '?lang=' + (zh ? 'zh' : 'en');
const talks = project + '/discussions';
let rows = [],
  offset = 0;
function layout() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  $('header').innerHTML =
    '<nav><a class="brand" href="./"><img src="orbit.svg" alt="">DiffBrew <span>Registry</span></a>' +
    external(home(), t('官网与下载', 'DiffBrew home')) +
    external(talks, t('讨论区', 'Discussions')) +
    '<button id="lang">' +
    t('English', '中文') +
    '</button>' +
    submit() +
    '</nav>';
  $('footer').innerHTML =
    '<span>DiffBrew · EDIT-01</span><div class="links">' +
    external(home(), t('官网', 'Website')) +
    external(dl, t('下载', 'Download')) +
    external(talks, t('讨论', 'Discuss')) +
    external(registryRepo, t('数据仓库', 'Source')) +
    '<a href="v1/catalog.json">JSON API</a></div>';
  $('#lang').onclick = () => {
    zh = !zh;
    localStorage.setItem('orbitLanguage', zh ? 'zh' : 'en');
    layout();
  };
  if (!rows.length) return;
  if (id) detail(rows[0]);
  else list();
}
function list() {
  const edits = rows.flatMap((r) => counts(r.report).edits);
  const stat = (n, s) => '<div><b>' + esc(n) + '</b><small>' + s + '</small></div>';
  const options = ['pass', 'partial', 'fail', 'incomplete']
    .map((k) => '<option value="' + k + '">' + status(k) + '</option>')
    .join('');
  main.innerHTML = `<section class="hero">${globe()}<div class="eyebrow">OpenCode × Ollama &nbsp; / &nbsp; EDIT-01</div><h1>${t('模型兼容性数据库', 'Model compatibility')}</h1>
 <p>${t('查看哪些模型真正改对了文件。对照系统、版本和工具调用结果，再用自己的设备复测。', 'See which models actually edited a file. Compare setups, inspect tool calls and reproduce a result on your machine.')}</p>
 <div class="stats">${stat(new Set(rows.map((r) => r.report.model.name)).size, t('模型标签', 'Model tags'))}${stat(edits.length, t('编辑实测', 'Edit trials'))}${stat(edits.filter((e) => e.ok).length, t('编辑通过', 'Passed edits'))}${stat(rows.filter((r) => r.source === 'community').length, t('社区报告', 'Community reports'))}</div></section>
 <div class="line"><h2>${t('兼容记录', 'Test reports')}</h2><div class="tools"><input id="q" type="search" aria-label="Search" placeholder="${t('搜索模型、显卡、版本或编号', 'Search model, GPU, version or ID')}"><select id="outcome" aria-label="Status"><option value="">${t('全部状态', 'All outcomes')}</option>${options}</select><select id="source" aria-label="Source"><option value="">${t('全部来源', 'All sources')}</option><option value="lab">${t('基准实测', 'Lab')}</option><option value="community">${t('社区审核', 'Reviewed')}</option></select></div></div>
 <section class="panel" id="list"></section><p class="note">${t('基准数据来自同一台 Windows 电脑。社区报告由贡献者自行实测，审核只检查内容与结构。', 'Lab results come from one Windows PC. Community reports are self-reported and checked for consistency.')}</p>`;
  for (const s of ['#q', '#outcome', '#source'])
    $(s).oninput = () => {
      offset = 0;
      renderRows();
    };
  renderRows();
}
function renderRows() {
  const words = $('#q').value.trim().toLowerCase().split(/\s+/),
    src = $('#source').value,
    st = $('#outcome').value;
  const found = rows
    .filter((row) => {
      const r = row.report;
      const str = [
        r.model.name,
        r.model.quant,
        r.model.digest,
        row.device?.gpu,
        os(r),
        r.arch,
        r.opencode,
        r.ollama,
        row.id,
        ...r.stages.map((s) => s.code),
      ]
        .join(' ')
        .toLowerCase();
      return (
        (!src || row.source === src) &&
        (!st || counts(r).status === st) &&
        words.every((w) => str.includes(w))
      );
    })
    .sort((a, b) => {
      const ratio = (x) => counts(x.report).passed / x.report.requestedRuns;
      return ratio(b) - ratio(a);
    });
  $('#list').innerHTML =
    `<div class="entry labels"><span>${t('模型', 'Model')}</span><span>${t('测试环境', 'Environment')}</span><span class="native">${t('原生调用', 'Native call')}</span><span>${t('文件编辑', 'File edits')}</span><span>${t('状态', 'Outcome')}</span></div>` +
    found
      .slice(offset, offset + 20)
      .map((row) => {
        const r = row.report,
          m = counts(r);
        return `<a href="r/${row.id}/" class="entry"><span><strong>${esc(r.model.name)}</strong><small>${via(row)} · ${esc(r.model.quant || '—')}</small></span>
 <span class="os">${esc(os(r))} · ${esc(row.device?.gpu?.replace('NVIDIA GeForce ', '') || r.arch)}<small>OC ${esc(r.opencode)} · Ollama ${esc(r.ollama)}</small></span>
 <span class="native">${esc(m.native)}</span><span class="bar">${m.edits.map((s) => '<i title="' + esc(s.code) + '" class="' + (s.code === 'RECOVERED' ? 'recovered' : s.ok ? 'ok' : '') + '"></i>').join('')}<b>${m.score}</b></span><span>${badge(m.status)}</span><span class="arr">›</span></a>`;
      })
      .join('') +
    (!found.length ? '<p class="empty">' + t('暂无匹配报告', 'No matching reports') + '</p>' : '') +
    (found.length > 20
      ? '<div class="flex pad"><button id="prev" class="btn" ' +
        (offset ? '' : 'disabled') +
        '>←</button>' +
        (offset + 1) +
        ' / ' +
        found.length +
        '<button id="next" class="btn" ' +
        (offset + 20 < found.length ? '' : 'disabled') +
        '>→</button></div>'
      : '');
  if ($('#prev')) {
    $('#prev').onclick = () => {
      offset -= 20;
      renderRows();
    };
    $('#next').onclick = () => {
      offset += 20;
      renderRows();
    };
  }
}
function detail(row) {
  const r = row.report,
    m = counts(r),
    d = row.device;
  const fields = [
    [t('测试系统', 'Platform'), os(r) + ' · ' + r.arch],
    ['OpenCode', r.opencode],
    ['Ollama', r.ollama],
    [t('显卡', 'GPU'), d?.gpu],
    [t('请求上下文长度', 'Requested context'), d?.requestedContext],
    [t('量化', 'Quantization'), r.model.quant],
    [t('模型摘要', 'Digest'), r.model.digest],
    [t('原生工具调用', 'Native call'), m.native],
    [t('文件编辑', 'File edits'), m.score],
    [t('实测时间', 'Tested'), r.utc.slice(0, 16).replace('T', ' ') + ' UTC'],
  ];
  const prompt = question(r, zh ? 'zh' : 'en');
  const topic = Number.isSafeInteger(row.discussion)
    ? talks + '/' + row.discussion
    : discussionUrl(r.model.name);
  main.innerHTML = `<div class="line"><a class="btn" href="./">← ${t('全部报告', 'All reports')}</a><small>${esc(via(row))} · ${id}</small></div>
 <div class="panel pad"><div class="eyebrow">EDIT-01 · DiffBrew ${esc(r.version)}</div><div class="line"><h1>${esc(r.model.name)}</h1>${badge(m.status)}</div>
 <div class="grid">${fields.map(([k, v]) => '<div><small>' + k + '</small><strong>' + esc(v || '—') + '</strong></div>').join('')}</div>
 ${m.edits.map((s) => '<div class="step"><b>' + t('第 ' + s.attempt + ' 轮', 'Trial ' + s.attempt) + '</b><span><span class="badge ' + (s.ok ? 'pass' : 'fail') + '">' + s.code + '</span></span><small>' + s.ms + ' ms' + (s.evidence ? ' · ' + s.evidence.reads + t(' 次读取 · ', ' reads · ') + s.evidence.edits + t(' 次编辑 · ', ' edits · ') + s.evidence.toolErrors + t(' 次工具错误', ' tool errors') : '') + '</small></div>').join('')}</div>
 <div class="panel pad"><h2>${esc(prompt)}</h2><p>${t('请保留模型标签与摘要，每次只改变一个条件。支持任何语言的讨论。', 'Match the tag and digest, then change one variable. Discuss in any language.')}</p>
 <pre>node bin/orbit-check.mjs run -m ${esc(r.model.name)} --repeat ${r.requestedRuns} --out retest-${esc(id.slice(0,8))}</pre>
 <div class="links">${row.source === 'lab' ? external(home() + '&model=' + encodeURIComponent(r.model.name) + '#retest', t('按步骤复测', 'Retest this model'), 'btn primary') : external(dl, t('下载复测', 'Get DiffBrew'), 'btn primary')}${external(topic, row.discussion ? t('加入复测讨论', 'Join the retest') : t('查找讨论', 'Find discussions'), 'btn')}${row.discussion ? '' : external(talks + '/new?category=general', t('发起讨论', 'New discussion'), 'btn')}<button class="btn" id="copy">${t('复制论坛草稿', 'Copy forum draft')}</button><a class="btn" download="${id}.json" href="v1/records/${id}.json">JSON ↓</a>${row.issue ? external(registryRepo + '/issues/' + row.issue, t('原投稿', 'Submission'), 'btn') : ''}${row.discourse ? external(row.discourse, row.discourse.startsWith('https://sudocafe.com/') ? 'SudoCafe' : 'Discourse', 'btn') : ''}</div>
 <textarea hidden id="text" aria-label="Markdown"></textarea></div>`;
  $('#copy').onclick = async () => {
    const text = [
      '[EDIT-01] ' + r.model.name + ' · ' + m.score,
      prompt,
      'OpenCode ' + r.opencode + ' · Ollama ' + r.ollama + ' · ' + os(r),
      m.edits.map((s) => s.code).join(' / '),
      publicRecord(id),
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      $('#copy').textContent = t('已复制', 'Copied');
    } catch {
      $('#text').hidden = false;
      $('#text').value = text;
      $('#text').select();
    }
  };
}
function submitDialog() {
  modal.innerHTML = `<div class="line"><h2 id="submitTitle">${t('贡献一份真实报告', 'Contribute a real test')}</h2><button class="btn" id="close" aria-label="Close">×</button></div>
 <p>${t('使用', 'Use')} ${external(dl, 'DiffBrew')} ${t('测试，选择一份 report.json 或单份导出数据。文件只在浏览器本地处理。', 'to run a test. Choose a report.json or single export. Your file is processed locally in this tab.')}</p>
 <input type="file" id="file" accept=".json,application/json" aria-label="Report JSON">
 <label><input type="checkbox" id="hardware">${t('保留报告内的硬件和上下文', 'Include supplied hardware and context')}</label>
 <small id="feedback" role="status"></small><textarea id="preview" aria-label="Preview" readonly></textarea>
 <p class="warn">${t('GitHub 投稿提交后立即公开。报告包括模型名、版本、系统、时间和用时。请先检查身份线索。审核通过后进入公共数据库。', 'A submitted GitHub issue is immediately public. Check tags, versions, platform, timestamps and timings for identifying details. Registry inclusion requires review.')}</p>
 <label><input type="checkbox" id="agree"><span>${t('这是我本人运行的测试，同意公开报告并采用以下许可', 'I ran the test and agree to publish the report under')} <a href="https://github.com/ethannn0o0/orbit-check-registry/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT</a></span></label>
 <div class="links"><button class="btn primary" id="copyResult" disabled>1 · ${t('复制投稿', 'Copy submission')}</button><a class="btn" id="openIssue" aria-disabled="true" target="_blank" rel="noopener noreferrer">2 · ${t('去 GitHub 粘贴并提交', 'Paste on GitHub')} ↗</a></div>`;
  modal.showModal();
  $('#close').onclick = () => modal.close();
  let seq = 0;
  const toggle = () => {
    const enabled = $('#agree').checked && !!$('#preview').value;
    $('#copyResult').disabled = !enabled;
    $('#openIssue').setAttribute('aria-disabled', String(!enabled));
    if (enabled) $('#openIssue').href = issueForm;
    else $('#openIssue').removeAttribute('href');
  };
  $('#agree').onchange = toggle;
  async function preview() {
    const cur = ++seq;
    const file = $('#file').files[0];
    $('#agree').checked = false;
    $('#preview').value = '';
    $('#feedback').textContent = '';
    toggle();
    if (!file) return;
    try {
      if (file.size > 65536) throw Error();
      const data = await record(parseOne(await file.text()), $('#hardware').checked);
      if (seq !== cur || !modal.open) return;
      if (rows.some((s) => s.id === data.id)) {
        $('#feedback').textContent = t(
          '此报告已在库中。请运行一次新的实测。',
          'Already listed. Please run a fresh check.',
        );
        return;
      }
      $('#preview').value = contribution(data);
      $('#feedback').textContent = data.report.model.name + ' · ' + data.id;
    } catch {
      if (seq === cur)
        $('#feedback').textContent = t(
          '请选择完整的单份 EDIT-01 报告，需含摘要与逐轮检查结果。',
          'Use a single complete EDIT-01 report with a model digest and trial results.',
        );
    }
  }
  $('#file').onchange = preview;
  $('#hardware').onchange = preview;
  $('#copyResult').onclick = async () => {
    const text = $('#preview');
    try {
      await navigator.clipboard.writeText(text.value);
      $('#feedback').textContent = t(
        '已复制。请粘贴到新议题中并核对。',
        'Copied. Paste into a new issue and review.',
      );
    } catch {
      text.select();
      $('#feedback').textContent = t('请手动复制。', 'Copy the selected text.');
    }
  };
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-contribute]')) submitDialog();
});
window.addEventListener('hashchange', () => {
  if (location.hash === '#contribute' && !modal.open && rows.length) submitDialog();
});
async function start() {
  layout();
  const get = async (path) => {
    const r = await fetch('v1/' + path + '.json', { redirect: 'error' });
    if (!r.ok) throw Error();
    return r.json();
  };
  if (id) rows = [await get('records/' + id)];
  else {
    let next = 0;
    do {
      const data = await get(next ? 'catalog-' + next : 'catalog');
      rows.push(...data.records);
      if (
        data.next !== null &&
        (!Number.isSafeInteger(data.next) || data.next <= next || data.next >= 10000)
      )
        throw Error();
      next = data.next;
    } while (next !== null);
  }
  layout();
  if (location.hash === '#contribute') submitDialog();
}
start().catch(() => {
  main.textContent = t('暂时无法读取结果，请刷新页面。', 'Results unavailable. Please refresh.');
});
