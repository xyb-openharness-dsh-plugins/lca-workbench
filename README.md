# 小明眸宝 LcaPal · Leber 先天性黑矇（LCA）工作台

留给 Leber 先天性黑矇（LCA）与早发严重视网膜营养不良（EOSRD）患儿家长的本机优先工作台：**把客观检查报告原文与日常视觉行为分轨记清楚，把基因型、电生理、光阈值与移动迷宫设备差异标出来，在就诊前整理好一张纸。** 它不判断病情、不给方案、不预测。

- **病种定位**：Leber 先天性黑矇（Leber Congenital Amaurosis，LCA，涵盖 EOSRD 谱系），国家卫生健康委《第二批罕见病目录》（2023 年）/ 《86个罕见病病种诊疗指南（2025年版）》（第 43 项，PDF 目录页码 251）
- **项目标识**：`lca-workbench` · `@xyb-community/lca-workbench` · 罕见病 R3（儿童/遗传型）Issue `#135` 续建
- **品牌名称**：**小明眸宝 LcaPal**（承接既有 M0–M2 孵化草案，续建正式升级为「小明眸宝 LcaPal」，精准映射 LCA 患儿早期重度黑矇至重见光明之守护愿景，完整保留 G1 草案与交互原型精华）
- **目标用户**：LCA / EOSRD 患儿代记家长（Caregiver Proxy · 学龄期基因治疗随访 林小朗 vs 幼儿早期刚确诊干预 周小瞳）
- **版本阶段**：**v0.1.0 生产级工作台**（M0–M2 既有孵化接管 → 推进 M3–M7 生产级落库）
- **原型入口**：[prototypes/v0.1/index.html](prototypes/v0.1/index.html) — 双击即开，零外链
- **诚实声明**：**本轮 0 访谈 · 0 临床审校**：所有演示数据均为虚构合成档案，仅作病历归档与复诊沟通准备，不生成任何诊断、分期、因果推导或用药建议（见 [docs/USER-RESEARCH.md](docs/USER-RESEARCH.md)）

先读 [AGENTS.md](AGENTS.md) 与 [docs/DEV-PLAN.md](docs/DEV-PLAN.md)；需求见 [docs/BRIEF.md](docs/BRIEF.md)，规格见 [docs/SPEC.md](docs/SPEC.md)，
场景见 [docs/SCENARIOS.md](docs/SCENARIOS.md)，差异见 [docs/DIFF-MATRIX.md](docs/DIFF-MATRIX.md)，
原型确认见 [docs/PROTOTYPE-REVIEW.md](docs/PROTOTYPE-REVIEW.md)，证据见 [docs/MILESTONE-EVIDENCE.md](docs/MILESTONE-EVIDENCE.md)。

---

## 家长代记视角（Caregiver Proxy）与 7 大临床焦点

LCA 作为儿童致盲性早发遗传性视网膜病变，患儿通常在出生后数月至幼儿期起病，无法自主表达与操作工作台。工作台的核心使用者为**代记家长（如林妈妈、周爸爸）**。系统坚守三层信息边界，深化 7 大临床焦点：

1. **致病基因分型原件抄录与家系验证**：
   - 覆盖已报道的主要致病基因：*RPE65* (LCA2)、*CEP290* (LCA10)、*GUCY2D* (LCA1)、*CRB1* (LCA8)、*AIPL1* (LCA4)、*RDH12* (LCA13) 等 20+ 基因；
   - 严格照抄基因报告中的核苷酸/氨基酸变异位点、转录本编号、外显子/内含子位置及双亲家系验证状态，零主观致病性判断。
2. **全视野视网膜电图（ffERG）客观电生理分轨**：
   - 记录符合 ISCEV 标准的暗适应 0.01（DA 0.01 视杆反应）、暗适应 3.0（DA 3.0 混合反应 a/b 波）、明适应 3.0（LA 3.0 视锥反应）及 30Hz 闪烁光反应；
   - LCA 患儿波形多为严重消退或记录不到，客观记录振幅微伏（μV）原值，绝不连线跨设备或不同镇静条件的记录。
