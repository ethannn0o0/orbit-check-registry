const site = 'https://ethannn0o0.github.io/orbit-check-registry/';
export function findReport(href) {
  if (typeof href !== 'string' || !href.startsWith(site)) return null;
  return href.slice(site.length).match(/^r\/([a-f0-9]{24})\/?$/)?.[1] || null;
}

// Build from reviewed snapshot labels and validated IDs only. Never read topic
// text, call a remote API, load images, or forward the URL of the forum.
export function decorate(element, snapshot) {
  for (const old of element.querySelectorAll('section.orbit-check-report')) old.remove();
  const seen = new Set();
  const zh = element.ownerDocument.documentElement.lang?.toLowerCase().startsWith('zh');
  const t = (a, b) => (zh ? a : b);
  for (const anchor of element.querySelectorAll('a[href]')) {
    if (anchor.closest('pre,code,blockquote,aside.quote')) continue;
    const id = findReport(anchor.getAttribute('href'));
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const make = (tag, label) => {
      const node = element.ownerDocument.createElement(tag);
      if (label) node.textContent = label;
      return node;
    };
    const card = make('section');
    card.className = 'orbit-check-report';
    const title = make('strong', 'Orbit Check · EDIT-01');
    const summary = make('span');
    const known = snapshot[id];
    if (known) {
      title.textContent += ' · ' + known.name;
      summary.textContent =
        t('基准实测', 'Lab') +
        ' · OpenCode ' +
        known.opencode +
        ' · Ollama ' +
        known.ollama +
        ' · ' +
        t('原生调用 ', 'Native ') +
        known.native +
        ' · ' +
        t('编辑通过 ', 'Edits passed ') +
        known.score;
    } else {
      summary.textContent = t('查看实测记录', 'Look up report') + ' · ' + id.slice(0, 8);
    }
    card.append(title, summary);
    const actions = make('div');
    for (const [path, label] of [
      ['r/' + id + '/', t('查看与复测', 'Review and retest')],
      ['v1/records/' + id + '.json', t('报告 JSON', 'Report JSON')],
      ['#contribute', t('贡献新结果', 'Contribute a test')],
    ]) {
      const a = make('a', label + ' ↗');
      a.href = site + path;
      a.target = '_blank';
      a.rel = 'noopener noreferrer nofollow';
      actions.append(a);
    }
    card.append(actions);
    element.append(card);
    if (seen.size >= 3) break;
  }
}
