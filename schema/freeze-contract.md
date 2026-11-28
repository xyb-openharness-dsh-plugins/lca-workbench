# Schema 冻结契约（小明眸宝 LcaPal · Leber 先天性黑矇 · 罕见病 R3 #43）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`0f0a80076000fa406f056f5885991c0905a32ae24ceaacc9985b9e6c75e779dc`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；RPE65/CEP290/GUCY2D 等基因检测原文、ISCEV 全视野 ERG（ffERG）、FST 全视野光阈值与 MLMT 移动迷宫记录仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
