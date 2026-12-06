<p align="center"><b>简体中文</b> · <a href="#english">English</a></p>

# Firefly Skills

[Firefly](https://github.com/Firefly-0423/Firefly-Agent) 的 Skills 市场。本 README 以 Firefly 1.2.0 为文档起点。仓库提供教流萤做某类事情的说明与参考资料，以及校验工具。

Skill 只有文字和参考文件，不含可执行程序。它能用哪些工具、能不能写文件，始终由 Firefly 的权限与审批决定。

## 当前状态

这是空白投稿基线：市场目录不收录任何 Skill，仓库保留贡献与验收规范、生成工具及 CI。投稿时注明目标 Firefly 版本；市场安装、启用和触发以该版本的实测结果为准。

## 写一个 Skill

需要 Node.js 24。

```bash
npm ci
npm run new-skill example-skill  # 生成 skills/example-skill/
npm test                         # 校验全部 Skills
npm run catalog                  # 更新 .claude-plugin/marketplace.json
npm run check                    # 核对已生成的市场目录
```

每个 Skill 放在 `skills/<id>/`：`SKILL.md`、`LICENSE`、`NOTICE.md`，可选 `references/`。目录文件 `.claude-plugin/marketplace.json` 与 anthropics/skills 的格式相同。`SKILL.md` 开头的 frontmatter：

```yaml
---
name: trip-planner          # 与文件夹同名，小写字母、数字和连字符
description: 什么时候用、什么时候不用（不超过 1024 字）
version: 0.1.0              # SemVer
modes: [work]               # 可选：chat / work / code，省略表示全部
effectKind: read            # 可选：read / mutation / verification / external_side_effect
---
```

投稿流程与验收见 [贡献指南](./CONTRIBUTING.md) 和 [验收模板](./docs/validation/TEMPLATE.md)。

## 校验规则

- `name` 与文件夹同名，描述非空且不超过 1024 字，版本号符合 SemVer，`modes` 与 `effectKind` 只能取 Firefly 认识的值。
- 必须带 `LICENSE` 和 `NOTICE.md`；不允许符号链接、可执行文件或脚本（`.exe`、`.ps1`、`.bat` 等），单个文件不超过 512 KB，整个 Skill 不超过 4 MB。
- CI 在 Windows 和 Linux 上运行校验，并核对目录文件与 `skills/` 一致。

## 许可

仓库工具采用 [MIT License](./LICENSE)，每个 Skill 以自己目录里的 `LICENSE` 为准，来源说明见 [NOTICE](./NOTICE)。流萤及《崩坏：星穹铁道》相关角色与知识产权归 HoYoverse / 米哈游所有，本项目为非官方、非商业的同人项目。

---

<a id="english"></a>

# Firefly Skills

The Skills marketplace for [Firefly](https://github.com/Firefly-0423/Firefly-Agent). This guide starts at Firefly 1.2.0 and covers task instructions, references, and the tools used to validate them.

A Skill is text and reference files only, never executables. Which tools it may use and whether it may write files is always decided by Firefly's permissions and approvals.

## Current status

This is an empty contribution baseline. The marketplace lists no Skills. The contribution and verification rules, scaffolding, and CI remain. State the exact target Firefly version and verify marketplace installation, activation, and triggering on that version.

## Write a Skill

With Node.js 24:

```bash
npm ci
npm run new-skill example-skill  # creates skills/example-skill/
npm test                         # validates every Skill
npm run catalog                  # updates .claude-plugin/marketplace.json
npm run check                    # checks the generated catalog
```

Each Skill lives in `skills/<id>/` with `SKILL.md`, `LICENSE`, `NOTICE.md` and optional `references/`. The catalog `.claude-plugin/marketplace.json` uses the anthropics/skills format. The frontmatter of `SKILL.md`:

```yaml
---
name: trip-planner          # same as the folder: lowercase letters, digits and hyphens
description: when to use it and when not to (at most 1024 characters)
version: 0.1.0              # SemVer
modes: [work]               # optional: chat / work / code; all when omitted
effectKind: read            # optional: read / mutation / verification / external_side_effect
---
```

See the [contribution guide](./CONTRIBUTING.md) and [validation template](./docs/validation/TEMPLATE.md).

## Validation

- `name` matches the folder, the description is non-empty and at most 1024 characters, the version is SemVer, and `modes` and `effectKind` use only values Firefly knows.
- A `LICENSE` and `NOTICE.md` are required; no symlinks, executables or scripts (`.exe`, `.ps1`, `.bat` and so on); files up to 512 KB and a Skill up to 4 MB.
- CI validates on Windows and Linux and checks the catalog against `skills/`.

## License

The tooling is [MIT](./LICENSE); each Skill follows the `LICENSE` in its folder; see [NOTICE](./NOTICE) for sources. Firefly and the Honkai: Star Rail characters and IP belong to HoYoverse / miHoYo; this is an unofficial, non-commercial fan project.