3. **全视野光阈值测试（FST）全视野光刺激敏感度记录**：
   - 针对超低视力患儿记录暗适应全视野光阈值测试（Full-field Stimulus Testing, FST）；
   - 记录白光（White）、蓝光（Blue 448nm）、红光（Red 635nm）刺激下的敏感度阈值（dB），直观呈现视网膜暗适应敏感度基线与随访变化。
4. **多亮度移动迷宫（MLMT）通行能力追踪**：
   - 记录多亮度移动迷宫测试（Multi-Luminance Mobility Test, MLMT）的标准化指标：
     - 通行照度级别（Pass Lux Level，0–6 级，对应 400 lux 到 1 lux）；
     - 双侧眼/单眼路线通行记分（Passing Score）；
     - 迷宫导航穿行耗时（秒）。
5. **Luxturna 基因治疗视网膜下注射与术后激素阶梯递减**：
   - 记录 voretigene neparvovec-rzyl（Luxturna）AAV2 视网膜下微量注射手术日期、注射眼别、载体剂量（vg）；
   - 建立围手术期口服泼尼松（Prednisone）阶梯递减日历与打卡：术前 3 天 1 mg/kg 维持、术后按周逐步递减至停药；
   - 记录局部眼药水滴用与眼压（IOP mmHg）监测，及时提示高眼压复诊核对。
6. **Franceschetti 揉眼征（Franceschetti's Oculo-digital Sign）日常行为记录**：
   - 详细记录患儿用手指、拳头按压眼球的每日频次（次/日）、触发场景（困倦、强光、情绪）；
   - 记录揉眼严重程度分级（0–4 级）与家长干预措施（防抓护套、触觉玩具转移注意力）；
   - 并行跟踪角膜地形图 Kmax（屈光力 D）与前节检查，防范因长期按压引起的角膜软化、圆锥角膜及眼球内陷并发症。
7. **低视力康复与盲文/助视辅具全生命周期管理**：
   - 建立低视力辅具档案：光学助视器（望远镜/放大镜）、电子助视器（便携手持式/台式高对比反色）、大字教材与防眩滤光眼镜；
   - 盲文点字触摸启蒙、听觉定向行走训练课时打卡；
   - 一键将辅具使用反馈与学校合理便利协调事项导出至门诊沟通清单。

---

## 9 大指标分组与 28 项指标体系

