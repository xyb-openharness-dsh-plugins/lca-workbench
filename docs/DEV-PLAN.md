# DEV-PLAN · 小明眸宝 LcaPal（Leber 先天性黑矇 R3 #43 家长代记工作台 · Issue #135 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[research/SOURCES-LEDGER.md](../research/SOURCES-LEDGER.md)、[research/PRIMER-DRAFT.md](../research/PRIMER-DRAFT.md)）与 `prototypes/v0.1/` 原型精华（客观检查与日常行为分轨记录、跨分档记录不合并单曲线、低视力辅具与复诊清单联动、疾病概要四段同源同一份）。
> **生产基线**：对齐 `choroideremia-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 9 大指标分组共 28 项指标 · 双患儿家长代记 Demo 画像：林小朗、周小瞳 · `npm test` 16/16 + `npm run check` 25/25）。
> **诚实声明**：**0 患者/家属访谈 · 0 临床医生审校**（延续 `docs/USER-RESEARCH.md` 铁律；所有演示档案均为虚构合成数据，仅作病历原件整理、客观指标趋势回顾与就诊准备，不生成任何诊断、分期、因果推导或处方建议）。

---

## 一、核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'lca'` | `/api/lca/*` 全部后端接口路由前缀 |
| `PLUGIN_ID` | `'lca-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'lca_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.LCA_APP` | 全局命名空间 | 前端单页应用全局挂载对象 |
| 品牌名称 | **小明眸宝 LcaPal** | 统一品牌命名，面向 LCA/EOSRD 患儿家长代记主体 |

---

## 二、家长代记视角与三层信息边界

LCA 作为致盲性早发遗传性视网膜营养不良，患儿通常在出生后数月至幼儿期起病，无法自主表达与操作工作台。工作台的核心使用者为**患儿家长（Caregiver Proxy，如林妈妈、周爸爸）**。系统坚守三层信息边界：

- **第 ① 层（客观记录与事实抄录）**：完整照录病历、检查报告、基因检测与家长日常观察原文，不篡改、不臆测；
- **第 ② 层（公共科普与已发生事实）**：提供基于权威指南（国家卫健委《86个罕见病病种诊疗指南（2025年版）》第 43 项）与监管批件的四段式客观背景；
- **第 ③ 层（个体判断与决策裁定）**：**系统零生成**！固定出口为：“以上是文献与指南里列出的手段类别，按来源文本顺序并列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。”

### 7 大核心临床焦点在家长代记中的具体落实

1. **致病基因分型原件抄录与家系验证**：
   - 覆盖已报道的主要致病基因：*RPE65* (LCA2)、*CEP290* (LCA10)、*GUCY2D* (LCA1)、*CRB1* (LCA8)、*AIPL1* (LCA4)、*RDH12* (LCA13) 等 20+ 基因；
   - 家长代记仅摘录基因检测报告中的变异位点、转录本编号、外显子/内含子位置、核苷酸改变（c.）、氨基酸改变（p.）、合子型（纯合/复合杂合）以及双亲家系验证情况；
   - 绝不做任何致病性重新分类或推断。
2. **全视野视网膜电图（ffERG）客观电生理分轨**：
   - 记录符合 ISCEV 标准的暗适应 0.01（DA 0.01 视杆反应）、暗适应 3.0（DA 3.0 混合反应 a/b 波）、明适应 3.0（LA 3.0 视锥反应）及 30Hz 闪烁光反应；
   - 明确标注镇静或清醒配合状态；LCA 患儿波形多为消退型或不可测，系统客观记录波幅微伏（μV）原值，不连线跨设备或不同镇静条件的记录。
3. **全视野光阈值测试（FST）全视野光刺激敏感度记录**：
   - 针对超低视力患儿记录暗适应全视野光阈值测试（Full-field Stimulus Testing, FST）；
   - 记录白光（White）、蓝光（Blue 448nm）、红光（Red 635nm）刺激下的光敏感度阈值（单位：分贝 dB）；
   - 直观呈现视网膜暗适应敏感度基线与随访变化，不作视力水平等级划分。
4. **多亮度移动迷宫（MLMT）通行能力追踪**：
   - 记录多亮度移动迷宫测试（Multi-Luminance Mobility Test, MLMT）的标准化指标：
     - 通行照度级别（Pass Lux Level，0–6 级，对应 400 lux 到 1 lux）；
     - 双侧眼/单眼路线通行记分（Passing Score，准确避障得分）；
     - 迷宫导航穿行耗时（秒）；
   - 客观展示患儿在不同环境照度下的功能性行动能力。
