# MILESTONE-EVIDENCE · Leber 先天性黑矇（LCA）工作台

> 纪律：**没有证据，不算完成。** 每条结论必须回指到这里的证据条目；回指不到的降级为「未验证」。
> 本文件由**验收方（lead）**在开发方交付后独立复核补写 —— 证据产生者 ≠ 检查者（LESSONS L114）。
> 环境：Windows 11 · Node v24.22.1 · 脚手架 `xyb-workbench-starter`（rc.70 + 门禁修复补丁）。

## M0 起盘

| 交付物 | 证据 | 状态 |
|---|---|---|
| 认领 Issue | `xyb-openharness-dsh-plugins/.github#135`（claim / claimed / triage，已 `/claim` 指派） | ✅ |
| 私有孵化仓 | `xyb-openharness-dsh-plugins/lca-workbench`（visibility=private，default_branch=main） | ✅ |
| 脚手架初始化 | `node scripts/init.mjs …` → `files=283`，exit 0 | ✅ |
| 门禁同步 | 从脚手架 PR #7 分支同步 `check-patient-create.mjs` / `check-trial-chain.mjs` / `check-primer-links.mjs` | ✅ |

## M1 调研

| 交付物 | 证据 | 状态 |
|---|---|---|
| `docs/USER-RESEARCH.md` | 10171 B：证据分层 + 缺口清单 + **0 访谈声明** | ✅ |
| `docs/BRIEF.md` | 覆盖模板：代表谁 / 10 条核心场景 / 三条差异 / 什么算成功 / 三层信息边界 / 硬约束 | ✅ |
| `docs/SCENARIOS.md` | 9684 B：S1–S10（触发→动作→产物）+ 角色 + 覆盖对照 + 待拍板 | ✅ |
| `docs/DIFF-MATRIX.md` | 11890 B：D1 基因型与表型分档 / D2 视功能检查与家长可观察行为分轨（不合成"视力评分"）/ D3 低视力康复与助学辅具独立清单 | ✅ |
| `docs/SPEC.md` | 6368 B，G1 草案 | ✅ |
| `research/PRIMER-DRAFT.md` | 12216 B：36 号四段 + 来源行 | ✅ |
| `research/SOURCES-LEDGER.md` | 10923 B：S 编号账本 + 原件/二次来源分列 | ✅ |

## M2 HTML 原型

| 交付物 | 摘要（SHA-256 前 12 位） |
|---|---|
| `prototypes/v0.1/index.html` | 114195 B · `1e3b2744c455` · 5 页签 `vision / behavior / rehab / care / primer` |
| `prototypes/v0.1/demo-data.js` | 36443 B · `e7c253828c09` · 两套演示档案（A 婴幼儿刚确诊 / B 学龄长期随访） |
| `prototypes/v0.1/primer-data.js` | 17769 B · `0adbc1743271` · 四段 + sources |
| `docs/PROTOTYPE-REVIEW.md` | 验收方补写（路径/版本/摘要/自检/**G2 未签**/待拍板） |
| `docs/ACCEPTANCE.md` | 分层验收矩阵 + 未验证清单 + 待决定项 |

**零依赖断言（验收方复跑）**：`import=0`、`fetch=0`、`http=0`；5 页签齐；`preserve-3d` / 一图秀 / `history` / 主题 / 大字 / 减少动效 / 固定出口句 **全部存在**。

## 门禁实测（验收方独立复跑）

| 命令 | 结果 |
|---|---|
| `npm run check` | **exit 0** |
| `npm run audit:loop` | **15 pass / 6 skip / 0 fail（共 21）**，exit 0 |
| `node scripts/check-primer-links.mjs` | **37 项结构断言 → 36 通过 / 0 失败**，exit 0 |
| 文案红线 | `check-wording` 0 命中（文档中出现的禁词均为"规则原文引用"，非患者可见文案） |
| 脱敏 | 无本机绝对路径 / 无 token / 无真实患者信息 |

## 未验证清单（分层，不许互相替代）

- **浏览器层**：本机有 Chrome，但**本轮未跑** DOM dump / CDP 断言；`probe-page-view` / `probe-disease-primer` 需 `puppeteer-core`，未执行（exit 2）。**这是本台与本批其它三台的主要差距**。
- **两档宽度**：390 / 1440 未实测，只有 CSS 层推断。
- **两套档案切换不串档**：未实际点击走查。
- **打包层**：未 `npm pack`（M2 不发包）。
- **装机层 / Desktop 真加载（V2）**：本机未装 DSH Desktop，**未验证**。
- **业务闭环（V3）**：G2 未签，未写业务实现。
- **医学层**：**0 访谈、0 🩺 复核**。
- **`npm run audit`（conformance）**：仍有脚手架结构 fail（M5 才归零），不属本阶段范围。

## 闸口状态

| 闸口 | 状态 |
|---|---|
| G1 需求与范围 | ☐ **未签**（BRIEF / SPEC / SCENARIOS / DIFF-MATRIX 已交草案） |
| G2 HTML 原型 | ☐ **未签** |
| G3 数据契约 | ☐ **未签**（未建表、未写迁移） |

## 待用户拍板

1. 「视功能检查」与「行为观察」是否应合成一页两栏（当前拆两个页签）；
2. 分档切换 + 修订史是否够用；
3. 助学辅具清单是否要导出成给学校的单页；
4. 复诊准备默认区间（90 天）与包含项；
5. 品牌占位名「小曦宝 LcaPal」是否保留。
