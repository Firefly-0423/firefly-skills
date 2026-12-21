# 投稿与审核 / Contributing

## 1. 什么值得做成 Skill

**Skill 教流萤用已有能力完成一类任务，不提供新工具、窗口或存储。** 若任务需要新的可执行能力，走 [插件仓库](https://github.com/Firefly-0423/firefly-plugins)；若只是维护者的投稿要求，放贡献文档，不占市场条目。

提交前先写一段接入设计：用户会怎样提问、希望拿到什么、哪些相似任务不应触发、目标 Firefly 版本和模式、所需工具及效果类型。先在目标宿主核对内置与已收录技能：有重叠就做同题对照，能指出一个原来会漏而新版能稳定做对的验收项，再考虑单独收录。

## 2. 编写与接入

1. 从最新 `main` 开工作分支。Node.js 24 下运行 `npm ci`、`npm run new-skill <id>`。名称用小写字母、数字和连字符，目录与 `name` 同名；检查目录和目标宿主的内置名称，已发布 ID 不轻改。
2. 写清 `description` 的适用和不适用场景（不超过 1024 字符）；声明 SemVer、模式和实际影响。正文只放常用步骤、判断和限制，详情由正文直接指到 `references/`，不要让模型沿长链找规则。技能不带可执行脚本，不要求下载并执行、跳过审批或自行扩大授权。
3. 提供 `LICENSE` 和 `NOTICE.md`。参考外部项目时记录上游 URL、固定提交、相关文件、各文件许可、采用和不采用的部分；只借鉴思路时写清未复制内容。宿主及 Skill 仓的许可与安全范围取更严格者。
4. 跑 `npm test`。收录变化用 `npm run catalog` 重新生成 `.claude-plugin/marketplace.json`；提交前跑 `npm run check` 和 `git diff --check`。使用正式 PR，说明当前状态和没跑过的验证，改已有 Skill 正文或行为需升版本。

## 3. 四种状态分别记录

新增 Skill 或改变触发、行为时，使用[验收模板](docs/validation/TEMPLATE.md)，区分实际结果与未验证项。

| 状态 | 至少提供的证据 |
| --- | --- |
| 仓库校验通过 | CI 和目录生成结果 |
| 目标宿主已审查 | 来源、路径、精确提交、内容摘要和文件许可已绑定；静态 CI 不算市场审查 |
| 已安装并启用 | 真实目标宿主中的安装和启用状态、模式、清单中实际的运行时 ID；安装不等于已触发 |
| 行为已验证 | 正例、近似反例、缺工具／资料三条；同模型、同输入、权限和工具下分别跑旧版或无 Skill、以及新版，记录正文加载及产物 |

用新会话测试自动选择，手动点名加载单独记录。发版前查 [1.2.1 的固定审查表](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/src/main/knowledge/skills/external-reviews.ts) 和 [内置清单](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/vendor/firefly-skills/skills-manifest.json)；不绕过市场审核，不把同名内置版误当新版本。

## 4. 新目录与旧版本

当前仓库目录从零开始，不继承任何历史 Skill，也不复用旧 ID。退役内容仍可从 Git 历史查阅，并保留原提交上的许可证和归属说明。其他仓库的宿主内置 Skill、固定审核记录以及用户机器上已安装的 Skill 不由本目录管理。

Firefly 1.2.1 可能从其审查表[补回不在当前目录里的历史条目](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/src/main/knowledge/skills/external-service.ts#L425-L439)；空目录不等于旧宿主不会展示历史审核版本，也不会自动卸载现有安装。

## 5. GitHub 参考

| 参考 | 借鉴 | 不照搬 |
| --- | --- | --- |
| [Agent Skills 规范](https://github.com/agentskills/agentskills) | 元信息、正文、参考资料按需加载 | 不照搬某个客户端独有工具或权限 |
| [Anthropic skill-creator](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/SKILL.md) | 同题对照、测试近似反例 | 不带 Claude CLI、外部评估后台，也不复制已有内置技能 |
| [OpenAI Jupyter Notebook](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/jupyter-notebook/SKILL.md) | 实验／教程结构、避免把陈旧输出当成新运行 | 不带上游生成脚本、模板路径或内核 |

## Contributing (English)

A Skill guides existing capabilities; it does not add tools. Define an actual user task, a near miss, the target host/modes/tools and an observable improvement over a built-in or existing Skill. Keep instructions compact, use one-hop references, and never widen permissions. Document pinned upstream sources and file-level licenses in `NOTICE.md`, and include `LICENSE`.

On Node.js 24, run `npm ci`, `npm test`, `npm run catalog` when listings change, and `npm run check`. Use a ready-for-review PR against `main`. Report catalog/CI, pinned host review, installation/activation, and behavior evidence separately. Preserve reviewed history and existing installations when retiring a listing.

## P2-4 投稿与兼容检查（本地及 CI）

- `SKILL.md` 整份文件（包括 YAML、换行、正文）最多 **5000 tokens**；使用锁定的 `gpt-tokenizer@3.4.0 / o200k_base` 按普通文本计算，不使用字符数估算。三阶披露中的运行期总预算 25,000 由宿主负责，不是每一层各 25,000。
- 投稿包仅包含根部 `SKILL.md`、`LICENSE`、`NOTICE.md` 及可选 `references/<name>.md|.txt`。不接受深层目录、嵌套 `SKILL.md`、二进制文件、可执行模式、链接或脚本。CI 作者校验用的 `tools/` 不属于 Skill 包。保留既有 512 KiB/文件、4 MiB/Skill 和最多 200 个文件的限制。
- `recommendedPlugins` 可省略；如填写，只能是最多 32 个不重复的正式插件反向域名 ID。推荐不安装、不启用、不授权。`minHostVersion` 可省略；填单个完整 SemVer，不填范围。旧宿主可能拒绝含新字段的清单；为旧版保留可用且确实兼容的旧工件，不删去真实版本下限，发布前在目标宿主核验。市场目录格式不随这两个字段变化。
- [plugin-development 作者模板](docs/authoring/plugin-development/SKILL.md) 在市场外独立维护；`npm test` 与 `npm run check` 均验证它；不要复制到市场来通过校验。

**旧读者与扩展读者分流。** 固定旧目录 `.claude-plugin/marketplace.json` 只登记旧原生元数据形状可辨识的条目；含 `recommendedPlugins`（即使为空）或 `minHostVersion` 的文件绝不进入旧目录。新目录 `.claude-plugin/marketplace.p2.json` 是本地显式 opt-in 的投影，默认生产来源不变。如同一 slug 要同时支持两代宿主，旧的原文和来源留在 `skills/<id>`，把新稿放入 `p2-skills/<id>`（现代投影优先该路径）；不能把旧包路径原文覆盖后宣称兼容。路径改变仍须按目标宿主重新核验来源、提交与包字节。能在目录里看到仅表示候选，**不是**已获许可或已安装。

本地复核原版：`node tools/verify-legacy-reader.mjs <含 v1.2.2 Git 对象与对应依赖的 Firefly-Agent checkout>`。该程序从固定标签提交读取未经改动的旧发现、声明核对及内容审阅代码，只替换离线测试传输，不运行 Electron 或使用任何真实用户数据。