5. **Luxturna 基因治疗视网膜下注射与术后激素阶梯递减**：
   - 记录 voretigene neparvovec-rzyl（Luxturna）AAV2 载体视网膜下注射手术日期、注射眼别（右眼/左眼分步实施）、载体剂量（vg）；
   - 建立围手术期口服泼尼松（Prednisone）阶梯递减日历与打卡：术前 3 天 1 mg/kg 维持、术后按天依从性打卡并逐步递减至停药；
   - 记录局部抗炎抗感染眼药水滴用记录与眼压（IOP mmHg）监测，及时提示高眼压复诊核对。
6. **Franceschetti 揉眼征（Franceschetti's Oculo-digital Sign）日常行为记录**：
   - 详细记录患儿用手指、拳头按压眼球的每日频次（次/日）、触发场景（困倦、强光、无聊、焦虑）；
   - 记录揉眼严重程度分级（0–4 级）与家长干预措施（防抓护套、触觉玩具转移注意力）；
   - 并行跟踪角膜地形图 Kmax（屈光力 D）与前节检查，防范因长期按压引起的角膜软化、圆锥角膜及眼球内陷并发症。
7. **低视力康复与盲文/助视辅具全生命周期管理**：
   - 建立低视力辅具档案：光学助视器（望远镜/放大镜）、电子助视器（便携手持式/台式高对比反色）、大字教材与防眩滤光眼镜；
   - 盲文点字触摸启蒙、听觉定向行走训练课时打卡；
   - 一键将辅具使用反馈与学校合理便利协调事项导出至门诊沟通清单。

---

## 三、9 大指标分组与 28 项指标规格（含 3 项强制 `dots` 离散指标）

