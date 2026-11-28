/* Leber 先天性黑矇（Leber Congenital Amaurosis，LCA · 小明眸宝 LcaPal · 罕见病 R3 #43）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与患者随访视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * Leber 先天性黑矇（LCA）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. RPE65 / CEP290 / GUCY2D / CRB1 / AIPL1 / RDH12 等致病基因检测原文、家系一代验证及全视野 ERG（ffERG）报告仅原话照录，工作台绝不推算；
 *   C. 9 大分组 28 项核心指标（含 MLMT_MOBILITY_LUX_GRADE / OCULODIGITAL_SIGN_GRADE / PUPIL_LIGHT_REFLEX_GRADE 离散散点）仅存客观测量值、设备可比组与报告自带参考区间；
 *   D. 临床研究粗筛仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     REAL,
  meta          TEXT,            -- 侧栏第二行（如 8岁4个月 · 男 · RPE65 双等位变异 · 林妈妈代记）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或基因治疗/康复随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「基因治疗随访起点」「早发低视力随访起点」
  action_plan   TEXT,            -- 医生随访与围术期/护眼提示【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025（目录第43项）/ GeneReviews NBK531510 / ISCEV 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心眼科测量与家长代记随访指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 基因治疗术前 / 术后随访 / 年度眼科复查 / 家长日常代记
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- ETDRS / LEA / Teller / ISCEV ffERG / Espion FST / MLMT / 家长观察代记
  org           TEXT,            -- 检查机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、Leber 先天性黑矇（LCA）专属临床实体（7） ---------- */