全站 3D 翻面指标卡与多指标一图秀共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS` 字典：

| 组号 | 组别 Key | 组名 | 包含指标 Key（共 28 项） | 单位 | 图表模式 | 临床与家长代记说明 |
|---|---|---|---|---|---|---|
| **G1** | `visual_function` | **视力与视觉功能评估** | `VA_LOGMAR_BEST`<br>`PUPIL_LIGHT_REFLEX_GRADE`<br>`NYSTAGMUS_INTENSITY_GRADE`<br>`CONTRAST_SENSITIVITY_LOG` | logMAR<br>级<br>级<br>log | `curve`<br>**`dots`**<br>`curve`<br>`curve` | 最佳矫正视力（或优先注视卡换算值）、瞳孔对光反应分级（0–3 级）、感觉性眼球震颤频幅、对比敏感度 |
| **G2** | `fst_retinal_sensitivity` | **FST 全视野光刺激阈值** | `FST_WHITE_SENSITIVITY_DB`<br>`FST_BLUE_SENSITIVITY_DB`<br>`FST_RED_SENSITIVITY_DB` | dB<br>dB<br>dB | `curve`<br>`curve`<br>`curve` | 暗适应白光刺激敏感度阈值、蓝光（视杆为主）敏感度阈值、红光（视锥为主）敏感度阈值 |
| **G3** | `mlmt_mobility_test` | **MLMT 多亮度移动迷宫** | `MLMT_MOBILITY_LUX_GRADE`<br>`MLMT_PASSING_SCORE`<br>`MLMT_NAV_TIME_SEC` | 级<br>分<br>秒 | **`dots`**<br>`curve`<br>`curve` | 移动迷宫独立通行最低光照等级（0–6 级）、避障通行记分与穿行耗时 |
| **G4** | `fferg_electrophysiology` | **ffERG 全视野视网膜电生理** | `FFERG_DA001_B_AMP_UV`<br>`FFERG_DA30_B_AMP_UV`<br>`FFERG_LA30_B_AMP_UV`<br>`FFERG_FLICKER_30HZ_AMP_UV` | μV<br>μV<br>μV<br>μV | `curve`<br>`curve`<br>`curve`<br>`curve` | 暗适应 0.01 b波振幅、暗适应 3.0 最大混合反应 b波振幅、明适应 3.0 b波振幅、30Hz 闪烁光振幅 |
| **G5** | `gene_therapy_steroid` | **Luxturna 治疗与激素递减** | `PREDNISONE_DOSE_MG`<br>`STEROID_TAPER_COMPLIANCE_PCT`<br>`IOP_INTRAOCULAR_PRESSURE_MMHG`<br>`RETINAL_ATTACHMENT_GRADE` | mg/天<br>%<br>mmHg<br>级 | `curve`<br>`curve`<br>`curve`<br>`curve` | 口服泼尼松日剂量、服药递减依从率、非接触/压平眼压监测、视网膜下疱平伏与视网膜平伏级别 |
| **G6** | `oculodigital_behavior` | **Franceschetti 揉眼征与行为** | `OCULODIGITAL_SIGN_GRADE`<br>`OCULODIGITAL_DAILY_FREQ`<br>`PHOTOPHOBIA_WEEKLY_FREQ`<br>`BUMP_TRIP_WEEKLY_FREQ` | 级<br>次/日<br>次/周<br>次/周 | **`dots`**<br>`curve`<br>`curve`<br>`curve` | Franceschetti 揉眼严重度分级（0–4 级）、每日按揉眼球频次、强光回避/畏光频次、跌倒碰撞障碍频次 |
| **G7** | `refraction_anterior_segment` | **屈光发育与前节角膜结构** | `SPHERICAL_EQUIVALENT_OD_D`<br>`SPHERICAL_EQUIVALENT_OS_D`<br>`CORNEAL_K_MAX_D` | D<br>D<br>D | `curve`<br>`curve`<br>`curve` | 右眼等效球镜度数 SE、左眼等效球镜度数 SE、角膜屈光力 Kmax（防揉眼导致圆锥角膜） |
| **G8** | `low_vision_braille_rehab` | **低视力康复与盲文助视** | `LOW_VISION_AID_HOURS_DAY`<br>`BRAILLE_TACTILE_STUDY_MIN_DAY`<br>`ORIENTATION_MOBILITY_SESSIONS_WEEK` | 小时/天<br>分钟/天<br>次/周 | `curve`<br>`curve`<br>`curve` | 电子/光学助视器日均使用时长、盲文点字触摸训练时长、定向行走与独立生活周训练频次 |
| **G9** | `caregiver_support_family` | **家长照护负荷与遗传咨询** | `CAREGIVER_SLEEP_HOURS`<br>`CAREGIVER_BURDEN_VAS`<br>`FAMILY_GENETIC_VERIFIED_COUNT` | 小时/夜<br>分<br>人 | `curve`<br>`curve`<br>`curve` | 代记家长夜间连续睡眠时长、家长照护心理压力自评 VAS (0–10)、家系成员完成验证人数 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标**：
> 1. `MLMT_MOBILITY_LUX_GRADE`（MLMT 通行最低照度等级）：0级:无法通行 / 1级:400lux / 2级:125lux / 3级:50lux / 4级:10lux / 5级:4lux / 6级:1lux微光顺畅穿行；
> 2. `OCULODIGITAL_SIGN_GRADE`（Franceschetti 揉眼严重度分级）：0级:无揉按 / 1级:偶见睡前轻揉 / 2级:清醒手指按压 / 3级:重度指节/拳头按揉产生光幻视 / 4级:强迫性剧烈按压需护具干预；
> 3. `PUPIL_LIGHT_REFLEX_GRADE`（瞳孔对光反应分级）：0级:无光反应 / 1级:极迟钝微弱 / 2级:中度迟缓 / 3级:灵敏正常。

---

## 双患儿家长代记 Demo 画像规格

### 档案 1：林小朗（学龄期 · RPE65 双等位突变 · Luxturna 基因治疗随访）
- **基本属性**：林小朗，男，8 岁 4 个月（小学二年级），代记家长：林妈妈。
- **致病基因**：*RPE65* 双等位致病变异（LCA2），c.365C>T (p.Thr122Ile) 错义突变源自父亲，c.1102C>T (p.Arg368Ter) 无义突变源自母亲，家系一代验证完成。
- **治疗与手术**：于 7 岁完成双眼分步视网膜下注射基因治疗（voretigene neparvovec，Luxturna），术后严格执行泼尼松口服递减阶梯（术前 30mg/天，按周递减至停药），眼压平稳。
- **随访实测**：FST 白光敏感度从术前 -15.8 dB 显著提升至 -47.2 dB；MLMT 移动迷宫通行照度从 125 lux（2 级）跃升至 1 lux（6 级），通行记分从 1 分升至 6 分；BCVA 稳定在 OD 0.90 logMAR, OS 0.95 logMAR；瞳孔光反射恢复为 3 级（灵敏）。配合 4x 便携式电子助视器与大字教材融入普通小学就读。

### 档案 2：周小瞳（幼儿早期刚确诊 · CEP290 复合杂合突变 · 重度揉眼征与早期干预）
- **基本属性**：周小瞳，女，2 岁 6 个月，代记家长：周爸爸。
- **致病基因**：*CEP290* 复合杂合致病变异（LCA10），c.2991+1655A>G（经典深部内含子致病突变）源自父亲，c.5855_5856del（移码突变）源自母亲，家系验证完成。
- **核心体征与代记**：出生后注视差、无有效对光注视、水平旋转性眼球震颤，双眼瞳孔光反应 0–1 级；突出 Franceschetti 揉眼征（每日按揉眼球 9–14 次，严重度 3 级），周爸爸每日打卡记录并通过触觉玩具转移注意力；角膜 Kmax 监测在 44.2 D，严密监测防圆锥角膜；强光回避显著（每周 12–15 次），佩戴定制深色滤光防护镜；ffERG 暗适应/明适应波形熄灭；每日进行 20 分钟盲文点卡摸读启蒙，并对照在研 CEP290 ASO / CRISPR 临床试验纳排硬性条件进行客观粗筛。

---

## 疾病概要

> 与原型顶栏「?」展开的整页、`prototypes/v0.1/primer-data.js` 同源同一份。整体属**第 ② 层（解释）**：只整理公开信息，
> 不生成针对个人的判断。四段固定：定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势。
> 链接与实测结果逐条登记在 [research/SOURCES-LEDGER.md](research/SOURCES-LEDGER.md)。

### 定义

Leber 先天性黑矇（LCA）是一组遗传性视网膜营养不良，位于「早发严重视网膜营养不良」谱系中最严重的一端：致盲性视功能损害出现在出生后第一年内；第一年之后、5 岁之前出现同类损害时登记为早发严重视网膜营养不良（EOSRD）。两者边界带有定义成分，临床上按起病年龄与检查证据并列记录，而不是二选一。常见体征可并列出现：出生后数月内注视与追视差、眼球震颤、瞳孔对光反应迟钝或近消失；眼底早期可以接近正常，而全视野视网膜电图（ERG）已严重降低或记录不到。常同时记录到高度远视、畏光、指压或按揉眼球（oculo-digital 习惯）、斜视、角膜圆锥与白内障等——这些是并列观察项，不是本病的「分期」。遗传方式以常染色体隐性为主，少数基因（如 CRX、IMPDH1、OTX2）可为显性；已报道的致病基因超过 20 个，常见的有 CEP290、GUCY2D、CRB1、RPE65、AIPL1、RDH12，仍有 20%–30% 的病例找不到致病变异。命名上按基因型并列登记为 LCA1（GUCY2D）、LCA2（RPE65）、LCA10（CEP290）等编号。

### 医学资料规范和指南情况

国内目前没有单独成册的 LCA 专病指南；病种层面的国内依据是**《86个罕见病病种诊疗指南（2025年版）》**（国家卫生健康委，国卫办医政函〔2025〕252号，2025-07-10 发布），Leber 先天性黑矇为该版第 43 项（PDF 目录页码 251）——官方 PDF 已取得。国际侧的并列引用：NCBI GeneReviews「Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview」（初版 2018-10-04，更新 2025-12-04，NBK531510，全文已取得）；GeneReviews「Autosomal Recessive RPE65-Related Retinal Degeneration」（NBK549574，全文已取得）；Orphanet ORPHA:65（疾病页面全文已取得）；U.S. FDA BLA 125610 批准函（2017-12-19，官方 PDF 已取得）。另有一条《中国遗传性视网膜疾病基因治疗手术安全性管理和视功能评价指标设定专家共识》（2022 年，IPGRP-2022CN348）**未取得 https 原件，据二次来源**，页码待核。本台不复述指南条文，只登记「哪个机构、哪份文件、哪一版、拿到什么」。全部来源的 S 编号见 `research/SOURCES-LEDGER.md`。

### 目前治疗全景概要

按指南与文献列出的**手段类别**并列（不写具体药名、剂量、疗程与疗效排序）：一、与基因型相关的手段类别——载体介导的基因增补（按给药路径分视网膜下注射与玻璃体腔注射）、按变异类型分类的在研干预方向（剪接调节、光遗传学、细胞替代），以及作为入口条件的基因型检测；二、低视力康复与助视辅具——光学助视器、电子助视器、照明与对比度/大字与盲文/电子教材与读屏、定向行走与独立生活训练、功能性视力评估；三、教育与家庭支持——学校合理便利类别、发育与语言社交支持转介；四、遗传咨询与家庭计划——家系验证与携带者检测、产前诊断与胚胎植入前遗传学检测的咨询环节；五、并发症与全生命周期随访——屈光矫正与复测、角膜圆锥/白内障/眼压随访、ERG/OCT/视野的定期复测、按年龄切换的康复目标。以上是文献与指南里列出的手段类别，按来源文本顺序并列，**不代表任何一项适合你**。选哪一个，**这一句需要问你的医生**。

### 发展趋势

只写已发生的事实：2023-09-18《第二批罕见病目录》（国卫医政发〔2023〕26号）将 Leber 先天性黑矇列为第 43 项，两批目录合计 207 个病种；2025-07-10 国家卫生健康委发布《86个罕见病病种诊疗指南（2025年版）》，为该批 86 个病种逐病种制定指南，本病为第 43 项；2017-12-19 美国 FDA 批准 BLA 125610（适应证为确诊的双等位 RPE65 突变相关视网膜营养不良，视网膜下注射给药），2018-11-22 欧洲药品管理局随之批准（此条据二次来源综述，未取得 EMA 原件）；2021-08-19 Genes（Basel）综述按 CEP290/CRB1/GUCY2D/RDH12/RPE65 分述基因型-表型，把「按基因型分档」写入综述结构；2025-12-04 GeneReviews 该章完成一次更新，现列 24 个基因、可解释 70%–80% 的非综合征型病例；截至 2026-11-25，ClinicalTrials.gov 以疾病条件「Leber congenital amaurosis」检索返回登记 36 条（标注 III 期 4 条、II 期 14 条、I 期 17 条、早期 I 期 2 条，同一条可标注多期；未标注期别 13 条），只报数量与阶段，不解读结果。

---

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop。采用 SQLite 本地存储。

```bash
npm install
npm run check
npm test
npm run pack:check
```

`npm run check` 包含全套静态门禁前置（`check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 门禁前置、前任病种残留扫描、科普链接断言等 25 项检查）。`npm test` 覆盖全套数据与路由契约测试（16/16 PASS）。

交付前必须由 Auditor 运行 `node scripts/capture-shots.mjs` 生成三张高保真实渲截图，并使用 `read_file` 亲自肉眼审阅合格。

---

感谢小 X 宝社区、DataElement 社区，以及全体贡献者。
