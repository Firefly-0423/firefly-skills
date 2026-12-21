# P2-4 作者校验进度
基线：firefly-skills/main 32ffccdd6e6ddd6ce14b7d4b94ce642ff529d0e1；本地隔离分支 work/p2-4-local。
- [x] 原版 npm ci、17/17 测试、原目录 check 通过。
- [x] 第一批 26 项测试中 20 项按预期失败；实现后全部通过。Git index 100755、120000 两项先失败，再通过。单 Skill 4999、5000 可列、5001 阻断；UTF-8、平层引用、脚本/软链及原有体积/文件数门禁均有实测。
- [x] 独立评审找出旧市场误投/模板祖先 symlink 的缺口：双渠道与父级 junction 的 5 项用例先失败后通过；旧版不认识的其余元数据也从旧渠道排除。旧目录与初始 Git blob 相同，现代索引也为空；没有成品 Skill 或插件上架。
- [x] 冻结 o200k_base 3.4.0（普通文本、无修改原换行）共同向量。作者模板位于 docs/authoring，不加入市场；在 npm run check 中按名读取、预算 590 tokens，并通过人工核对 Tier 0/1、五类 ACI、兼容及推荐边界。
- [x] v1.2.2 原源码（97059540b0fcdebed6150b5c90788900a493dce7）与匹配解析依赖，本地离线跑发现、声明和内容审阅：合成样本 skills/demo 按固定旧 URL 发现、匹配测试审阅通过；强行把现代样本误交旧读者，因 minHostVersion 明确拒绝，不剥去该字段。并未进行真实宿主安装或授予能力。复现：node tools/verify-legacy-reader.mjs <本机 Firefly-Agent checkout>。
- 验收范围：仅外部 Skills 4A。目标 Windows Node 24 与当前本地 Node 26 执行全仓测试和目录校验；没有触发 GitHub Actions、发布、Linux 实机或真正的市场安装。主仓 25K 总量与真实模型请求不归本仓证明。
