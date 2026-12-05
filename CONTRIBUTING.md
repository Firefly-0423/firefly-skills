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

| 状态 | 至少提供的证据 |
| --- | --- |
| 仓库校验通过 | CI 和目录生成结果 |
| 目标宿主已审查 | 来源、路径、精确提交、内容摘要和文件许可已绑定；静态 CI 不算市场审查 |
| 已安装并启用 | 真实目标宿主中的安装和启用状态、模式、清单中实际的运行时 ID；安装不等于已触发 |
| 行为已验证 | 正例、近似反例、缺工具／资料三条；同模型、同输入、权限和工具下分别跑旧版或无 Skill、以及新版，记录正文加载及产物 |

用新会话测试自动选择，手动点名加载单独记录。发版前查 [1.2.1 的固定审查表](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/src/main/knowledge/skills/external-reviews.ts) 和 [内置清单](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/vendor/firefly-skills/skills-manifest.json)；不绕过市场审核，不把同名内置版误当新版本。

## 4. 第一轮保留层级建议

- **核心**：`ai-cs-research`、`general-learning`。1.2.1 审查的是固定的历史内容，不代表主分支最新内容自动通过。
- **下一候选**：`jupyter-notebook`。已有[有限行为对照](docs/validation/jupyter-notebook-0.1.0.md)，但还需把 Notebook 内核运行、桌面市场和实际触发分开验证。
- **观察**：`diagram`、`document-reader-validation`、`knowledge-workspace`。先用一个必要场景验证差异，再决定是否收录；`plugin-development` 的契约说明优先并回插件指南。
- **不急着新增**：[PR #11](https://github.com/Firefly-0423/firefly-skills/pull/11) 的 `skill-authoring` 方法适合放贡献文档；`firefly-frontend-design` 先与内置前端技能做对照，证明能补上真实 Firefly 界面验收缺口才收录。

这些层级不改变现有市场。退役另开 PR，保留已审查历史与用户已装内容。旧宿主可能从审查表[补回不在当前目录里的条目](https://github.com/Firefly-0423/Firefly-Agent/blob/v1.2.1/src/main/knowledge/skills/external-service.ts#L425-L439)，从新目录去掉不等于旧机器立即下架或卸载。

## 5. GitHub 参考

| 参考 | 借鉴 | 不照搬 |
| --- | --- | --- |
| [Agent Skills 规范](https://github.com/agentskills/agentskills) | 元信息、正文、参考资料按需加载 | 不照搬某个客户端独有工具或权限 |
| [Anthropic skill-creator](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/SKILL.md) | 同题对照、测试近似反例 | 不带 Claude CLI、外部评估后台，也不复制已有内置技能 |
| [OpenAI Jupyter Notebook](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/jupyter-notebook/SKILL.md) | 实验／教程结构、避免把陈旧输出当成新运行 | 不带上游生成脚本、模板路径或内核 |

## Contributing (English)

A Skill guides existing capabilities; it does not add tools. Define an actual user task, a near miss, the target host/modes/tools and an observable improvement over a built-in or existing Skill. Keep instructions compact, use one-hop references, and never widen permissions. Document pinned upstream sources and file-level licenses in `NOTICE.md`, and include `LICENSE`.

On Node.js 24, run `npm ci`, `npm test`, `npm run catalog` when listings change, and `npm run check`. Use a ready-for-review PR against `main`. Report catalog/CI, pinned host review, installation/activation, and behavior evidence separately. Preserve reviewed history and existing installations when retiring a listing.