全站 3D 翻面指标卡与多指标一图秀共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS` 字典：

| 组别 Key | 组名 | 包含指标 Key（共 28 项） | 单位 | 图表模式 | 临床与家长代记说明 |
|---|---|---|---|---|---|
| `1. visual_function` | 1. 视力与视觉功能评估 | `VA_LOGMAR_BEST`<br>`PUPIL_LIGHT_REFLEX_GRADE`<br>`NYSTAGMUS_INTENSITY_GRADE`<br>`CONTRAST_SENSITIVITY_LOG` | logMAR<br>级<br>级<br>log | `curve`<br>**`dots`**<br>`curve`<br>`curve` | 最佳矫正视力（或优先注视卡换算值）、瞳孔对光反应分级、感觉性眼球震颤频幅、对比敏感度 |
| `2. fst_retinal_sensitivity` | 2. FST 全视野光刺激阈值 | `FST_WHITE_SENSITIVITY_DB`<br>`FST_BLUE_SENSITIVITY_DB`<br>`FST_RED_SENSITIVITY_DB` | dB<br>dB<br>dB | `curve`<br>`curve`<br>`curve` | 暗适应白光全视野刺激光阈值、蓝光（视杆为主）刺激阈值、红光（视锥为主）刺激阈值 |
| `3. mlmt_mobility_test` | 3. MLMT 多亮度移动迷宫 | `MLMT_MOBILITY_LUX_GRADE`<br>`MLMT_PASSING_SCORE`<br>`MLMT_NAV_TIME_SEC` | 级<br>分<br>秒 | **`dots`**<br>`curve`<br>`curve` | 移动迷宫独立通行最低光照等级、避障通行记分与穿行耗时 |
| `4. fferg_electrophysiology` | 4. ffERG 全视野视网膜电生理 | `FFERG_DA001_B_AMP_UV`<br>`FFERG_DA30_B_AMP_UV`<br>`FFERG_LA30_B_AMP_UV`<br>`FFERG_FLICKER_30HZ_AMP_UV` | μV<br>μV<br>μV<br>μV | `curve`<br>`curve`<br>`curve`<br>`curve` | 暗适应 0.01 b波振幅、暗适应 3.0 最大混合反应 b波振幅、明适应 3.0 b波振幅、30Hz 闪烁光振幅 |
| `5. gene_therapy_steroid` | 5. Luxturna 治疗与激素递减 | `PREDNISONE_DOSE_MG`<br>`STEROID_TAPER_COMPLIANCE_PCT`<br>`IOP_INTRAOCULAR_PRESSURE_MMHG`<br>`RETINAL_ATTACHMENT_GRADE` | mg/天<br>%<br>mmHg<br>级 | `curve`<br>`curve`<br>`curve`<br>`curve` | 口服泼尼松日剂量、服药递减依从率、非接触/压平眼压监测、视网膜下疱平伏与视网膜平伏级别 |
| `6. oculodigital_behavior` | 6. Franceschetti 揉眼征与行为 | `OCULODIGITAL_SIGN_GRADE`<br>`OCULODIGITAL_DAILY_FREQ`<br>`PHOTOPHOBIA_WEEKLY_FREQ`<br>`BUMP_TRIP_WEEKLY_FREQ` | 级<br>次/日<br>次/周<br>次/周 | **`dots`**<br>`curve`<br>`curve`<br>`curve` | Franceschetti 揉眼严重度分级、每日按揉眼球频次、强光回避/畏光畏缩频次、跌倒碰撞障碍频次 |
| `7. refraction_anterior_segment` | 7. 屈光发育与前节角膜结构 | `SPHERICAL_EQUIVALENT_OD_D`<br>`SPHERICAL_EQUIVALENT_OS_D`<br>`CORNEAL_K_MAX_D` | D<br>D<br>D | `curve`<br>`curve`<br>`curve` | 右眼等效球镜度数 SE、左眼等效球镜度数 SE、角膜屈光力 Kmax（防揉眼导致圆锥角膜） |
| `8. low_vision_braille_rehab` | 8. 低视力康复与盲文助视 | `LOW_VISION_AID_HOURS_DAY`<br>`BRAILLE_TACTILE_STUDY_MIN_DAY`<br>`ORIENTATION_MOBILITY_SESSIONS_WEEK` | 小时/天<br>分钟/天<br>次/周 | `curve`<br>`curve`<br>`curve` | 电子/光学助视器日均使用时长、盲文点字触摸训练时长、定向行走与独立生活周训练频次 |
| `9. caregiver_support_family` | 9. 家长照护负荷与遗传咨询 | `CAREGIVER_SLEEP_HOURS`<br>`CAREGIVER_BURDEN_VAS`<br>`FAMILY_GENETIC_VERIFIED_COUNT` | 小时/夜<br>分<br>人 | `curve`<br>`curve`<br>`curve` | 代记家长夜间连续睡眠时长、家长照护心理压力自评 VAS (0–10)、家系成员完成验证人数 |

---

### 3 项强制 `chartMode: 'dots'` 离散分级标准

1. **`MLMT_MOBILITY_LUX_GRADE`（MLMT 多亮度移动迷宫通行照度级别）**：
   - 0 级：无法在最高照度（400 lux）下独立通过迷宫或严重碰撞无法完成路线；
   - 1 级：可在 400 lux（室内明亮照明）下成功通行；
   - 2 级：可在 125 lux（走廊正常照明）下成功通行；
   - 3 级：可在 50 lux（昏暗室内照明）下成功通行；
   - 4 级：可在 10 lux（黄昏户外/夜灯）下成功通行；
   - 5 级：可在 4 lux（极暗光线）下成功通行；
   - 6 级：可在 1 lux（微弱星光/极低照度）下独立顺畅通行（功能性视力重大改善）。
2. **`OCULODIGITAL_SIGN_GRADE`（Franceschetti 揉眼/按压眼球程度分级）**：
   - 0 级：无异常揉眼或按压眼球行为；
   - 1 级：偶见困倦或睡前手指轻揉，无持续机械按压；
   - 2 级：清醒状态下规律用手指按压眼窝上方，日均 3–5 次，可被玩具转移注意；
   - 3 级：频繁用指关节或拳头用力按压眼球产生光幻视，日均 6–10 次，眼窝轻度下陷；
   - 4 级：强迫性剧烈按压眼球，日均 >10 次，伴角膜受压变形风险，需佩戴防抓护具。
3. **`PUPIL_LIGHT_REFLEX_GRADE`（瞳孔对光反应分级）**：
   - 0 级：无对光反应（强光照射瞳孔无收缩）；
   - 1 级：极迟钝微弱收缩，强光下仅见微小颤动；
   - 2 级：中度收缩但潜伏期延长，收缩幅度不充分；
   - 3 级：对光反应灵敏，收缩快速且完全。

---

## 四、25 张 SQLite 表结构规划（0 主观判断列）

严格遵循小 X 宝工作台生产范式，**严禁设立 `severity` / `score` / `overall` / `diagnosis` / `risk` / `recommendation` 等第 ③ 层主观判断列**：

1. `subjects` — 患儿档案主表（含化名、性别、出生年月、确诊日期、代记家长称谓、`lca_genotype_raw`、起病年龄、当前分档）
2. `section_titles` — 看板与页签自定义标题表
3. `metric_defs` — 28 项指标目录定义字典表
4. `metric_group_titles` — 9 大指标分组目录表
5. `lca_genetic_profiles` — LCA 致病基因检测档案表（基因名称如 RPE65/CEP290/GUCY2D、外显子/内含子、c.DNA 位点、p.蛋白突变、突变类型如错义/无义/剪接/移码、遗传方式、亲代携带验证状态）
6. `fferg_screen_logs` — ffERG 全视野视网膜电图电生理检查日志表（检查日期、机构、镇静/清醒状态、DA0.01/DA3.0/LA3.0/30Hz闪烁光振幅与潜伏期原值、原文摘要）
7. `fst_sensitivity_logs` — FST 全视野光刺激阈值测试日志表（测试日期、眼别、白光/蓝光/红光 dB 敏感度阈值、测试设备型号、原件摘要）
8. `mlmt_mobility_logs` — MLMT 多亮度移动迷宫导航测试表（测试日期、眼别、通过照度等级 0–6 级、通过记分、穿行耗时秒数、碰障次数、出界次数）
9. `gene_therapy_surgeries` — Luxturna 等视网膜下注射基因治疗手术与围术期记录表（手术日期、眼别、注射载体剂量 vg、注射区域、术中并发症原话、视网膜疱平伏时间）
10. `steroid_taper_logs` — 术后泼尼松/糖皮质激素阶梯递减与服药依从记录表（日期、口服泼尼松剂量 mg/天、滴眼液频次、漏服标记、家长观察反应）
11. `oculodigital_behavior_logs` — Franceschetti 揉眼征与日常视觉行为日志表（日期、揉眼按压频次 次/日、严重度分级 0–4 级、诱因场景、畏光回避频次、跌倒碰撞频次、防护措施）
12. `visual_acuity_logs` — 视力检查客观日志表（日期、眼别、检查方法如 Teller卡/LEA卡/HOTV/ETDRS、原始记录值、换算 logMAR、检查机构）
13. `refraction_cornea_logs` — 屈光状态与角膜地形图随访表（日期、睫状肌麻痹验光球镜/柱镜/等效球镜 SE、角膜 Kmax、圆锥角膜筛查标记、眼压 mmHg）
14. `low_vision_aid_logs` — 低视力光学与电子助视辅具使用台账表（辅具类型、场景、启用日期、每日使用时长、家长评估自述、随访状态）
15. `braille_rehab_logs` — 盲文触觉启蒙与定向行走康复训练打卡表（训练类型、训练时长 分钟/天、触觉点位熟练度、独立生活技能掌握事实）
16. `caregiver_feelings_logs` — 家长每日照护感受、情绪原话与家庭照护负担事实记录表
17. `visit_prep_items` — 复诊准备清单表（携带资料、待问医生问题、既往检查摘要、导出状态）
18. `trials_matches` — LCA 新药临床研究与基因疗法粗筛对照表（RPE65、CEP290 ASO、GUCY2D AAV 等硬性排除条件粗筛）
19. `viewpoints` — 国家卫健委指南（第 43 项）与国际共识观点表
20. `reports` — 复诊前一键生成摘要与打印报告快照表
21. `hospitals` — 罕见病/小儿眼底/视网膜遗传眼病就诊医院与专家团队台账表
22. `documents` — 基因报告、ERG 原始图谱、FST 报告单、OCT、出院小结文件索引表
23. `meds` — 照处方抄录的药物台账表（泼尼松龙口服片、妥布霉素地塞米松滴眼液、散瞳药等）
24. `import_batches` — 文档解析导入批次表
25. `app_setting` — 应用设置表（主题、字号、减少动效、当前激活患儿 ID）

---

## 五、双患儿家长代记 Demo 画像规格

### 档案 1：林小朗（学龄期 · RPE65 双等位突变 · Luxturna 基因治疗随访）

- **基本属性**：林小朗，男，8 岁 4 个月（小学二年级），初诊年龄 4 个月。
- **记录主体**：林妈妈（母亲代记）。
- **基因诊断背景**：
  - 致病基因：*RPE65* 双等位变异（LCA2），c.365C>T (p.Thr122Ile) 错义突变源自父亲，c.1102C>T (p.Arg368Ter) 无义突变源自母亲，家系一代验证完成。
- **治疗与手术历程**：
  - 于 7 岁完成国家眼部疾病临床医学研究中心双眼分步视网膜下注射基因治疗（voretigene neparvovec，Luxturna）：
    - 右眼手术日期：2025-10-15（单眼注射 1.5×10¹¹ vg，下后极部黄斑外，术后 48 小时水疱完全平伏）；
    - 左眼手术日期：2025-11-05（术后恢复良好）；
  - 术后严格执行泼尼松口服激素递减阶梯（术前 3 天 30 mg/天，术后每周减量 5 mg 直至停药），依从率 100%，眼压全程在 14–17 mmHg 安全范围。
- **核心指标随访表现**：
  - FST 全视野光刺激敏感度：白光敏感度从术前 -15.8 dB 显著提高至术后 -47.2 dB（光敏感度大幅恢复）；
  - MLMT 移动迷宫测试：通行照度等级由术前 125 lux（2 级，走廊正常照明下勉强通行）提升至 1 lux（6 级，极微光下可独立顺畅穿行），通行记分由 1 分跃升至 6 分；
  - 视力与瞳孔：最佳矫正视力稳定在 OD 0.90 logMAR, OS 0.95 logMAR；瞳孔光反射由 1 级（迟钝）转为 3 级（灵敏）；
  - 学习辅具：课堂配合 4x 便携式电子助视器和大字教材，室外佩戴 480nm 防眩滤光眼镜，无障碍融入普通小学就读。

### 档案 2：周小瞳（幼儿早期刚确诊 · CEP290 复合杂合突变 · 重度揉眼征与早期干预）

- **基本属性**：周小瞳，女，2 岁 6 个月，初诊年龄 3 个月。
- **记录主体**：周爸爸（父亲代记）。
- **基因诊断背景**：
  - 致病基因：*CEP290* 复合杂合变异（LCA10），c.2991+1655A>G（经典深部内含子致病突变，导致假外显子插入）源自父亲，c.5855_5856del（移码突变）源自母亲，家系验证完成。
- **核心体征与家长观察**：
  - 早发极低视力：出生后注视差、无有效对光注视、水平旋转性感觉性眼球震颤，双眼瞳孔对光反射处于 0–1 级；
  - 典型 Franceschetti 揉眼征：清醒期频繁按揉眼窝（每日 9–14 次），眼窝轻度深陷；周爸爸每日记录按揉频次与严重度（3 级），通过触觉手套与毛绒发声玩具进行注意力转移；
  - 角膜地形图监测：角膜曲率 Kmax 维持在 44.2 D，严密监测以防长期按压导致圆锥角膜；
  - 畏光显著：窗边与户外强光下剧烈回避哭吵（每周 12–15 次），需佩戴深色防紫外遮光镜；
  - 电生理检查：ISCEV 标准 ffERG 显示暗适应 0.01、暗适应 3.0 及明适应 3.0 均波形消退（未记录到可辨 a/b 波）；
  - 早期触觉启蒙与在研临床粗筛：每日进行 20 分钟盲文点卡摸读与几何触觉探索，每周 2 次家庭定向声音定位训练；档案自动对照针对 CEP290 异常剪接的在研反义寡核苷酸（ASO）与 CRISPR 基因编辑临床试验纳排硬性条件，生成复诊问诊清单。

---

## 六、工程架构与硬性契约规范（M3–M7）

| 维度 | 契约取值 / 工程要求 |
|---|---|
| 核心身份常量 | `API_PREFIX = 'lca'` · `PLUGIN_ID = 'lca-main'` · `DB_FILE = 'lca_workbench.sqlite'` · `window.LCA_APP` |
| 宿主路由与挂载 | `dsh/index.js` 统一注册静态目录 `/lca` 与数据接口 `/api/lca`；`src/client.js` 设置 `UI_ENTRY = '/lca/'`；`lib/layout.js` 导出单一来源 `customFrame: true, businessWidth: 0.65` |
| 数据模型（M3） | `schema/0001_initial.sql` + `schema/schema.sql` + `schema/freeze-contract.md`：25 张 SQLite 表，**0 主观判断/严重程度/病情分级/生存期预测列**（通过 `check-schema-words.mjs`） |
| 前端资产分离 | 将原型样式抽离为标准的 `style.css`、`primer.css`、`page-view.css`，满足未定义 CSS 类 ≤ 2 门禁（确保外观对齐基线且无语法错误） |
| 3D 翻面与一图秀防裁切 | 指标卡显式采用 `preserve-3d` 与 `rotateY(180deg)`，背面放置不可连线的原始纯净数据点；一图秀 SVG 右内边距 `padR >= 168` 防末端标签截断 |
| 临床试验粗筛（M4） | `public/trial-match.js` 内置针对 LCA 的真实登记试验快照（涵盖 RPE65 AAV 基因治疗、CEP290 ASO / CRISPR 编辑、GUCY2D AAV 等），严格区分硬性纳排标准并支持检查报告携带提醒 |
| 门禁与验收（M5–M7） | `package.json` 的 `check` 首两项必为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`；交付标准：`npm test` 全绿 (16/16)、`npm run check` 全绿 (25/25)、3 张实渲截图肉眼审阅合格 |

