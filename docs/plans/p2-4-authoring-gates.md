# P2-4 外部 Skills 作者校验（4A）
状态：已确认，进行中。本地独立验收，不发布。
基线：firefly-skills/main 32ffccdd6e6ddd6ce14b7d4b94ce642ff529d0e1。来源：[任务卡](https://app.notion.com/p/4356cd00e46881df8fa6c5f78ddfbd2b)。

1. 在 tools/skills.mjs 的实际投稿入口（同时供目录生成与 CI 使用）限制完整 SKILL.md（含 YAML）的预算：同主仓 gpt-tokenizer 3.4.0 / o200k_base，以普通文本计数，5000 含边界。保留既有单文件、目录总字节与文件数上限。
2. 只许纯文本根文件及单层 references/ 文本；拒绝脚本、可执行文件、链接与深层嵌套，校验不能跟随链接。二阶引用不得绕回另一项 Skill。
3. 检验可选 recommendedPlugins（既有反向域名 ID，非法类型与值拒绝）及 minHostVersion（单一 SemVer，不是范围）。缺省沿用旧格式、不加权限；不修改市场目录协议。
4. docs/authoring/plugin-development/SKILL.md 为独立作者模板，用同一个校验器及公开 CI 验证，但绝不出现在 skills/ 或市场目录。说明 Tier 0/1、五项 ACI、推荐/审批边界与 1.2.x 兼容工件。
5. 验证：先在基线跑 npm ci、npm test、npm run check；记录新用例 RED→GREEN、5000/5001、路径/链接、合法非法 ID 和 SemVer、模板名称与目录隔离，结束时检查空目录未改及 git diff --check。25K 真实送模与安装/行为属于主仓，不在这里冒称通过。

6. 经兼容审查，原 1.2.x 市场 URL 排除新字段/不受旧审查器支持的投稿；扩展版用独立本地投影。升级可将新版本留在 `p2-skills/<id>`，不覆盖 `skills/<id>` 的兼容字节。用原版 v1.2.2 宿主代码离线回放旧路径与强制误投的对照。