/* 1. LCA 致病基因（RPE65 / CEP290 / GUCY2D 等）检测档案与家系一代验证原话照录 */
CREATE TABLE IF NOT EXISTS lca_genetic_profiles (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date           TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text        TEXT NOT NULL,   -- 如 RPE65 (LCA2) / CEP290 (LCA10) / GUCY2D (LCA1) 报告原文
  variant_verbatim_text   TEXT NOT NULL,   -- 变异位点（c. / p.）、合子型与外显子/深部内含子报告原文（工作台绝不重分类）
  inheritance_origin_text TEXT,            -- 常染色体隐性双亲家系一代验证原文
  spectrum_band_text      TEXT,            -- 病历登记分档原文（LCA 分档：生后1年内起病 / EOSRD 分档：1–5岁起病）
  family_carrier_summary  TEXT,            -- 父母与同胞携带者验证情况原话（仅记关系称谓，不记真实姓名）
  counseling_proxy_text   TEXT,            -- 遗传咨询门诊记录原话与代记家长关注点
  report_org              TEXT,
  report_ref              TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 2. Luxturna 视网膜下注射、围术期激素递减与低视力康复干预历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS gene_therapy_steroid_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind         TEXT NOT NULL,     -- subretinal_gene_therapy / steroid_taper / low_vision_aid_fitting / braille_tactile_rehab / cornea_refraction_care / genetic_counseling / other
  title               TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text        TEXT,              -- 照手术记录/出院医嘱/康复处方抄录的原话（不给手术指征、不推荐具体剂量）
  start_date          TEXT NOT NULL,
  end_date            TEXT,              -- NULL 表示持续执行/在用中
  adherence_pct       REAL,              -- 围术期激素递减或康复训练执行依从率（%）
  prednisone_dose_mg  REAL,              -- 当期医嘱口服泼尼松日剂量抄录（mg/天，无则 NULL）
  iop_paired_mmhg     REAL,              -- 同期监测眼压（mmHg，无则 NULL）
  status_text         TEXT,              -- 已按医嘱完成 / 在用中 / 随访观察中
  org                 TEXT,
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 3. Franceschetti 揉眼征（眼指征）、畏光回避与碰撞绊倒日常行为观察台账（表达面与检查面并置，零因果推断） */
CREATE TABLE IF NOT EXISTS oculodigital_behavior_logs (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on               TEXT NOT NULL,
  scene_kind                TEXT NOT NULL,   -- oculodigital_press / photophobia_glare / dim_mobility_bump
  outcome_label             TEXT NOT NULL,   -- 玩具可转移 / 频繁按揉需护套 / 强光回避 / 弱光独立通行
  oculodigital_sign_grade   INTEGER,         -- Franceschetti 揉眼/按压眼球程度分级（0–4 离散节点）
  oculodigital_daily_freq   REAL,            -- 每日按揉/指压眼球频次（次/日）
  photophobia_weekly_freq   REAL,            -- 每周强光回避/闭眼频次（次/周）
  bump_trip_weekly_freq     REAL,            -- 每周陌生/昏暗环境碰撞绊倒频次（次/周）
  corneal_kmax_paired_d     REAL,            -- 同期并置角膜地形图 Kmax（D，仅并列展示不写因果）
  protection_measure_text   TEXT,            -- 家长采取的触觉玩具转移/防抓护套/遮光帽檐记录
  scene_detail_note         TEXT,            -- 发生场景与家长代记观察原话
  recorder_org              TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 4. FST 全视野光刺激阈值（dB）与 MLMT 多亮度移动迷宫通行测试独立轨道 */
CREATE TABLE IF NOT EXISTS fst_mlmt_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on              TEXT NOT NULL,
  protocol_group           TEXT NOT NULL,   -- Espion-FST-DarkAdapted / MLMT-Standard-1-to-400Lux
  fst_white_db             REAL,            -- 暗适应白光 FST 全视野光刺激阈值（dB）
  fst_blue_db              REAL,            -- 暗适应蓝光（448nm 视杆为主）FST 阈值（dB）
  fst_red_db               REAL,            -- 暗适应红光（635nm 视锥为主）FST 阈值（dB）
  mlmt_mobility_lux_grade  INTEGER,         -- MLMT 多亮度移动迷宫最低通过照度等级（0–6 离散节点，对应 >400 lux 至 1 lux）
  mlmt_passing_score       REAL,            -- MLMT 避障准确性与通行得分（分）
  mlmt_nav_time_sec        REAL,            -- MLMT 标准迷宫路线穿行耗时（秒）
  pupil_light_reflex_grade INTEGER,         -- 同期瞳孔对光反应分级（0–3 离散节点）
  reliability_note         TEXT,            -- 暗适应时长、单双眼测试条件与报告原文说明
  next_due_note            TEXT,
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 5. ffERG 全视野视网膜电图（ISCEV 标准）与黄斑 OCT 结构独立轨道 */
CREATE TABLE IF NOT EXISTS fferg_screen_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on          TEXT NOT NULL,
  sedation_protocol    TEXT NOT NULL,   -- 镇静下 ISCEV 全视野 ERG / 清醒配合 ISCEV 全视野 ERG / 手持或频域黄斑 OCT
  da001_b_amp_uv       REAL,            -- 暗适应 0.01 视杆反应 b 波振幅（μV）
  da30_b_amp_uv        REAL,            -- 暗适应 3.0 混合反应 b 波振幅（μV）
  la30_b_amp_uv        REAL,            -- 明适应 3.0 视锥反应 b 波振幅（μV）
  flicker_30hz_amp_uv  REAL,            -- 明适应 30Hz 闪烁光反应振幅（μV）
  erg_waveform_note    TEXT,            -- ffERG 波形描述报告原文（如 双眼暗适应与明适应 a/b 波均记录不到/平坦熄灭型）
  oct_foveal_note      TEXT,            -- 黄斑 OCT 外核层（ONL）与椭圆体带（EZ）保留情况报告原文
  next_due_note        TEXT,
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 睫状肌麻痹验光（高度远视 SE）、角膜地形图（Kmax 防圆锥角膜）与眼压（IOP）随访轨道 */
CREATE TABLE IF NOT EXISTS refraction_cornea_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on            TEXT NOT NULL,
  cycloplegia_method     TEXT NOT NULL,   -- 1%阿托品散瞳验光 / 复方托吡卡胺散瞳验光 + Pentacam角膜地形图
  se_od_d                REAL,            -- 右眼等效球镜度数 SE（D）
  se_os_d                REAL,            -- 左眼等效球镜度数 SE（D）
  corneal_kmax_d         REAL,            -- 角膜地形图最大屈光力 Kmax（D，监测长期揉眼致圆锥角膜风险）
  iop_mmhg               REAL,            -- 眼压监测值（mmHg）
  va_logmar_best         REAL,            -- 同期最佳矫正视力（logMAR，注明 Teller/LEA/HOTV/ETDRS 工具）
  va_tool_label          TEXT,            -- 视力表工具名称（跨工具拆可比组不混连）
  anterior_segment_note  TEXT,            -- 前节角膜透明度、晶状体与验光配镜处方原文
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 7. 低视力助视器（光学/电子/滤光）、盲文触觉启蒙与定向行走康复台账 */
CREATE TABLE IF NOT EXISTS low_vision_braille_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  aid_category             TEXT NOT NULL,   -- electronic / optical / braille_tactile / orientation_mobility / filter_lighting
  aid_name                 TEXT NOT NULL,   -- 如 4x便携电子助视器 / 480nm防眩滤光镜 / 六点盲文点字启蒙板 / 听觉定位球
  use_scene                TEXT,            -- 使用场景（普通小学课堂 / 居家触觉摸读 / 户外防眩光 / 走廊定向行走）
  daily_use_hours          REAL,            -- 助视器日均使用时长（小时/天）
  braille_study_min_day    REAL,            -- 盲文点字或触觉图形每日训练时长（分钟/天）
  om_sessions_week         REAL,            -- 定向行走与听觉定位每周训练频次（次/周）
  effect_self_note         TEXT,            -- 家长或患儿使用感受自述与学校合理便利配合记录（不作优劣评判）
  active_flag              INTEGER NOT NULL DEFAULT 1,
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床研究（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / caregiver_stress / school_inclusion / genetic_anxiety
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间照护与揉眼劝阻压力 / 普通小学融合沟通 / 基因治疗与在研试验期盼
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长 / 本人
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / genetic_question / checklist
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 FST/MLMT复查 / 揉眼征与角膜Kmax / 泼尼松减量 / 学校合理便利）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- LCA基因检测报告 / ffERG电生理报告 / FST与MLMT评估报告 / 视网膜下基因治疗出院小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_lca_genetic_profile ON lca_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_gene_therapy_steroid_profile ON gene_therapy_steroid_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_oculodigital_behavior_profile ON oculodigital_behavior_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_fst_mlmt_profile ON fst_mlmt_logs(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_fferg_screen_profile ON fferg_screen_logs(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_refraction_cornea_profile ON refraction_cornea_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_low_vision_braille_profile ON low_vision_braille_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