---

## 七、防错红线与医疗安全原则

1. **零底本残留与衍生清理**：从生产基线迁移工程骨架时，必须全量重写 slug、指标字典、科普文案、测试用例，运行 `check-derivative-leftovers.mjs` 确保零非本病种词条残留（无 vte/cdkl5/chm 等无关病种词汇）。
2. **三层信息边界铁律**：
   - 第 ① 层（患儿/家长原始记录）：照抄检查单的原值、单位、日期与设备说明，不改写。
   - 第 ② 层（公共科普与已发生事实）：疾病概要四段（定义/指南/全景/趋势），来源可溯。
   - 第 ③ 层（个体判断与医疗决策）：**零生成**！绝不输出“视网膜急剧恶化”、“建议立刻手术”或“再发风险概率计算”。
3. **固定出口句与禁词全覆盖**：
   - 治疗全景出口句：“以上是文献与指南里列出的手段类别，按来源文本顺序并列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。”
   - 禁词严禁出现：建议治疗 · 可能复发 · 可以停药 · 无需就医 · 治愈率。
4. **小 X 宝工作台三大防错门禁**：
   - 门禁 1：领取前查重（Issue #135 续建确认）；
   - 门禁 2：双门禁前置（`check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 首两项通过，未定义 CSS 类 ≤ 2）；
   - 门禁 3：视觉肉眼验收（交付前必须由 Auditor 使用 `read_file` 审阅 3 张实渲截图）。

---

## 八、里程碑推进表（接管续建实排）

| 里程碑 | 状态 | 核心交付物 | 验收闸口 |
|---|---|---|---|
| **M0 骨架初始化** | 已完成（前期孵化） | `package.json`、`cordis.patch.yml`、`AGENTS.md`、门禁工具链 | 宿主包结构校验通过 |
| **M1 医学调研与 G1 草案** | 已完成并续建深化 | `research/PRIMER-DRAFT.md`、`SOURCES-LEDGER.md`、`docs/SPEC.md`、`DIFF-MATRIX.md`、`DEV-PLAN.md`、`README.md` | 37 项来源链接静态断言全绿 + 家长代记双画像冻结 |
| **M2 交互原型提升** | 续建实施（Builder） | 规范 `style.css`/`primer.css`，扩展 9 组 28 项指标与林小朗/周小瞳双 Demo 画像，完成 `prototypes/v0.1` 语法与类覆盖修复 | `check-css-classes.mjs` ≤ 2 类 + 前端语法通过 |
| **M3 SQLite 数据模型** | 续建实施（Builder） | `schema/0001_initial.sql`、`schema/schema.sql`、`schema/freeze-contract.md`、`lib/db.mjs` | 25 张表、0 判定列、冻结合同哈希一致 |
| **M4 临床试验快照与粗筛** | 续建实施（Builder） | `research/trials-snapshot.json`、`public/trial-match.js`、`test/trial-match.test.mjs` | 真实 LCA 临床试验快照 + 纳排粗筛单测通过 |
| **M5 生产全栈实现** | 续建实施（Builder） | `lib/identity.js`、`lib/layout.js`、`dsh/index.js`、`lib/client.js`、`public/` 提升全套单测 | `npm test` 16/16 PASS · `npm run check` 25/25 PASS · 0 衍生残留词 |
| **M6/M7 视觉实渲与收官审计** | 续建验收（Auditor） | `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` | 探针全绿 + 3 张截图肉眼审阅无穿模/无遮挡 |
