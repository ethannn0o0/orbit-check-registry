# DiffBrew Registry · 模型兼容性数据库

Compare actual file edits across OpenCode and Ollama versions. [Read the SudoCafe retest](https://sudocafe.com/t/topic/54).

按模型摘要、操作系统和工具版本对照实测结果。欢迎提交成功、部分成功和失败的报告。[中文复测指南](https://github.com/ethannn0o0/orbit-check/blob/main/README.zh-CN.md) · [论坛讨论](https://sudocafe.com/t/topic/54)

[DiffBrew website](https://ethannn0o0.github.io/orbit-check/) · [Browse results](https://ethannn0o0.github.io/orbit-check-registry/) · [Download DiffBrew](https://github.com/ethannn0o0/orbit-check/releases/latest) · [Discussions](https://github.com/ethannn0o0/orbit-check/discussions) · [JSON API](https://ethannn0o0.github.io/orbit-check-registry/v1/catalog.json)

A public, versioned collection of real OpenCode + Ollama file-edit measurements. Fourteen lab reports (42 edit attempts) came from one Windows PC. Each lab page links to a model-specific retest guide. Community reports are self-reported. Review checks evidence and consistency. A record ID deduplicates a measurement and cannot prove a person's identity or execution.

## Contribute a measurement

1. Run [DiffBrew](https://github.com/ethannn0o0/orbit-check) on your computer. Failed and partial runs matter. Use a locally installed model with a digest. Export one completed EDIT-01 report.
2. On the [registry](https://ethannn0o0.github.io/orbit-check-registry/), select **Contribute**. The file is processed in your tab. Check model tag, platform, UTC timestamp, versions, timings and optional hardware. No logs, secrets or private model names. Hardware is off by default.
3. If you ran the test and agree to [the MIT license](https://github.com/ethannn0o0/orbit-check-registry/blob/main/LICENSE), copy the contribution, open a new GitHub issue, paste and review it. Include the model tag in the title. GitHub sign-in is required. The issue, its contents and your GitHub profile are public immediately on submission. Only reviewed results appear in the registry.
4. In [Discussions](https://github.com/ethannn0o0/orbit-check/discussions), include the permanent record URL, versions and the one setting you changed. Use any language. To request correction or removal, reference only the ID in a new issue. Public git history, issue copies and third-party downloads may persist.

## 中文投稿

先在本地运行一次真实的 EDIT-01 文件编辑检测。失败与部分成功的结果也欢迎提交。到[公共数据库](https://ethannn0o0.github.io/orbit-check-registry/)点「贡献实测」，选择单份 JSON 并检查预览。只在浏览器本地解析，硬件默认省略。请检查模型标签、系统、版本、时间戳和用时。

确认是自己的实测并同意 MIT 后，复制完整投稿，在 GitHub 登录并粘贴到新议题，核对后自行提交。议题内容和 GitHub 署名立即公开。经过维护者审核后才收录。需要更正或撤回时，请用记录编号开议题。历史提交和其他人已下载的副本可能保留。欢迎使用任何语言在讨论区交流。

## HTTP API

All reads use HTTPS without a login. Relative paths use [the site root](https://ethannn0o0.github.io/orbit-check-registry/).

| Path | Shape |
| --- | --- |
| `v1/status.json` | Counts, latest test timestamp and API version |
| `v1/catalog.json` | First 100 results in an `orbit-check/1` envelope. When `next` is numeric, request `v1/catalog-<next>.json` until null |
| `v1/records/<id>.json` | One importable result and any approved discussion references |
| `r/<id>/` | Permanent bilingual report page with Open Graph metadata for forum previews |

Issue intake and human approval run separately from the read-only site. No database credentials, desktop listeners, or forum API keys are exposed to visitors. Data files are stored in Git. The current catalog limit is 10,000 reports.

## Discourse report cards · 论坛报告卡片

[Download the optional component](https://ethannn0o0.github.io/orbit-check-registry/Orbit-Check-Discourse.zip) · [Source](discourse) · [Discourse JS API](https://meta.discourse.org/t/theme-developer-tutorial-6-using-the-js-api/357801)

Try it on a separate test forum first. Install the ZIP as a theme component and attach it to a test theme. Paste a public [report permalink](https://ethannn0o0.github.io/orbit-check-registry/r/ac3ad349f7cce796e3bc9eb5/) into a post. The component uses the Discourse post decorator to show retest, JSON and contribution links. Known lab records show their bundled snapshot. Other valid record URLs offer a lookup. The decorator makes no requests and uses no forum API keys. Discourse's own link previews may still fetch public links. Disable the component by detaching it from the theme. Component tests use a simulated post DOM. Validate against the target Discourse build before enabling it for members.

可选的论坛组件只增强本站的标准报告链接，忽略引用块、代码块和重复链接。每篇帖子最多显示三张卡片，基准报告展示内置实测摘要，其他报告提供查询入口。卡片支持查看与复测、下载 JSON、贡献新结果。组件自身不请求外部数据，不写入站点数据库。请先用独立测试站验证主题与版本兼容性。

## Maintain the registry

Use Node 24 or newer. Run `node --test` and `node scripts/build.mjs` from this repository. Serve the generated public directory over localhost. The repository's Pages source is GitHub Actions.

1. Verify the issue author attests to their own test and the MIT declaration. Review the model name, versions, optional hardware, evidence, unusual timings, duplicates and personal fields. Reject suspicious reports or ask for a clean rerun. Do not run submitted commands.
2. Run **Actions → Registry → Run workflow** on main with the open issue number and an empty approval field. Read the normalized result in the job summary. The first run never writes a report.
3. To accept, run again with the same issue number and the exact approval fingerprint. Changed measurement or device fields invalidate approval. The workflow rebuilds and validates the site before committing a new report. Use the report ID for corrections. Close invalid issues without approving.
4. To attach a public thread, add a mapping in `data/links.json` from record ID to an object with a numeric `discussion` in the DiffBrew repository or a verified public canonical HTTPS `discourse` topic URL ending with `/t/topic/NUMBER`. Never link a restricted site. A main-branch push rebuilds the site.

Code is MIT licensed. The published test data in this repository is available under [the MIT license](https://github.com/ethannn0o0/orbit-check-registry/blob/main/LICENSE). This covers the measurements only. Model weights and third-party software are excluded.
