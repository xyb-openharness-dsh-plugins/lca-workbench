# HTML 交互原型确认记录 · Leber 先天性黑矇（LCA）

> **状态：待用户确认（G2 ☐ 未签）。** 本文件记录"做出了什么、怎么自检的、哪些没验证"，不是"已确认"。
> 未签期间**不得**据此写业务实现。

## 一、原型标识

| 项 | 值 |
|---|---|
| 实际路径 | `prototypes/v0.1/index.html`（单文件，内联 CSS/JS，双击 `file://` 可开） |
| 版本 | `v0.1.0`（项目 `VERSION` 同为 0.1.0） |
| 内容摘要（SHA-256 前 12 位） | `index.html` = `1e3b2744c455` · `demo-data.js` = `e7c253828c09` · `primer-data.js` = `0adbc1743271` |
| 复核命令 | `node -e "const c=require('crypto'),f=require('fs');for(const p of ['prototypes/v0.1/index.html','prototypes/v0.1/demo-data.js','prototypes/v0.1/primer-data.js'])console.log(p,c.createHash('sha256').update(f.readFileSync(p)).digest('hex').slice(0,12))"` |
| 当前 SPEC / 场景 | `docs/SPEC.md`（G1 草案）+ `docs/SCENARIOS.md`（10 条）+ `docs/DIFF-MATRIX.md`（D1–D3） |

## 二、覆盖范围（5 个页签）

| 页签 / 模块 | `data-tab` | 对应差异 | 用户确认 |
|---|---|---|---|
| ① 视功能检查 | `vision` | D2（检查面） | ☐ 待确认 |
| ② 行为观察（畏光 / 眼球按压 / 光感 / 撞到东西） | `behavior` | D2（家长可观察面） | ☐ |
| ③ 康复与助学辅具 | `rehab` | D3 | ☐ |
| ④ 就诊与遗传咨询准备 | `care` | D1 + D3 | ☐ |
| ⑤ 疾病概要（整页四段） | `primer` | 36 号 | ☐ |
| 指标卡 | 固定高度 3D 翻面（`preserve-3d`，不上下展开） | — | ☐ |
| 一图秀 | 多指标分开画、单点不连线、写明不可比 | — | ☐ |
| 整页视图 | `history` 导航、返回与关闭双入口 | — | ☐ |
| 全局设置 | **主题 ≥2 套 + 大字 + 减少动效** | — | ☐ |
| 两套档案 A/B | A 婴幼儿刚确诊 / B 学龄长期随访 | D1 | ☐ |
| 版本 chip | 顶栏 + 页脚 | P1 | ☐ |

## 三、自检（验收方实做）

| 检查 | 方法 | 结果 |
|---|---|---|
| 零外部依赖 | 扫描 `index.html` | `import=0` / `fetch=0` / `http=0` |
| 五页签齐 | `data-tab` 统计 | `vision, behavior, rehab, care, primer` |
| 必备件 | 文本断言 | `preserve-3d` ✓ / 一图秀 ✓ / `history` ✓ / 主题 ✓ / 大字 ✓ / 减少动效 ✓ / 固定出口句 ✓ |
| 疾病概要门禁 | `node scripts/check-primer-links.mjs` | **37 项断言 → 36 通过 / 0 失败**（L13 固定出口 ✓） |
| 项目检查链 | `npm run check` | **exit 0** |
| 闭环审计 | `npm run audit:loop` | **15 pass / 6 skip / 0 fail（21 条）** |
| 文案红线 | `check-wording` | 扫描 4 个文件 / 8 条规则，0 命中 |
| 底本残留 | `check-derivative-leftovers` | 扫 40 个文件 / 25 条词表，0 命中 |
| **JS 真的在跑（DOM dump）** | `chrome --headless=new --dump-dom file:///…/index.html` | **DOM 149,960 字节**；渲染出 `.statuscard`（含「档案 B · 学龄长期随访」）、**8 张 `.mcard`**、`.chart-wrap`、5 个 `[data-tab]` |
| **浏览器断言（CDP）** | 自写探针（`--headless=new --remote-debugging-port` + Node 24 内置 WebSocket，未装任何 npm 包） | **73 条断言 / 73 通过 / 0 失败**。含：翻面后卡高 276→276px 不变、隐藏面 inert、跨分档条数 eosrd 3 / lca 2、切档不换 `profileId`、主题 3 套实测换色 `#FAF7F0→#161A1D`、大字 14px→18.48px、减少动效 `data-motion=reduce`、整页 3 层 Esc 只退一层、关闭后 `scrollY 260→260` + 焦点回归、`history.state.pv=1`、**fetch/xhr = 0/0**、运行时 0 报错、深链 `#page=primer` 可开 |
| **390 / 1440 两档实测** | CDP `Emulation.setDeviceMetricsOverride` | 390×844：`scrollWidth=390 = clientWidth=390`（无整页横溢）、图表容器内可横滚、指标卡 1 列；1440×900：`scrollWidth=1425 = clientWidth=1425`、指标卡 2 列 |

## 四、未验证（不许当成已通过）

1. **官方探针未执行**：`probe-page-view.mjs` / `probe-disease-primer.mjs` 需要 http server + puppeteer-core，本机未装；A1–A10 / P1–P8 的**官方编号**未被跑过，本轮只有自写 CDP 断言覆盖同类判据（见上表）。**不得引用「A1–A10 全过」。**
2. **未做截图**：只有 DOM 与数值断言，无视觉截图比对；视觉回归未验证。
3. **未验证真机宿主**：未装 tgz、未进 DSH Desktop，`file://` 与真实 iframe 内的行为差异未测。
4. **未做用户确认**：无预览、无反馈、无签署 —— **G2 未签**。
5. **医学内容未核对**：0 访谈、0 🩺 复核；概要四段与场景来自公开来源摘录，未取得原件处标「据二次来源」（S12/S19）。

## 五、待用户确认的问题（确认后才可进实现）

1. 「视功能检查」与「行为观察」拆成两个页签，是否符合实际记录习惯（还是应该一页两栏并置）？
2. 分档（LCA / EOSRD）用状态卡切换 + 修订史，是否够用？
3. 助学辅具清单是否需要导出成给学校看的单页？
4. 复诊准备默认区间（90 天）与包含项是否合适？
5. 品牌占位名「小曦宝 LcaPal」是否保留？
