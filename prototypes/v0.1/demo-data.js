/* 小明眸宝 LcaPal · Leber 先天性黑矇（Leber Congenital Amaurosis，LCA · 罕见病 R3 #43）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双患儿家长代记档案（林小朗 / 周小瞳）均为贴合《86个罕见病病种诊疗指南（2025年版）》第43项（目录页码 251）、
 * GeneReviews NBK531510 / NBK549574 与 ISCEV 电生理规范的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var LUX_PALETTE = [
    { num: 0, label: '0级 未过400lux', swatch: '#d6d3cd', group: '0–2级 亮光区' },
    { num: 1, label: '1级 400 lux', swatch: '#efe2ba', group: '0–2级 亮光区' },
    { num: 2, label: '2级 125 lux', swatch: '#f2d68a', group: '0–2级 亮光区' },
    { num: 3, label: '3级 50 lux', swatch: '#edc24d', group: '3–4级 弱光区' },
    { num: 4, label: '4级 10 lux', swatch: '#d99e26', group: '3–4级 弱光区' },
    { num: 5, label: '5级 4 lux', swatch: '#5f8d4e', group: '5–6级 微光通行' },
    { num: 6, label: '6级 1 lux微光', swatch: '#22664e', group: '5–6级 微光通行' }
  ]

  var METRIC_GROUPS = [
    { key: 'visual_function', title: '1. 视力与视觉功能评估（跨工具拆可比组）' },
    { key: 'fst_retinal_sensitivity', title: '2. FST 全视野光刺激阈值（暗适应 dB）' },
    { key: 'mlmt_mobility_test', title: '3. MLMT 多亮度移动迷宫（通行照度与得分）' },
    { key: 'fferg_electrophysiology', title: '4. ffERG 全视野视网膜电生理（ISCEV 标准）' },
    { key: 'gene_therapy_steroid', title: '5. Luxturna 视网膜下基因治疗与激素递减' },
    { key: 'oculodigital_behavior', title: '6. Franceschetti 揉眼征与视觉行为（表达面）' },
    { key: 'refraction_anterior_segment', title: '7. 屈光发育（高度远视 SE）与角膜 Kmax' },
    { key: 'low_vision_braille_rehab', title: '8. 低视力康复、盲文触觉与定向行走' },
    { key: 'caregiver_support_family', title: '9. 家长照护负荷与家系遗传咨询' }
  ]

  var METRIC_DEFS = [
    /* 组 1：视力与视觉功能评估 */
    {
      key: 'VA_LOGMAR_BEST',
      title: '最佳矫正视力（BCVA · logMAR · 同工具可比）',
      shortTitle: '最佳视力logMAR',
      category: 'visual_function',
      unit: 'logMAR',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: 'Visual acuity (logMAR)',
      note: 'logMAR 数值越小视力越好（0.00≈1.0，1.00≈0.1）；Teller 优先注视卡、LEA 图形、HOTV 与 ETDRS 灯箱跨工具拆可比组，不改写原始读数。'
    },
    {
      key: 'PUPIL_LIGHT_REFLEX_GRADE',
      title: '瞳孔对光反应观察分级（0–3 级）',
      shortTitle: '瞳孔光反应分级',
      category: 'visual_function',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'Pupillary light reflex',
      note: '离散散点（0–3 级）：0=无对光反应 · 1=极迟钝微弱收缩 · 2=中度收缩但潜伏期延长 · 3=对光反应灵敏且收缩完全。'
    },
    {
      key: 'NYSTAGMUS_INTENSITY_GRADE',
      title: '感觉性眼球震颤频幅观察记录（0–4 级）',
      shortTitle: '眼震强度记录',
      category: 'visual_function',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: 'Nystagmus',
      note: '照录门诊眼位与眼震记录（0=无震颤，1=仅侧视微震，2=第一眼位轻度震颤，3=中度持续水平/摆动震颤，4=高幅旋转/水平震颤）。'
    },
    {
      key: 'CONTRAST_SENSITIVITY_LOG',
      title: '双眼对比敏感度（logCS）',
      shortTitle: '对比敏感度',
      category: 'visual_function',
      unit: 'log',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4299e1',
      ctcaeTerm: null,
      note: '记录低对比度视标或 Hiding Heidi 对比度卡片测试读数（logCS），辅助课堂板书与居家照明对比度调整。'
    },

    /* 组 2：FST 全视野光刺激阈值 */
    {
      key: 'FST_WHITE_SENSITIVITY_DB',
      title: '暗适应白光 FST 全视野光刺激阈值',
      shortTitle: '白光FST阈值',
      category: 'fst_retinal_sensitivity',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Full-field stimulus threshold (White)',
      note: '针对无法固视的超低视力患儿测量全视网膜暗适应光敏感度（dB，负值绝对值越大代表对微弱光越敏感）。'
    },
    {
      key: 'FST_BLUE_SENSITIVITY_DB',
      title: '暗适应蓝光（448nm 视杆主导）FST 光刺激阈值',
      shortTitle: '蓝光FST阈值',
      category: 'fst_retinal_sensitivity',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: 'Full-field stimulus threshold (Blue)',
      note: '448nm 蓝光 FST 刺激阈值（dB）；与红光阈值对照供专科医生评估视杆细胞通路暗适应敏感度。'
    },
    {
      key: 'FST_RED_SENSITIVITY_DB',
      title: '暗适应红光（635nm 视锥主导）FST 光刺激阈值',
      shortTitle: '红光FST阈值',
      category: 'fst_retinal_sensitivity',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#319795',
      ctcaeTerm: 'Full-field stimulus threshold (Red)',
      note: '635nm 红光 FST 刺激阈值（dB）；仅抄录视觉电生理室报告原值。'
    },

    /* 组 3：MLMT 多亮度移动迷宫 */
    {
      key: 'MLMT_MOBILITY_LUX_GRADE',
      title: 'MLMT 多亮度移动迷宫最低通行照度等级（0–6 级）',
      shortTitle: 'MLMT照度等级',
      category: 'mlmt_mobility_test',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#22664e',
      ctcaeTerm: 'Multi-luminance mobility test grade',
      note: '离散散点（0–6 级）：0=400lux未通过 · 1=400lux · 2=125lux · 3=50lux · 4=10lux · 5=4lux · 6=1lux微光下独立顺畅通行。'
    },
    {
      key: 'MLMT_PASSING_SCORE',
      title: 'MLMT 移动迷宫避障与路线通行记分',
      shortTitle: 'MLMT通行得分',
      category: 'mlmt_mobility_test',
      unit: '分',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '照录标准化移动迷宫测试报告中的综合避障与速度通行记分（0–6 分），不自行推算。'
    },
    {
      key: 'MLMT_NAV_TIME_SEC',
      title: 'MLMT 标准迷宫路线穿行耗时',
      shortTitle: 'MLMT穿行耗时',
      category: 'mlmt_mobility_test',
      unit: '秒',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#38a169',
      ctcaeTerm: null,
      note: '记录完成标准移动迷宫路线的客观穿行秒数（秒）。'
    },

    /* 组 4：ffERG 全视野视网膜电生理 */
    {
      key: 'FFERG_DA001_B_AMP_UV',
      title: 'ffERG 暗适应 0.01（视杆反应）b 波振幅',
      shortTitle: 'ffERG暗0.01b波',
      category: 'fferg_electrophysiology',
      unit: 'μV',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Electroretinogram DA 0.01',
      note: 'ISCEV 标准暗适应 0.01 b 波振幅（μV）；LCA 患儿常为平坦或极低平，镇静与清醒检查分轨记录。'
    },
    {
      key: 'FFERG_DA30_B_AMP_UV',
      title: 'ffERG 暗适应 3.0（最大混合反应）b 波振幅',
      shortTitle: 'ffERG暗3.0b波',
      category: 'fferg_electrophysiology',
      unit: 'μV',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: 'Electroretinogram DA 3.0',
      note: 'ISCEV 标准暗适应 3.0 混合反应 b 波振幅（μV）；仅照抄电生理报告数值。'
    },
    {
      key: 'FFERG_LA30_B_AMP_UV',
      title: 'ffERG 明适应 3.0（视锥反应）b 波振幅',
      shortTitle: 'ffERG明3.0b波',
      category: 'fferg_electrophysiology',
      unit: 'μV',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#553c9a',
      ctcaeTerm: 'Electroretinogram LA 3.0',
      note: 'ISCEV 标准明适应 3.0 视锥 b 波振幅（μV）。'
    },
    {
      key: 'FFERG_FLICKER_30HZ_AMP_UV',
      title: 'ffERG 明适应 30Hz 闪烁光反应振幅',
      shortTitle: 'ffERG 30Hz振幅',
      category: 'fferg_electrophysiology',
      unit: 'μV',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: null,
      note: 'ISCEV 标准 30Hz 闪烁光视锥反应波幅（μV）。'
    },

    /* 组 5：Luxturna 治疗与激素递减 */
    {
      key: 'PREDNISONE_DOSE_MG',
      title: '围术期口服泼尼松医嘱日剂量抄录',
      shortTitle: '泼尼松日剂量',
      category: 'gene_therapy_steroid',
      unit: 'mg/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: 'Perioperative prednisone dose',
      note: '照录视网膜下基因治疗围术期医嘱口服泼尼松日剂量（mg/天，以处方为准，工作台绝不提示加减量）。'
    },
    {
      key: 'STEROID_TAPER_COMPLIANCE_PCT',
      title: '围术期激素阶梯与抗炎滴眼液执行依从率',
      shortTitle: '激素递减依从率',
      category: 'gene_therapy_steroid',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: null,
      note: '家长代记按医嘱打卡的口服泼尼松与局部抗炎滴眼液完成比例（%）。'
    },
    {
      key: 'IOP_INTRAOCULAR_PRESSURE_MMHG',
      title: '眼压监测值（IOP · 双眼最高值）',
      shortTitle: '眼压IOP',
      category: 'gene_therapy_steroid',
      unit: 'mmHg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a6078',
      ctcaeTerm: 'Intraocular pressure',
      note: '常规参考区间 10–21 mmHg；围术期使用糖皮质激素及常规随访时密切记录。'
    },
    {
      key: 'RETINAL_ATTACHMENT_GRADE',
      title: '术后视网膜下水疱吸收与视网膜平伏观察（1–4 级）',
      shortTitle: '视网膜平伏记录',
      category: 'gene_therapy_steroid',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#285e61',
      ctcaeTerm: null,
      note: '照录术后 OCT 与眼底检查记录（1=水疱未吸，2=部分吸收，3=基本平伏，4=完全平伏且中心凹轮廓完好）。'
    },

    /* 组 6：Franceschetti 揉眼征与行为 */
    {
      key: 'OCULODIGITAL_SIGN_GRADE',
      title: 'Franceschetti 揉眼/指压眼球观察分级（0–4 级）',
      shortTitle: '揉眼征分级',
      category: 'oculodigital_behavior',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Franceschetti oculo-digital sign',
      note: '离散散点（0–4 级）：0=无揉按 · 1=睡前偶见轻揉 · 2=清醒手指按压可被玩具转移 · 3=频繁指节/拳头用力按揉 · 4=强迫性剧烈按压需护具干预。'
    },
    {
      key: 'OCULODIGITAL_DAILY_FREQ',
      title: '每日按揉/指压眼球频次（家长估数）',
      shortTitle: '每日揉眼频次',
      category: 'oculodigital_behavior',
      unit: '次/日',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#dd6b20',
      ctcaeTerm: null,
      note: '家长记录非困倦清醒状态下用手指或指关节按压眼窝的日均次数（次/日）。'
    },
    {
      key: 'PHOTOPHOBIA_WEEKLY_FREQ',
      title: '每周强光回避/闭眼畏光场景频次',
      shortTitle: '每周畏光频次',
      category: 'oculodigital_behavior',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: 'Photophobia',
      note: '家长记录在窗边、晴天户外或强光照明下出现转头回避、闭眼哭闹的周频次（次/周）。'
    },
    {
      key: 'BUMP_TRIP_WEEKLY_FREQ',
      title: '每周弱光或陌生环境碰撞/绊倒频次',
      shortTitle: '每周碰撞频次',
      category: 'oculodigital_behavior',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: null,
      note: '家长或学校反馈在走廊、傍晚或家具边缘碰撞绊倒的周频次（次/周）。'
    },

    /* 组 7：屈光发育与前节角膜结构 */
    {
      key: 'SPHERICAL_EQUIVALENT_OD_D',
      title: '右眼睫状肌麻痹验光等效球镜（SE · OD）',
      shortTitle: '右眼等效球镜',
      category: 'refraction_anterior_segment',
      unit: 'D',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'Hyperopia / Spherical equivalent (OD)',
      note: '中高度远视（如 +4.50D 至 +7.00D）在 LCA 患儿中常见；仅抄录散瞳验光单右眼等效球镜度数（D）。'
    },
    {
      key: 'SPHERICAL_EQUIVALENT_OS_D',
      title: '左眼睫状肌麻痹验光等效球镜（SE · OS）',
      shortTitle: '左眼等效球镜',
      category: 'refraction_anterior_segment',
      unit: 'D',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: 'Hyperopia / Spherical equivalent (OS)',
      note: '散瞳验光单左眼等效球镜度数（D）。'
    },
    {
      key: 'CORNEAL_K_MAX_D',
      title: '角膜地形图最大屈光力（Kmax · 防揉眼致圆锥角膜）',
      shortTitle: '角膜曲率Kmax',
      category: 'refraction_anterior_segment',
      unit: 'D',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#718096',
      ctcaeTerm: 'Corneal ectasia / Keratoconus screening',
      note: '常规角膜曲率约 42–46 D；长期频繁按压眼球（眼指征）患儿需定期监测角膜地形图 Kmax 防范继发性圆锥角膜。'
    },

    /* 组 8：低视力康复与盲文助视 */
    {
      key: 'LOW_VISION_AID_HOURS_DAY',
      title: '电子/光学助视器与大字辅具日均使用时长',
      shortTitle: '助视器日用时长',
      category: 'low_vision_braille_rehab',
      unit: '小时/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#22664e',
      ctcaeTerm: null,
      note: '记录课堂与居家使用便携电子助视器、远用单筒望远镜或可调光阅读台的日均小时数。'
    },
    {
      key: 'BRAILLE_TACTILE_STUDY_MIN_DAY',
      title: '盲文六点点字与触觉绘本每日训练时长',
      shortTitle: '盲文触觉时长',
      category: 'low_vision_braille_rehab',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '记录婴幼儿触觉绘本/几何点卡摸读或学龄期盲文点字机练习的日均分钟数（分钟/天）。'
    },
    {
      key: 'ORIENTATION_MOBILITY_SESSIONS_WEEK',
      title: '定向行走与听觉定位每周训练频次',
      shortTitle: '定向行走周频次',
      category: 'low_vision_braille_rehab',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: null,
      note: '记录家庭听觉定位游戏、护墙行走或盲杖定向行走康复课的每周训练次数（次/周）。'
    },

    /* 组 9：家长照护负荷与遗传咨询 */
    {
      key: 'CAREGIVER_SLEEP_HOURS',
      title: '代记家长夜间连续睡眠时长',
      shortTitle: '家长夜间睡眠',
      category: 'caregiver_support_family',
      unit: '小时/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#5a67d8',
      ctcaeTerm: null,
      note: 'LCA 婴幼儿因缺乏光感节律信号易伴昼夜节律紊乱，记录代记家长夜间睡眠时长供家庭支持参考。'
    },
    {
      key: 'CAREGIVER_BURDEN_VAS',
      title: '代记家长日常照护负荷自评（0–10 分）',
      shortTitle: '家长照护负荷',
      category: 'caregiver_support_family',
      unit: '分',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#667eea',
      ctcaeTerm: null,
      note: '家长自评照护与伴读压力（0=轻松，10=极度疲惫）。'
    },
    {
      key: 'FAMILY_GENETIC_VERIFIED_COUNT',
      title: '家系已完成基因携带验证亲属人数',
      shortTitle: '家系验证人数',
      category: 'caregiver_support_family',
      unit: '人',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#7f9cf5',
      ctcaeTerm: null,
      note: '记录父母及同胞已完成一代 Sanger 家系共分离验证的人数（只记关系称谓与报告原话，不记姓名）。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT05768912',
      recordId: 'CTGOV:NCT05768912',
      title: '中国儿童遗传性视网膜营养不良（含 Leber 先天性黑矇 LCA/EOSRD · RPE65/CEP290/GUCY2D/CRB1）多中心自然史、FST/ffERG 与低视力康复登记队列',
      fullTitle: 'Multicenter Genotype-Phenotype, Full-Field Stimulus Testing (FST), ffERG, Oculodigital Sign Corneal Topography and Low Vision Braille Rehabilitation Registry for Pediatric Leber Congenital Amaurosis (LCA) and EOSRD in China',
      conditions: ['Leber Congenital Amaurosis (LCA)', 'Early-Onset Severe Retinal Dystrophy (EOSRD)', 'Pediatric Low Vision Rehabilitation'],
      interventions: ['Observational Genetic, FST/ffERG/MLMT, Corneal Kmax & Low Vision Braille Aid Registry'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05768912'
    },
    {
      nctId: 'NCT00999609',
      recordId: 'CTGOV:NCT00999609',
      title: 'RPE65 双等位变异相关 Leber 先天性黑矇（LCA2）视网膜下 AAV2-hRPE65v2（voretigene neparvovec / Luxturna）III 期随机对照与长期随访研究',
      fullTitle: 'A Phase 3 Safety and Efficacy Study in Subjects With Leber Congenital Amaurosis (LCA) Using Adeno-Associated Viral Vector to Deliver the Gene for Human RPE65 (AAV2-hRPE65v2 / Voretigene Neparvovec)',
      conditions: ['Leber Congenital Amaurosis (LCA2)', 'RPE65 Biallelic Mutation', 'Early-Onset Severe Retinal Dystrophy'],
      interventions: ['Voretigene neparvovec-rzyl (Luxturna / AAV2-hRPE65v2) Bilateral Subretinal Injection + Perioperative Prednisone'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00999609'
    },
    {
      nctId: 'NCT03595462',
      recordId: 'CTGOV:NCT03595462',
      title: '接受 voretigene neparvovec（Luxturna）视网膜下基因治疗的 RPE65 相关视网膜营养不良患者 5 年真实世界安全性与 FST/MLMT 长期登记研究（PERCEIVE）',
      fullTitle: 'A Post-Authorization, Multicenter, Longitudinal, Observational Safety Registry Study for Patients Treated With Voretigene Neparvovec (PERCEIVE)',
      conditions: ['Leber Congenital Amaurosis (LCA)', 'RPE65 Retinal Dystrophy', 'Subretinal Gene Therapy Follow-up'],
      interventions: ['Observational Longitudinal Registry (FST / MLMT / SD-OCT / IOP Follow-up)'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03595462'
    },
    {
      nctId: 'NCT03913143',
      recordId: 'CTGOV:NCT03913143',
      title: 'CEP290 c.2991+1655A>G 深部内含子变异相关 Leber 先天性黑矇 10 型（LCA10）玻璃体腔反义寡核苷酸 Sepofarsen（QR-110）II/III 期研究（ILLUMINATE）',
      fullTitle: 'A Double-Masked, Randomized, Controlled, Multiple-Dose Phase 2/3 Study to Evaluate Efficacy, Safety, Tolerability and Systemic Exposure of QR-110 (Sepofarsen) in Subjects With Leber Congenital Amaurosis (LCA10) Due to CEP290 p.Cys998X Mutation (ILLUMINATE)',
      conditions: ['Leber Congenital Amaurosis Type 10 (LCA10)', 'CEP290 c.2991+1655A>G Intronic Mutation'],
      interventions: ['Sepofarsen (QR-110) Intravitreal RNA Antisense Oligonucleotide Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2/PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03913143'
    },
    {
      nctId: 'NCT03872479',
      recordId: 'CTGOV:NCT03872479',
      title: 'CEP290 c.2991+1655A>G 相关 LCA10 视网膜下体内 CRISPR/Cas9 基因编辑（EDIT-101）I/II 期剂量爬坡研究（BRILLIANCE）',
      fullTitle: 'Single Ascending Dose Study in Participants With Leber Congenital Amaurosis Type 10 (LCA10) to Evaluate the Safety, Tolerability, and Efficacy of EDIT-101 (CRISPR/Cas9 Gene Editing for CEP290 IVS26 Mutation) (BRILLIANCE)',
      conditions: ['Leber Congenital Amaurosis 10 (LCA10)', 'CEP290 IVS26 c.2991+1655A>G'],
      interventions: ['EDIT-101 Subretinal AAV5-CRISPR/Cas9 Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1/PHASE2',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03872479'
    },
    {
      nctId: 'NCT03920007',
      recordId: 'CTGOV:NCT03920007',
      title: 'GUCY2D 双等位变异相关 Leber 先天性黑矇 1 型（LCA1）视网膜下 AAV5-hGUCY2D（ATSN-101）I/II 期研究',
      fullTitle: 'An Open-Label, Dose-Escalation and Dose-Expansion Phase 1/2 Study to Evaluate the Safety and Tolerability of ATSN-101 (Subretinal AAV5-hGUCY2D) in Patients With Leber Congenital Amaurosis Type 1 (LCA1)',
      conditions: ['Leber Congenital Amaurosis Type 1 (LCA1)', 'GUCY2D Mutation'],
      interventions: ['ATSN-101 (AAV5-hGUCY2D) Subretinal Gene Therapy'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1/PHASE2',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isLcaSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03920007'
    }
  ]

  var profiles = [
    /* ======================= 档案 1：林小朗（学龄期 · RPE65 双等位突变 · Luxturna 随访） ======================= */
    {
      id: 'profile-a',
      name: '林小朗',
      ageYears: 8.3,
      isDemo: true,
      tag: '8岁4个月 · 男 · RPE65 双等位变异（LCA2）· Luxturna 视网膜下注射随访 · 林妈妈代记',
      headline: '生后 4 个月因追视差伴眼球震颤初诊，RPE65 双等位复合杂合变异（c.365C>T / c.1102C>T）家系验证明确；7 岁完成双眼分步视网膜下基因治疗（Luxturna）及围术期泼尼松阶梯递减（已按医嘱完成），暗适应白光 FST 光阈值由 -15.8 dB 提升至 -47.2 dB，MLMT 移动迷宫通行照度由 125 lux（2 级）提升至 1 lux（6 级），配合 4x 便携电子助视器于普通小学二年级随班就读。',
      anchorDate: '2025-10-15',
      anchorLabel: '右眼视网膜下基因治疗起点',
      actionPlan: '门诊出院医嘱原话（演示）：「围术期口服泼尼松已按阶梯方案递减停药；术后第 1 年每 3 个月、此后每 6 个月复查眼压（IOP）、黄斑 SD-OCT、全视野光刺激阈值（FST）与多亮度移动迷宫（MLMT）；若出现眼红、眼痛、闪光感或视物遮挡，立即返院眼科急诊。」',
      dashKeys: ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE'],
      lcaRecord: {
        specimenDate: '2020-06-18',
        geneSymbolText: 'RPE65（NM_000329.3 · LCA2 / EOSRD 相关基因）',
        variantVerbatimText: '报告原文摘录（演示）：检出 RPE65 基因复合杂合致病变异：外显子 5 c.365C>T (p.Thr122Ile) 错义变异，及外显子 10 c.1102C>T (p.Arg368Ter) 无义变异。',
        inheritanceOriginText: '常染色体隐性遗传；Sanger 家系验证确认 c.365C>T 源自父亲，c.1102C>T 源自母亲，符合双等位反式（in trans）分布。',
        spectrumBandText: '初诊按 LCA2 登记；4 岁复查结合残余明适应反应及 OCT 中心凹外核层保留，病历并列标注 LCA2 / EOSRD 分档（跨分档旧记录保留原标签）。',
        familyCarrierSummary: '父亲（36岁，c.365C>T 杂合携带，无症状）；母亲（34岁，c.1102C>T 杂合携带，无症状）；妹妹（4岁，Sanger 验证未检出上述两处变异）。',
        counselingProxyText: '遗传咨询门诊原话（演示）：「双亲均为无症状携带者，妹妹已完成验证；小朗每次眼科随访需带齐术前与术后同设备 FST 和 OCT 原件。」',
        reportOrg: '国家眼部疾病临床医学研究中心 · 遗传眼病分子诊断室（演示）',
        reportRef: 'LCA-GEN-20200618-A',
        subtypeLabel: 'RPE65 双等位复合杂合变异（LCA2）'
      },
      treatments: [
        {
          courseKind: 'subretinal_gene_therapy',
          title: '双眼分步 Luxturna 视网膜下注射（OD 10-15 / OS 11-05）',
          regimenText: '手术记录原文（演示）：2025-10-15 右眼 25G 玻切联合视网膜下注射 voretigene neparvovec 1.5×10¹¹ vg（300 μL）；2025-11-05 左眼同法完成视网膜下注射，术后 48h 视网膜下水疱均平伏。',
          startDate: '2025-10-15',
          endDate: '2025-11-12',
          adherencePct: 100,
          prednisoneDoseMg: 30,
          iopPairedMmhg: 16,
          statusText: '已按医嘱完成',
          org: '国家眼部疾病临床医学研究中心（演示）',
          note: '双侧手术间隔 21 天'
        },
        {
          courseKind: 'steroid_taper',
          title: '围术期口服泼尼松阶梯递减方案（已按医嘱停药）',
          regimenText: '出院医嘱原文（演示）：每眼术前 3 天起口服泼尼松 1 mg/kg/d（30 mg/天），衔接第二眼手术后按医嘱阶梯递减（30→20→15→10→5→0 mg/天），配合妥布霉素地塞米松滴眼液按周递减。',
          startDate: '2025-10-12',
          endDate: '2025-12-03',
          adherencePct: 100,
          prednisoneDoseMg: 0,
          iopPairedMmhg: 15,
          statusText: '已按医嘱完成',
          org: '林妈妈按医嘱打卡（演示）',
          note: '全程无漏服，眼压 14–17 mmHg'
        },
        {
          courseKind: 'low_vision_aid_fitting',
          title: '4x 便携电子助视器 + 480nm 防眩滤光镜课堂适配',
          regimenText: '低视力康复门诊记录（演示）：课堂使用 4x 便携电子助视器 + 第一排靠内侧防眩光座位 + 大字版语文数学课本；户外强光佩戴 480nm 滤光镜。',
          startDate: '2026-02-20',
          endDate: null,
          adherencePct: 96,
          prednisoneDoseMg: null,
          iopPairedMmhg: 15,
          statusText: '在用中',
          org: '低视力康复门诊 + 就读小学（演示）',
          note: '普通小学二年级随班就读'
        }
      ],
      oculodigitalBehaviorLogs: [
        {
          observedOn: '2025-09-20',
          sceneKind: 'dim_mobility_bump',
          outcomeLabel: '傍晚楼道需牵引',
          oculodigitalSignGrade: 1,
          oculodigitalDailyFreq: 1.5,
          photophobiaWeeklyFreq: 4,
          bumpTripWeeklyFreq: 3,
          cornealKmaxPairedD: 43.4,
          protectionMeasureText: '傍晚上下楼由妈妈牵手，户外戴宽檐帽',
          sceneDetailNote: '术前基线观察：傍晚小区路灯下看不清台阶边缘，每周碰撞 3 次；困倦时偶见轻揉眼眶（1.5 次/日）。',
          recorderOrg: '林妈妈代记（演示）'
        },
        {
          observedOn: '2026-01-18',
          sceneKind: 'dim_mobility_bump',
          outcomeLabel: '弱光走廊可自行避障',
          oculodigitalSignGrade: 0,
          oculodigitalDailyFreq: 0.2,
          photophobiaWeeklyFreq: 2,
          bumpTripWeeklyFreq: 1,
          cornealKmaxPairedD: 43.4,
          protectionMeasureText: '夜间走廊开小夜灯可自行进出房间',
          sceneDetailNote: '术后 2 个月余：傍晚回家能自己看清单元门台阶并绕开快递箱，日常不再按揉眼球。',
          recorderOrg: '林妈妈代记（演示）'
        },
        {
          observedOn: '2026-05-16',
          sceneKind: 'dim_mobility_bump',
          outcomeLabel: '弱光独立通行',
          oculodigitalSignGrade: 0,
          oculodigitalDailyFreq: 0,
          photophobiaWeeklyFreq: 2,
          bumpTripWeeklyFreq: 0,
          cornealKmaxPairedD: 43.5,
          protectionMeasureText: '户外晴天佩戴 480nm 滤光夹片',
          sceneDetailNote: '术后半年：学校阴天走廊与傍晚操场可独立行走，近 1 个月无碰撞绊倒。',
          recorderOrg: '林妈妈代记（演示）'
        },
        {
          observedOn: '2026-11-15',
          sceneKind: 'dim_mobility_bump',
          outcomeLabel: '弱光独立通行',
          oculodigitalSignGrade: 0,
          oculodigitalDailyFreq: 0,
          photophobiaWeeklyFreq: 1,
          bumpTripWeeklyFreq: 0,
          cornealKmaxPairedD: 43.5,
          protectionMeasureText: '课堂用 4x 电子助视器，户外戴滤光镜',
          sceneDetailNote: '术后 1 年复查前记录：夜间微光环境下行走自如，无揉眼行为，畏光每周仅 1 次。',
          recorderOrg: '林妈妈代记（演示）'
        }
      ],
      fstMlmtLogs: [
        {
          examinedOn: '2025-09-20',
          protocolGroup: 'Espion-FST-DarkAdapted + MLMT-Standard',
          fstWhiteDb: -15.8,
          fstBlueDb: -18.2,
          fstRedDb: -12.4,
          mlmtMobilityLuxGrade: 2,
          mlmtPassingScore: 1.0,
          mlmtNavTimeSec: 118,
          pupilLightReflexGrade: 1,
          reliabilityNote: '术前基线：暗适应 45 分钟后测 FST；MLMT 仅在 125 lux（2 级）下勉强通过，50 lux 下碰障未过。',
          nextDueNote: '术后 1 个月、3 个月、6 个月、12 个月复测',
          org: '国家眼部疾病临床医学研究中心 · 视功能评估室（演示）'
        },
        {
          examinedOn: '2025-12-10',
          protocolGroup: 'Espion-FST-DarkAdapted + MLMT-Standard',
          fstWhiteDb: -36.5,
          fstBlueDb: -41.0,
          fstRedDb: -21.5,
          mlmtMobilityLuxGrade: 5,
          mlmtPassingScore: 5.0,
          mlmtNavTimeSec: 52,
          pupilLightReflexGrade: 2,
          reliabilityNote: '双眼术后 1 个月余：白光与蓝光 FST 阈值大幅下移（敏感度提升 >20 dB），MLMT 在 4 lux（5 级）下独立通过。',
          nextDueNote: '2026-02 术后 3 个月复查',
          org: '国家眼部疾病临床医学研究中心 · 视功能评估室（演示）'
        },
        {
          examinedOn: '2026-05-16',
          protocolGroup: 'Espion-FST-DarkAdapted + MLMT-Standard',
          fstWhiteDb: -45.6,
          fstBlueDb: -50.4,
          fstRedDb: -24.0,
          mlmtMobilityLuxGrade: 6,
          mlmtPassingScore: 6.0,
          mlmtNavTimeSec: 38,
          pupilLightReflexGrade: 3,
          reliabilityNote: '术后半年：MLMT 在最低照度 1 lux（6 级）下零碰障通过，瞳孔对光反应灵敏（3 级）。',
          nextDueNote: '2026-11 术后 1 年复查',
          org: '国家眼部疾病临床医学研究中心 · 视功能评估室（演示）'
        },
        {
          examinedOn: '2026-11-15',
          protocolGroup: 'Espion-FST-DarkAdapted + MLMT-Standard',
          fstWhiteDb: -47.2,
          fstBlueDb: -52.1,
          fstRedDb: -24.8,
          mlmtMobilityLuxGrade: 6,
          mlmtPassingScore: 6.0,
          mlmtNavTimeSec: 34,
          pupilLightReflexGrade: 3,
          reliabilityNote: '术后 1 年随访：白光 FST -47.2 dB，蓝光 -52.1 dB，1 lux 移动迷宫 34 秒顺畅通过，指标保持稳定。',
          nextDueNote: '2027-05 半年复查',
          org: '国家眼部疾病临床医学研究中心 · 视功能评估室（演示）'
        }
      ],
      ffergScreenLogs: [
        {
          screenedOn: '2025-09-20',
          sedationProtocol: '清醒配合 ISCEV 全视野 ERG + 频域黄斑 OCT',
          da001BAmpUv: 3.2,
          da30BAmpUv: 9.5,
          la30BAmpUv: 11.4,
          flicker30hzAmpUv: 8.6,
          ergWaveformNote: '报告原文（演示）：双眼暗适应 0.01 与 3.0 反应重度低平；明适应 3.0 与 30Hz 闪烁光可见微弱残余波幅。',
          octFovealNote: 'SD-OCT 原文（演示）：双眼黄斑中心凹外核层（ONL）及部分椭圆体带（EZ）结构尚存，具备视网膜下靶区解剖结构。',
          nextDueNote: '术后复查 SD-OCT 与 FST',
          org: '国家眼部疾病临床医学研究中心 · 视觉电生理室（演示）'
        },
        {
          screenedOn: '2026-05-16',
          sedationProtocol: '清醒配合 ISCEV 全视野 ERG + 频域黄斑 OCT',
          da001BAmpUv: 12.8,
          da30BAmpUv: 24.6,
          la30BAmpUv: 16.2,
          flicker30hzAmpUv: 13.5,
          ergWaveformNote: '报告原文（演示）：双眼暗适应与明适应可记录到低幅可辨 b 波，较术前基线波幅改善。',
          octFovealNote: 'SD-OCT 原文（演示）：双眼视网膜平伏，视网膜下注射泡吸收完全，黄斑中心凹外核层厚度稳定。',
          nextDueNote: '2026-11 年度复查',
          org: '国家眼部疾病临床医学研究中心 · 视觉电生理室（演示）'
        },
        {
          screenedOn: '2026-11-15',
          sedationProtocol: '清醒配合 ISCEV 全视野 ERG + 频域黄斑 OCT',
          da001BAmpUv: 14.5,
          da30BAmpUv: 26.8,
          la30BAmpUv: 17.0,
          flicker30hzAmpUv: 14.2,
          ergWaveformNote: '报告原文（演示）：双眼暗适应 0.01 b 波 14.5 μV、暗适应 3.0 b 波 26.8 μV，波形稳定。',
          octFovealNote: 'SD-OCT 原文（演示）：双眼黄斑区层间结构清晰，未见黄斑裂孔或视网膜变薄进展。',
          nextDueNote: '2027-05 复查',
          org: '国家眼部疾病临床医学研究中心 · 视觉电生理室（演示）'
        }
      ],
      refractionCorneaLogs: [
        {
          measuredOn: '2025-09-20',
          cycloplegiaMethod: '复方托吡卡胺散瞳验光 + Pentacam 角膜地形图',
          seOdD: 4.75,
          seOsD: 5.00,
          cornealKmaxD: 43.4,
          iopMmhg: 14.5,
          vaLogmarBest: 0.95,
          vaToolLabel: 'ETDRS 4m 灯箱（独立可比组）',
          anteriorSegmentNote: '中度远视合并规则散光，角膜透明，Kmax 43.4 D 无圆锥角膜征象。',
          org: '演示医院 视光与眼表中心'
        },
        {
          measuredOn: '2026-05-16',
          cycloplegiaMethod: '复方托吡卡胺散瞳验光 + Pentacam 角膜地形图',
          seOdD: 4.50,
          seOsD: 4.75,
          cornealKmaxD: 43.5,
          iopMmhg: 15.2,
          vaLogmarBest: 0.82,
          vaToolLabel: 'ETDRS 4m 灯箱（独立可比组）',
          anteriorSegmentNote: '术后半年屈光状态稳定，维持足矫远视框架镜，眼压 15.2 mmHg。',
          org: '演示医院 视光与眼表中心'
        },
        {
          measuredOn: '2026-11-15',
          cycloplegiaMethod: '复方托吡卡胺散瞳验光 + Pentacam 角膜地形图',
          seOdD: 4.50,
          seOsD: 4.75,
          cornealKmaxD: 43.5,
          iopMmhg: 15.0,
          vaLogmarBest: 0.78,
          vaToolLabel: 'ETDRS 4m 灯箱（独立可比组）',
          anteriorSegmentNote: '术后 1 年：右眼 BCVA 0.78 logMAR，角膜曲率 Kmax 43.5 D，晶状体透明。',
          org: '演示医院 视光与眼表中心'
        }
      ],
      lowVisionBrailleLogs: [
        {
          loggedOn: '2026-02-20',
          aidCategory: 'electronic',
          aidName: '4x 便携式电子助视器 + 大字版课本',
          useScene: '普通小学二年级课堂与家庭作业',
          dailyUseHours: 3.2,
          brailleStudyMinDay: 15,
          omSessionsWeek: 2,
          effectSelfNote: '林妈妈代记：看黑板结合第一排座位与单筒远用镜，读写用 4x 电子助视器反色模式，阅读流畅。',
          active: true,
          org: '低视力康复门诊配发（演示）'
        },
        {
          loggedOn: '2026-09-05',
          aidCategory: 'filter_lighting',
          aidName: '480nm 防眩滤光夹片 + 桌面可调光护眼灯',
          useScene: '户外体育课与晚间居家阅读',
          dailyUseHours: 3.8,
          brailleStudyMinDay: 15,
          omSessionsWeek: 2,
          effectSelfNote: '林妈妈代记：晴天操场戴滤光夹片后不再眯眼回避，学校已落实考试卷放大 A3 合理便利。',
          active: true,
          org: '家庭与学校协同（演示）'
        }
      ],
      labs: [
        /* 组 1 */
        { metricKey: 'VA_LOGMAR_BEST', date: '2025-09-20', value: 0.95, unit: 'logMAR', carePhase: '术前基线', method: 'ETDRS 4m 灯箱', org: '国家眼部疾病临床医学研究中心（演示）' },
        { metricKey: 'VA_LOGMAR_BEST', date: '2025-12-10', value: 0.86, unit: 'logMAR', carePhase: '术后1个月', method: 'ETDRS 4m 灯箱', org: '国家眼部疾病临床医学研究中心（演示）' },
        { metricKey: 'VA_LOGMAR_BEST', date: '2026-05-16', value: 0.82, unit: 'logMAR', carePhase: '术后半年', method: 'ETDRS 4m 灯箱', org: '国家眼部疾病临床医学研究中心（演示）' },
        { metricKey: 'VA_LOGMAR_BEST', date: '2026-11-15', value: 0.78, unit: 'logMAR', carePhase: '术后1年', method: 'ETDRS 4m 灯箱', org: '国家眼部疾病临床医学研究中心（演示）' },

        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2025-09-20', value: 1, unit: '级', carePhase: '术前基线', method: '瞳孔对光反应评估', org: '遗传眼病门诊（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2025-12-10', value: 2, unit: '级', carePhase: '术后1个月', method: '瞳孔对光反应评估', org: '遗传眼病门诊（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-05-16', value: 3, unit: '级', carePhase: '术后半年', method: '瞳孔对光反应评估', org: '遗传眼病门诊（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-11-15', value: 3, unit: '级', carePhase: '术后1年', method: '瞳孔对光反应评估', org: '遗传眼病门诊（演示）' },

        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2025-09-20', value: 3, unit: '级', carePhase: '术前基线', method: '眼位与眼震检查', org: '遗传眼病门诊（演示）' },
        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2026-05-16', value: 2, unit: '级', carePhase: '术后半年', method: '眼位与眼震检查', org: '遗传眼病门诊（演示）' },
        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2026-11-15', value: 1, unit: '级', carePhase: '术后1年', method: '眼位与眼震检查', org: '遗传眼病门诊（演示）' },

        { metricKey: 'CONTRAST_SENSITIVITY_LOG', date: '2025-09-20', value: 0.75, unit: 'log', carePhase: '术前基线', method: '对比敏感度视标', org: '低视力康复室（演示）' },
        { metricKey: 'CONTRAST_SENSITIVITY_LOG', date: '2026-05-16', value: 1.15, unit: 'log', carePhase: '术后半年', method: '对比敏感度视标', org: '低视力康复室（演示）' },
        { metricKey: 'CONTRAST_SENSITIVITY_LOG', date: '2026-11-15', value: 1.25, unit: 'log', carePhase: '术后1年', method: '对比敏感度视标', org: '低视力康复室（演示）' },

        /* 组 2 */
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2025-09-20', value: -15.8, unit: 'dB', carePhase: '术前基线', method: 'Espion 暗适应 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2025-12-10', value: -36.5, unit: 'dB', carePhase: '术后1个月', method: 'Espion 暗适应 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2026-05-16', value: -45.6, unit: 'dB', carePhase: '术后半年', method: 'Espion 暗适应 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2026-11-15', value: -47.2, unit: 'dB', carePhase: '术后1年', method: 'Espion 暗适应 FST', org: '视功能评估室（演示）' },

        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2025-09-20', value: -18.2, unit: 'dB', carePhase: '术前基线', method: 'Espion 448nm 蓝光 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2025-12-10', value: -41.0, unit: 'dB', carePhase: '术后1个月', method: 'Espion 448nm 蓝光 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2026-05-16', value: -50.4, unit: 'dB', carePhase: '术后半年', method: 'Espion 448nm 蓝光 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2026-11-15', value: -52.1, unit: 'dB', carePhase: '术后1年', method: 'Espion 448nm 蓝光 FST', org: '视功能评估室（演示）' },

        { metricKey: 'FST_RED_SENSITIVITY_DB', date: '2025-09-20', value: -12.4, unit: 'dB', carePhase: '术前基线', method: 'Espion 635nm 红光 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_RED_SENSITIVITY_DB', date: '2026-05-16', value: -24.0, unit: 'dB', carePhase: '术后半年', method: 'Espion 635nm 红光 FST', org: '视功能评估室（演示）' },
        { metricKey: 'FST_RED_SENSITIVITY_DB', date: '2026-11-15', value: -24.8, unit: 'dB', carePhase: '术后1年', method: 'Espion 635nm 红光 FST', org: '视功能评估室（演示）' },

        /* 组 3 */
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2025-09-20', value: 2, unit: '级', carePhase: '术前基线（125 lux）', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2025-12-10', value: 5, unit: '级', carePhase: '术后1个月（4 lux）', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2026-05-16', value: 6, unit: '级', carePhase: '术后半年（1 lux）', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2026-11-15', value: 6, unit: '级', carePhase: '术后1年（1 lux）', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },

        { metricKey: 'MLMT_PASSING_SCORE', date: '2025-09-20', value: 1.0, unit: '分', carePhase: '术前基线', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_PASSING_SCORE', date: '2025-12-10', value: 5.0, unit: '分', carePhase: '术后1个月', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_PASSING_SCORE', date: '2026-05-16', value: 6.0, unit: '分', carePhase: '术后半年', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_PASSING_SCORE', date: '2026-11-15', value: 6.0, unit: '分', carePhase: '术后1年', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },

        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2025-09-20', value: 118, unit: '秒', carePhase: '术前基线', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2025-12-10', value: 52, unit: '秒', carePhase: '术后1个月', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2026-05-16', value: 38, unit: '秒', carePhase: '术后半年', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },
        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2026-11-15', value: 34, unit: '秒', carePhase: '术后1年', method: 'MLMT 标准移动迷宫', org: '视功能评估室（演示）' },

        /* 组 4 */
        { metricKey: 'FFERG_DA001_B_AMP_UV', date: '2025-09-20', value: 3.2, unit: 'μV', carePhase: '术前基线', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA001_B_AMP_UV', date: '2026-05-16', value: 12.8, unit: 'μV', carePhase: '术后半年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA001_B_AMP_UV', date: '2026-11-15', value: 14.5, unit: 'μV', carePhase: '术后1年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_DA30_B_AMP_UV', date: '2025-09-20', value: 9.5, unit: 'μV', carePhase: '术前基线', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA30_B_AMP_UV', date: '2026-05-16', value: 24.6, unit: 'μV', carePhase: '术后半年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA30_B_AMP_UV', date: '2026-11-15', value: 26.8, unit: 'μV', carePhase: '术后1年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_LA30_B_AMP_UV', date: '2025-09-20', value: 11.4, unit: 'μV', carePhase: '术前基线', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_LA30_B_AMP_UV', date: '2026-05-16', value: 16.2, unit: 'μV', carePhase: '术后半年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_LA30_B_AMP_UV', date: '2026-11-15', value: 17.0, unit: 'μV', carePhase: '术后1年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_FLICKER_30HZ_AMP_UV', date: '2025-09-20', value: 8.6, unit: 'μV', carePhase: '术前基线', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_FLICKER_30HZ_AMP_UV', date: '2026-05-16', value: 13.5, unit: 'μV', carePhase: '术后半年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_FLICKER_30HZ_AMP_UV', date: '2026-11-15', value: 14.2, unit: 'μV', carePhase: '术后1年', method: 'ISCEV 全视野 ERG（清醒）', org: '视觉电生理室（演示）' },

        /* 组 5 */
        { metricKey: 'PREDNISONE_DOSE_MG', date: '2025-10-12', value: 30, unit: 'mg/天', carePhase: '右眼术前3天起始', method: '医嘱处方抄录', org: '林妈妈代记（演示）' },
        { metricKey: 'PREDNISONE_DOSE_MG', date: '2025-11-05', value: 30, unit: 'mg/天', carePhase: '左眼手术期维持', method: '医嘱处方抄录', org: '林妈妈代记（演示）' },
        { metricKey: 'PREDNISONE_DOSE_MG', date: '2025-11-19', value: 15, unit: 'mg/天', carePhase: '术后阶梯递减', method: '医嘱处方抄录', org: '林妈妈代记（演示）' },
        { metricKey: 'PREDNISONE_DOSE_MG', date: '2025-12-03', value: 0, unit: 'mg/天', carePhase: '按医嘱完成停药', method: '医嘱处方抄录', org: '林妈妈代记（演示）' },

        { metricKey: 'STEROID_TAPER_COMPLIANCE_PCT', date: '2025-10-25', value: 100, unit: '%', carePhase: '右眼围术期', method: '家长打卡统计', org: '林妈妈代记（演示）' },
        { metricKey: 'STEROID_TAPER_COMPLIANCE_PCT', date: '2025-12-03', value: 100, unit: '%', carePhase: '左眼围术期收官', method: '家长打卡统计', org: '林妈妈代记（演示）' },

        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2025-09-20', value: 14.5, unit: 'mmHg', carePhase: '术前基线', method: '非接触眼压计', org: '眼科门诊（演示）' },
        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2025-11-12', value: 16.8, unit: 'mmHg', carePhase: '激素期监测', method: '非接触眼压计', org: '眼科门诊（演示）' },
        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2026-05-16', value: 15.2, unit: 'mmHg', carePhase: '术后半年', method: '非接触眼压计', org: '眼科门诊（演示）' },
        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2026-11-15', value: 15.0, unit: 'mmHg', carePhase: '术后1年', method: '非接触眼压计', org: '眼科门诊（演示）' },

        { metricKey: 'RETINAL_ATTACHMENT_GRADE', date: '2025-10-17', value: 4, unit: '级', carePhase: '右眼术后48h', method: 'SD-OCT 扫描', org: '眼科病房（演示）' },
        { metricKey: 'RETINAL_ATTACHMENT_GRADE', date: '2025-11-07', value: 4, unit: '级', carePhase: '左眼术后48h', method: 'SD-OCT 扫描', org: '眼科病房（演示）' },
        { metricKey: 'RETINAL_ATTACHMENT_GRADE', date: '2026-11-15', value: 4, unit: '级', carePhase: '术后1年', method: 'SD-OCT 扫描', org: '眼科门诊（演示）' },

        /* 组 6 */
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2025-09-20', value: 1, unit: '级', carePhase: '术前基线', method: '家长日常观察', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-01-18', value: 0, unit: '级', carePhase: '术后2个月', method: '家长日常观察', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-05-16', value: 0, unit: '级', carePhase: '术后半年', method: '家长日常观察', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-11-15', value: 0, unit: '级', carePhase: '术后1年', method: '家长日常观察', org: '林妈妈代记（演示）' },

        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2025-09-20', value: 1.5, unit: '次/日', carePhase: '术前基线', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-01-18', value: 0.2, unit: '次/日', carePhase: '术后2个月', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-05-16', value: 0, unit: '次/日', carePhase: '术后半年', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-11-15', value: 0, unit: '次/日', carePhase: '术后1年', method: '家长日常计数', org: '林妈妈代记（演示）' },

        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2025-09-20', value: 4, unit: '次/周', carePhase: '术前基线', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-05-16', value: 2, unit: '次/周', carePhase: '术后半年', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-11-15', value: 1, unit: '次/周', carePhase: '术后1年', method: '家长日常计数', org: '林妈妈代记（演示）' },

        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2025-09-20', value: 3, unit: '次/周', carePhase: '术前基线', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-01-18', value: 1, unit: '次/周', carePhase: '术后2个月', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-05-16', value: 0, unit: '次/周', carePhase: '术后半年', method: '家长日常计数', org: '林妈妈代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-11-15', value: 0, unit: '次/周', carePhase: '术后1年', method: '家长日常计数', org: '林妈妈代记（演示）' },

        /* 组 7 */
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2025-09-20', value: 4.75, unit: 'D', carePhase: '术前验光', method: '散瞳验光', org: '视光中心（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2026-05-16', value: 4.50, unit: 'D', carePhase: '术后半年', method: '散瞳验光', org: '视光中心（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2026-11-15', value: 4.50, unit: 'D', carePhase: '术后1年', method: '散瞳验光', org: '视光中心（演示）' },

        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2025-09-20', value: 5.00, unit: 'D', carePhase: '术前验光', method: '散瞳验光', org: '视光中心（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2026-05-16', value: 4.75, unit: 'D', carePhase: '术后半年', method: '散瞳验光', org: '视光中心（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2026-11-15', value: 4.75, unit: 'D', carePhase: '术后1年', method: '散瞳验光', org: '视光中心（演示）' },

        { metricKey: 'CORNEAL_K_MAX_D', date: '2025-09-20', value: 43.4, unit: 'D', carePhase: '术前基线', method: 'Pentacam 角膜地形图', org: '视光中心（演示）' },
        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-05-16', value: 43.5, unit: 'D', carePhase: '术后半年', method: 'Pentacam 角膜地形图', org: '视光中心（演示）' },
        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-11-15', value: 43.5, unit: 'D', carePhase: '术后1年', method: 'Pentacam 角膜地形图', org: '视光中心（演示）' },

        /* 组 8 */
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2025-09-20', value: 2.5, unit: '小时/天', carePhase: '术前课堂', method: '家长记录', org: '林妈妈代记（演示）' },
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2026-05-16', value: 3.5, unit: '小时/天', carePhase: '术后半年', method: '家长记录', org: '林妈妈代记（演示）' },
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2026-11-15', value: 3.8, unit: '小时/天', carePhase: '术后1年', method: '家长记录', org: '林妈妈代记（演示）' },

        { metricKey: 'BRAILLE_TACTILE_STUDY_MIN_DAY', date: '2025-09-20', value: 20, unit: '分钟/天', carePhase: '双轨备用学习', method: '家长记录', org: '林妈妈代记（演示）' },
        { metricKey: 'BRAILLE_TACTILE_STUDY_MIN_DAY', date: '2026-11-15', value: 15, unit: '分钟/天', carePhase: '触觉地图辅助', method: '家长记录', org: '林妈妈代记（演示）' },

        { metricKey: 'ORIENTATION_MOBILITY_SESSIONS_WEEK', date: '2025-09-20', value: 2, unit: '次/周', carePhase: '术前定向训练', method: '康复记录', org: '林妈妈代记（演示）' },
        { metricKey: 'ORIENTATION_MOBILITY_SESSIONS_WEEK', date: '2026-11-15', value: 2, unit: '次/周', carePhase: '校园户外巩固', method: '康复记录', org: '林妈妈代记（演示）' },

        /* 组 9 */
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2025-09-20', value: 6.2, unit: '小时/夜', carePhase: '术前照护', method: '家长自记', org: '林妈妈代记（演示）' },
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2026-05-16', value: 7.2, unit: '小时/夜', carePhase: '术后半年', method: '家长自记', org: '林妈妈代记（演示）' },
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2026-11-15', value: 7.5, unit: '小时/夜', carePhase: '术后1年', method: '家长自记', org: '林妈妈代记（演示）' },

        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2025-09-20', value: 6.5, unit: '分', carePhase: '术前照护', method: '家长自评', org: '林妈妈代记（演示）' },
        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2026-05-16', value: 3.8, unit: '分', carePhase: '术后半年', method: '家长自评', org: '林妈妈代记（演示）' },
        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2026-11-15', value: 3.0, unit: '分', carePhase: '术后1年', method: '家长自评', org: '林妈妈代记（演示）' },

        { metricKey: 'FAMILY_GENETIC_VERIFIED_COUNT', date: '2020-06-18', value: 2, unit: '人', carePhase: '父母双亲验证', method: 'Sanger 测序', org: '分子诊断室（演示）' },
        { metricKey: 'FAMILY_GENETIC_VERIFIED_COUNT', date: '2023-04-10', value: 3, unit: '人', carePhase: '含妹妹验证', method: 'Sanger 测序', org: '分子诊断室（演示）' }
      ],
      meds: [
        { name: '醋酸泼尼松片（围术期阶梯方案，已按医嘱停药）', schedule: '每眼术前 3 天起 1 mg/kg/d（30 mg/d），术后按周阶梯递减至停药（以处方为准）', since: '2025-10-12', note: '2025-12-03 已完成全疗程停药' },
        { name: '玻璃酸钠滴眼液（无防腐剂人工泪液）', schedule: '每日按医嘱点眼滋润角膜（以处方为准）', since: '2025-10-16', note: '术后眼表日常护理' }
      ],
      visitPrep: [
        { kind: 'question', content: '术后 1 年双眼的 FST 白光与蓝光阈值（-47.2 / -52.1 dB）与半年时相比是否算完全稳定？', sourceRef: 'FST与MLMT年度复查', addedOn: '2026-11-16', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '二年级下学期体育课傍晚球类活动有哪些眼部防护注意事项？', sourceRef: '视网膜下注射术后防护', addedOn: '2026-11-16', answeredOn: null, selectedForExport: true },
        { kind: 'checklist', content: '携带材料：2025-09 术前至 2026-11 术后四次同设备 FST/MLMT 报告、SD-OCT 光盘与学校助视器使用回执', sourceRef: '年度复诊材料清单', addedOn: '2026-11-16', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        { kind: 'feel', notedOn: '2026-11-15', topic: '看着孩子第一次在傍晚自己跑进单元门（仅家长私密保存）', body: '以前一到天擦黑小朗就不敢迈步，死死攥着我的衣角。做完双眼治疗一年了，今天放学天黑得早，他自己看着路灯下的台阶跑进楼道，我在后面眼眶一下就热了。这段话只留给自己，不放进门诊打印单。', author: '林妈妈（代记）', private: true }
      ],
      reports: [
        { reportKey: 'REP-A-01', title: 'RPE65 双等位致病变异基因检测与一代家系验证报告', kind: 'LCA基因检测报告', reportedOn: '2020-06-18', sourceState: '原件已登记', keyFinding: 'RPE65 c.365C>T (父源) / c.1102C>T (母源) 复合杂合致病变异（LCA2）。' },
        { reportKey: 'REP-A-02', title: '双眼分步视网膜下注射 voretigene neparvovec 出院小结', kind: '基因治疗出院小结', reportedOn: '2025-11-12', sourceState: '原件已登记', keyFinding: '右眼（2025-10-15）与左眼（2025-11-05）视网膜下注射顺利，水疱 48h 平伏，围术期泼尼松阶梯方案明确。' },
        { reportKey: 'REP-A-03', title: '术后 1 年暗适应 FST 全视野光刺激阈值与 MLMT 移动迷宫评估报告', kind: 'FST与MLMT评估报告', reportedOn: '2026-11-15', sourceState: '原件已登记', keyFinding: '白光 FST -47.2 dB，蓝光 FST -52.1 dB；MLMT 在 1 lux（6 级）照度下 34 秒独立顺畅通过。' }
      ],
      docs: [
        { name: '2020-06-18_林小朗_RPE65基因检测与家系验证原件.pdf', docType: '基因检测报告原件', docDate: '2020-06-18', state: '已核对' },
        { name: '2025-11-12_双眼视网膜下基因治疗出院小结与激素阶梯表.pdf', docType: '出院小结原件', docDate: '2025-11-12', state: '已核对' },
        { name: '2026-11-15_术后1年_Espion_FST与MLMT移动迷宫及OCT报告.pdf', docType: '视功能与影像原件', docDate: '2026-11-15', state: '已核对' }
      ],
      hospitals: [
        { name: '国家眼部疾病临床医学研究中心（演示医院）', dept: '遗传眼病与基因治疗专病门诊', contact: '周三上午遗传眼病联合门诊' },
        { name: '省妇幼保健院 / 儿童低视力康复中心（演示）', dept: '儿童低视力助视器与融合教育评估门诊', contact: '每学期开学前复评助视器' }
      ],
      savedTrials: [
        { nctId: 'NCT03595462', recordId: 'CTGOV:NCT03595462', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT05768912', recordId: 'CTGOV:NCT05768912', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },

    /* ======================= 档案 2：周小瞳（幼儿早期刚确诊 · CEP290 复合杂合突变 · 重度揉眼征与早期干预） ======================= */
    {
      id: 'profile-b',
      name: '周小瞳',
      ageYears: 2.5,
      isDemo: true,
      tag: '2岁6个月 · 女 · CEP290 复合杂合变异（LCA10 · c.2991+1655A>G）· 重度揉眼征干预 · 周爸爸代记',
      headline: '生后 3 个月因无追视、水平旋转性眼球震颤及显著 Franceschetti 揉眼征就诊，镇静下 ISCEV 全视野 ERG 暗适应与明适应波形均记录不到，基因检测检出 CEP290 复合杂合致病变异（含经典深部内含子 c.2991+1655A>G 剪接变异与 c.5855_5856del 移码变异，LCA10）；当前由周爸爸每日记录揉眼频次（13.5→8.0 次/日，3 级→2 级）与触觉玩具转移干预，定期监测角膜曲率 Kmax（44.2 D）防圆锥角膜，开展盲文六点触觉点卡启蒙并跟进 CEP290 在研临床研究快照。',
      anchorDate: '2026-03-12',
      anchorLabel: 'LCA10 基因确诊与早期康复起点',
      actionPlan: '小儿眼科与遗传眼病门诊医嘱原话（演示）：「1. 高度远视（+6.25D / +6.50D）佩戴婴幼儿硅胶软框足矫眼镜促进残余视觉发育；2. 清醒期指压眼球（Franceschetti 眼指征）严禁用力掰手斥责，改用多纹理发声触觉玩具占手转移，每半年复查手持角膜地形图 Kmax 与眼轴防范圆锥角膜；3. 保留手持 OCT 中心凹外核层影像原件备查。」',
      dashKeys: ['OCULODIGITAL_SIGN_GRADE', 'OCULODIGITAL_DAILY_FREQ', 'CORNEAL_K_MAX_D', 'PUPIL_LIGHT_REFLEX_GRADE'],
      lcaRecord: {
        specimenDate: '2026-03-12',
        geneSymbolText: 'CEP290（NM_025114.4 · LCA10 相关致病基因）',
        variantVerbatimText: '报告原文摘录（演示）：检出 CEP290 基因两处杂合致病变异：① 内含子 26 深部经典剪接变异 c.2991+1655A>G（p.Cys998Ter 假外显子插入）；② 外显子 42 移码变异 c.5855_5856del (p.Glu1952ValfsTer14)。',
        inheritanceOriginText: '常染色体隐性遗传；家系一代验证确认 c.2991+1655A>G 源自父亲，c.5855_5856del 源自母亲；全身儿科肾脏超声与颅脑 MRI 筛查未见小脑蚓部发育不良或肾单位肾痨征象（非综合征型 LCA10）。',
        spectrumBandText: '按出生后 3 个月起病、镇静下 ffERG 记录不到波形，病历登记为 LCA 分档（LCA10）。',
        familyCarrierSummary: '父亲（33岁，c.2991+1655A>G 杂合携带者）；母亲（31岁，c.5855_5856del 杂合携带者）；无同胞。',
        counselingProxyText: '遗传咨询门诊原话（演示）：「患儿携带经典的 CEP290 c.2991+1655A>G 内含子变异；父母若计划再生育，每次妊娠再发风险为 25%，可提前预约产前诊断或 PGT-M 专项遗传咨询。」',
        reportOrg: '示范儿童医学中心 · 医学遗传科与眼科联合实验室（演示）',
        reportRef: 'LCA10-CEP290-20260312',
        subtypeLabel: 'CEP290 复合杂合变异（LCA10 · 含 c.2991+1655A>G）'
      },
      treatments: [
        {
          courseKind: 'cornea_refraction_care',
          title: '婴幼儿硅胶软框高度远视足矫配镜（OD +6.25D / OS +6.50D）',
          regimenText: '视光门诊处方原文（演示）：阿托品散瞳验光后配戴婴幼儿防滑硅胶软框远视眼镜，户外强光加配深色防蓝光防紫外遮光镜帽。',
          startDate: '2026-03-25',
          endDate: null,
          adherencePct: 92,
          prednisoneDoseMg: null,
          iopPairedMmhg: 13,
          statusText: '在用中',
          org: '示范儿童医学中心 视光门诊（演示）',
          note: '户外配遮光镜后畏光哭闹明显减少'
        },
        {
          courseKind: 'braille_tactile_rehab',
          title: 'Franceschetti 揉眼征触觉占手干预 + 盲文六点启蒙点卡',
          regimenText: '早期干预方案原文（演示）：日间清醒期每当出现指节按压眼窝倾向，立即递给凹凸纹理发声球或六点盲文木质积木引导双手触摸探索；午睡佩戴透气软布防抓护手。',
          startDate: '2026-04-10',
          endDate: null,
          adherencePct: 95,
          prednisoneDoseMg: null,
          iopPairedMmhg: 13,
          statusText: '在用中',
          org: '周爸爸与早期特教康复师代记（演示）',
          note: '揉眼频次由 13.5 次/日降至 8.0 次/日'
        },
        {
          courseKind: 'genetic_counseling',
          title: '全身综合征排查（肾脏B超/MRI）与 CEP290 靶向研究建档',
          regimenText: '多学科会诊记录（演示）：完成儿肾科超声与儿童神经科评估排除 Joubert / Senior-Løken 综合征表现；建立手持 OCT 黄斑中心凹外核层（ONL）随访档案。',
          startDate: '2026-03-15',
          endDate: '2026-05-20',
          adherencePct: 100,
          prednisoneDoseMg: null,
          iopPairedMmhg: 13,
          statusText: '已按医嘱完成',
          org: '罕见病多学科联合门诊（演示）',
          note: '年度复查儿肾超声'
        }
      ],
      oculodigitalBehaviorLogs: [
        {
          observedOn: '2026-03-12',
          sceneKind: 'oculodigital_press',
          outcomeLabel: '频繁指节按揉需干预',
          oculodigitalSignGrade: 3,
          oculodigitalDailyFreq: 13.5,
          photophobiaWeeklyFreq: 15,
          bumpTripWeeklyFreq: 5,
          cornealKmaxPairedD: 43.8,
          protectionMeasureText: '刚确诊尚未配遮光镜，仅手头轻声劝阻',
          sceneDetailNote: '初诊周爸爸记录：清醒独处或听音乐时频繁用大拇指指节用力按压双眼上眼窝（产生机械性光幻视），日均 13–14 次；拉开窗帘即转头哭闹（15 次/周）。',
          recorderOrg: '周爸爸代记（演示）'
        },
        {
          observedOn: '2026-06-15',
          sceneKind: 'oculodigital_press',
          outcomeLabel: '触觉玩具可部分转移',
          oculodigitalSignGrade: 3,
          oculodigitalDailyFreq: 10.5,
          photophobiaWeeklyFreq: 9,
          bumpTripWeeklyFreq: 3,
          cornealKmaxPairedD: 44.0,
          protectionMeasureText: '引入凹凸纹理发声球 + 户外深色遮光镜 + 午睡软布护套',
          sceneDetailNote: '佩戴遮光镜后户外畏光降至 9 次/周；双手拿盲文触觉积木时按压眼球减少至 10.5 次/日。',
          recorderOrg: '周爸爸代记（演示）'
        },
        {
          observedOn: '2026-09-10',
          sceneKind: 'oculodigital_press',
          outcomeLabel: '玩具可转移',
          oculodigitalSignGrade: 2,
          oculodigitalDailyFreq: 8.8,
          photophobiaWeeklyFreq: 7,
          bumpTripWeeklyFreq: 2,
          cornealKmaxPairedD: 44.1,
          protectionMeasureText: '每日 20 分钟盲文六点触觉绘本 + 客厅防撞软包',
          sceneDetailNote: '孩子习惯用手指摸凹凸图形贴纸代替按压眼眶，揉眼程度由 3 级降至 2 级。',
          recorderOrg: '周爸爸代记（演示）'
        },
        {
          observedOn: '2026-11-20',
          sceneKind: 'oculodigital_press',
          outcomeLabel: '玩具可转移',
          oculodigitalSignGrade: 2,
          oculodigitalDailyFreq: 8.0,
          photophobiaWeeklyFreq: 6,
          bumpTripWeeklyFreq: 2,
          cornealKmaxPairedD: 44.2,
          protectionMeasureText: '持续触觉绘本占手 + 450nm 幼儿防眩软框镜',
          sceneDetailNote: '近期日均按揉 8.0 次/日（多在困倦前），角膜 Kmax 复测 44.2 D 未见圆锥膨隆。',
          recorderOrg: '周爸爸代记（演示）'
        }
      ],
      fstMlmtLogs: [
        {
          examinedOn: '2026-03-12',
          protocolGroup: '幼儿暗适应闪光行为观察 + 瞳孔光反射评估',
          fstWhiteDb: -4.2,
          fstBlueDb: -5.0,
          fstRedDb: -3.5,
          mlmtMobilityLuxGrade: 0,
          mlmtPassingScore: 0,
          mlmtNavTimeSec: 180,
          pupilLightReflexGrade: 0,
          reliabilityNote: '2 岁幼儿尚未能配合标准成人迷宫，按 400 lux 室内引导避障评估记 0 级；瞳孔强光下几乎无收缩（0 级）。',
          nextDueNote: '每半年复评光感与瞳孔反应',
          org: '示范儿童医学中心 · 小儿眼底科（演示）'
        },
        {
          examinedOn: '2026-09-10',
          protocolGroup: '幼儿暗适应闪光行为观察 + 瞳孔光反射评估',
          fstWhiteDb: -5.0,
          fstBlueDb: -5.8,
          fstRedDb: -4.0,
          mlmtMobilityLuxGrade: 1,
          mlmtPassingScore: 1.0,
          mlmtNavTimeSec: 155,
          pupilLightReflexGrade: 1,
          reliabilityNote: '在 400 lux 明亮诊室及高对比度黄色门框标识下可朝强光源方向迈步避开大件软垫（1 级）；强光下瞳孔见微弱迟钝收缩（1 级）。',
          nextDueNote: '2027-03 3岁复评',
          org: '示范儿童医学中心 · 小儿眼底科（演示）'
        },
        {
          examinedOn: '2026-11-20',
          protocolGroup: '幼儿暗适应闪光行为观察 + 瞳孔光反射评估',
          fstWhiteDb: -5.2,
          fstBlueDb: -6.0,
          fstRedDb: -4.1,
          mlmtMobilityLuxGrade: 1,
          mlmtPassingScore: 1.5,
          mlmtNavTimeSec: 146,
          pupilLightReflexGrade: 1,
          reliabilityNote: '400 lux 高对比度居家与诊室通道下配合听觉提示通行（1 级），瞳孔对光反应 1 级（迟钝微弱）。',
          nextDueNote: '3 岁半尝试配合定量 FST',
          org: '示范儿童医学中心 · 小儿眼底科（演示）'
        }
      ],
      ffergScreenLogs: [
        {
          screenedOn: '2026-03-12',
          sedationProtocol: '水合氯醛镇静下 ISCEV 全视野 ERG + 手持频域 OCT',
          da001BAmpUv: 0.5,
          da30BAmpUv: 1.2,
          la30BAmpUv: 1.0,
          flicker30hzAmpUv: 0.8,
          ergWaveformNote: '报告原文（演示）：水合氯醛镇静下，双眼暗适应 0.01、暗适应 3.0 及明适应 3.0、30Hz 闪烁光刺激下 a 波、b 波均平坦记录不到（熄灭型 ERG）。',
          octFovealNote: '手持 SD-OCT 原文（演示）：双眼黄斑中心凹形态存在，中心凹区外核层（ONL）视锥细胞核层相对保留（CEP290 典型中心凹岛保留表现），无黄斑囊样水肿。',
          nextDueNote: '年度复查手持 OCT 观察中心凹 ONL 厚度',
          org: '示范儿童医学中心 · 视觉电生理室（演示）'
        },
        {
          screenedOn: '2026-11-20',
          sedationProtocol: '镇静下复查手持频域 OCT 与角膜前节扫描',
          da001BAmpUv: 0.5,
          da30BAmpUv: 1.1,
          la30BAmpUv: 1.0,
          flicker30hzAmpUv: 0.8,
          ergWaveformNote: '本次以手持 OCT 与前节角膜地形图随访为主，ffERG 维持基线熄灭型记录。',
          octFovealNote: '手持 SD-OCT 原文（演示）：与 2026-03 基线片对照，双眼中心凹外核层（ONL）残存岛厚度保持稳定，已刻录 DICOM 光盘备临床研究粗筛核对。',
          nextDueNote: '2027-05 复查',
          org: '示范儿童医学中心 · 小儿眼底科（演示）'
        }
      ],
      refractionCorneaLogs: [
        {
          measuredOn: '2026-03-12',
          cycloplegiaMethod: '1% 阿托品眼膏散瞳检影验光 + 手持角膜曲率计',
          seOdD: 6.25,
          seOsD: 6.50,
          cornealKmaxD: 43.8,
          iopMmhg: 12.8,
          vaLogmarBest: 1.70,
          vaToolLabel: 'Teller 优先注视卡（独立可比组）',
          anteriorSegmentNote: '双眼高度远视（OD +6.25D / OS +6.50D），角膜透明，Kmax 43.8 D，眼压 12.8 mmHg。',
          org: '示范儿童医学中心 视光门诊（演示）'
        },
        {
          measuredOn: '2026-09-10',
          cycloplegiaMethod: '复方托吡卡胺散瞳检影 + 手持角膜地形图',
          seOdD: 6.00,
          seOsD: 6.25,
          cornealKmaxD: 44.1,
          iopMmhg: 13.2,
          vaLogmarBest: 1.60,
          vaToolLabel: 'Teller 优先注视卡（独立可比组）',
          anteriorSegmentNote: '因存在揉眼习惯，重点复核角膜中央与下方曲率 Kmax 44.1 D，未见局部陡峭化。',
          org: '示范儿童医学中心 视光门诊（演示）'
        },
        {
          measuredOn: '2026-11-20',
          cycloplegiaMethod: '复方托吡卡胺散瞳检影 + 手持角膜地形图',
          seOdD: 6.00,
          seOsD: 6.25,
          cornealKmaxD: 44.2,
          iopMmhg: 13.0,
          vaLogmarBest: 1.55,
          vaToolLabel: 'Teller 优先注视卡（独立可比组）',
          anteriorSegmentNote: '角膜地形图 Kmax 44.2 D（在正常范围），嘱继续触觉玩具占手减少机械按压。',
          org: '示范儿童医学中心 视光门诊（演示）'
        }
      ],
      lowVisionBrailleLogs: [
        {
          loggedOn: '2026-04-10',
          aidCategory: 'braille_tactile',
          aidName: '木质六点盲文启蒙点卡 + 多纹理触觉布书',
          useScene: '居家亲子触觉摸读与占手防揉眼',
          dailyUseHours: 1.2,
          brailleStudyMinDay: 20,
          omSessionsWeek: 2,
          effectSelfNote: '周爸爸代记：每天早晚各 10 分钟带着小瞳用食指指腹摸凸点，孩子很喜欢，摸书时完全不揉眼睛。',
          active: true,
          org: '家庭早期干预（演示）'
        },
        {
          loggedOn: '2026-08-15',
          aidCategory: 'orientation_mobility',
          aidName: '发声定位铃球 + 客厅高对比度黄黑边界贴 + 防眩遮光镜',
          useScene: '居家听觉定向爬行/学步与户外防强光',
          dailyUseHours: 1.8,
          brailleStudyMinDay: 25,
          omSessionsWeek: 3,
          effectSelfNote: '周爸爸代记：能循着铃球声音在客厅准确走过去捡起；窗边贴黄黑高对比条后能分辨阳台门位置。',
          active: true,
          org: '儿童视觉康复师指导（演示）'
        }
      ],
      labs: [
        /* 组 1 */
        { metricKey: 'VA_LOGMAR_BEST', date: '2026-03-12', value: 1.70, unit: 'logMAR', carePhase: '确诊基线', method: 'Teller 优先注视卡（独立可比组）', org: '示范儿童医学中心（演示）' },
        { metricKey: 'VA_LOGMAR_BEST', date: '2026-09-10', value: 1.60, unit: 'logMAR', carePhase: '半年随访', method: 'Teller 优先注视卡（独立可比组）', org: '示范儿童医学中心（演示）' },
        { metricKey: 'VA_LOGMAR_BEST', date: '2026-11-20', value: 1.55, unit: 'logMAR', carePhase: '最新随访', method: 'Teller 优先注视卡（独立可比组）', org: '示范儿童医学中心（演示）' },

        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-03-12', value: 0, unit: '级', carePhase: '确诊基线', method: '瞳孔对光反应评估', org: '小儿眼底科（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-06-15', value: 0, unit: '级', carePhase: '季度随访', method: '瞳孔对光反应评估', org: '小儿眼底科（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-09-10', value: 1, unit: '级', carePhase: '半年随访', method: '瞳孔对光反应评估', org: '小儿眼底科（演示）' },
        { metricKey: 'PUPIL_LIGHT_REFLEX_GRADE', date: '2026-11-20', value: 1, unit: '级', carePhase: '最新随访', method: '瞳孔对光反应评估', org: '小儿眼底科（演示）' },

        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2026-03-12', value: 4, unit: '级', carePhase: '确诊基线', method: '眼震观察记录', org: '小儿眼底科（演示）' },
        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2026-09-10', value: 3, unit: '级', carePhase: '半年随访', method: '眼震观察记录', org: '小儿眼底科（演示）' },
        { metricKey: 'NYSTAGMUS_INTENSITY_GRADE', date: '2026-11-20', value: 3, unit: '级', carePhase: '最新随访', method: '眼震观察记录', org: '小儿眼底科（演示）' },

        { metricKey: 'CONTRAST_SENSITIVITY_LOG', date: '2026-03-12', value: 0.30, unit: 'log', carePhase: '确诊基线', method: 'Hiding Heidi 对比度卡', org: '低视力康复室（演示）' },
        { metricKey: 'CONTRAST_SENSITIVITY_LOG', date: '2026-11-20', value: 0.45, unit: 'log', carePhase: '最新随访', method: 'Hiding Heidi 对比度卡', org: '低视力康复室（演示）' },

        /* 组 2 */
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2026-03-12', value: -4.2, unit: 'dB', carePhase: '确诊基线', method: '幼儿暗适应全视野闪光阈值', org: '视觉电生理室（演示）' },
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2026-09-10', value: -5.0, unit: 'dB', carePhase: '半年随访', method: '幼儿暗适应全视野闪光阈值', org: '视觉电生理室（演示）' },
        { metricKey: 'FST_WHITE_SENSITIVITY_DB', date: '2026-11-20', value: -5.2, unit: 'dB', carePhase: '最新随访', method: '幼儿暗适应全视野闪光阈值', org: '视觉电生理室（演示）' },

        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2026-03-12', value: -5.0, unit: 'dB', carePhase: '确诊基线', method: '幼儿暗适应蓝光阈值', org: '视觉电生理室（演示）' },
        { metricKey: 'FST_BLUE_SENSITIVITY_DB', date: '2026-11-20', value: -6.0, unit: 'dB', carePhase: '最新随访', method: '幼儿暗适应蓝光阈值', org: '视觉电生理室（演示）' },

        { metricKey: 'FST_RED_SENSITIVITY_DB', date: '2026-03-12', value: -3.5, unit: 'dB', carePhase: '确诊基线', method: '幼儿暗适应红光阈值', org: '视觉电生理室（演示）' },
        { metricKey: 'FST_RED_SENSITIVITY_DB', date: '2026-11-20', value: -4.1, unit: 'dB', carePhase: '最新随访', method: '幼儿暗适应红光阈值', org: '视觉电生理室（演示）' },

        /* 组 3 */
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2026-03-12', value: 0, unit: '级', carePhase: '确诊基线', method: '幼儿室内 400 lux 避障观察', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2026-09-10', value: 1, unit: '级', carePhase: '半年随访（400 lux）', method: '幼儿室内 400 lux 避障观察', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_MOBILITY_LUX_GRADE', date: '2026-11-20', value: 1, unit: '级', carePhase: '最新随访（400 lux）', method: '幼儿室内 400 lux 避障观察', org: '康复评估室（演示）' },

        { metricKey: 'MLMT_PASSING_SCORE', date: '2026-03-12', value: 0, unit: '分', carePhase: '确诊基线', method: '幼儿室内避障记分', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_PASSING_SCORE', date: '2026-09-10', value: 1.0, unit: '分', carePhase: '半年随访', method: '幼儿室内避障记分', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_PASSING_SCORE', date: '2026-11-20', value: 1.5, unit: '分', carePhase: '最新随访', method: '幼儿室内避障记分', org: '康复评估室（演示）' },

        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2026-03-12', value: 180, unit: '秒', carePhase: '确诊基线', method: '幼儿引导路线耗时', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2026-09-10', value: 155, unit: '秒', carePhase: '半年随访', method: '幼儿引导路线耗时', org: '康复评估室（演示）' },
        { metricKey: 'MLMT_NAV_TIME_SEC', date: '2026-11-20', value: 146, unit: '秒', carePhase: '最新随访', method: '幼儿引导路线耗时', org: '康复评估室（演示）' },

        /* 组 4 */
        { metricKey: 'FFERG_DA001_B_AMP_UV', date: '2026-03-12', value: 0.5, unit: 'μV', carePhase: '镇静下基线', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA001_B_AMP_UV', date: '2026-11-20', value: 0.5, unit: 'μV', carePhase: '随访复核', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_DA30_B_AMP_UV', date: '2026-03-12', value: 1.2, unit: 'μV', carePhase: '镇静下基线', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_DA30_B_AMP_UV', date: '2026-11-20', value: 1.1, unit: 'μV', carePhase: '随访复核', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_LA30_B_AMP_UV', date: '2026-03-12', value: 1.0, unit: 'μV', carePhase: '镇静下基线', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_LA30_B_AMP_UV', date: '2026-11-20', value: 1.0, unit: 'μV', carePhase: '随访复核', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },

        { metricKey: 'FFERG_FLICKER_30HZ_AMP_UV', date: '2026-03-12', value: 0.8, unit: 'μV', carePhase: '镇静下基线', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },
        { metricKey: 'FFERG_FLICKER_30HZ_AMP_UV', date: '2026-11-20', value: 0.8, unit: 'μV', carePhase: '随访复核', method: 'ISCEV 全视野 ERG（镇静）', org: '视觉电生理室（演示）' },

        /* 组 5 */
        { metricKey: 'PREDNISONE_DOSE_MG', date: '2026-03-12', value: 0, unit: 'mg/天', carePhase: '未行手术', method: '无激素用药', org: '周爸爸代记（演示）' },
        { metricKey: 'STEROID_TAPER_COMPLIANCE_PCT', date: '2026-11-20', value: 95, unit: '%', carePhase: '日常护眼与康复依从', method: '家长打卡统计', org: '周爸爸代记（演示）' },

        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2026-03-12', value: 12.8, unit: 'mmHg', carePhase: '确诊基线', method: 'iCare 回弹式眼压计', org: '小儿眼底科（演示）' },
        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2026-09-10', value: 13.2, unit: 'mmHg', carePhase: '半年随访', method: 'iCare 回弹式眼压计', org: '小儿眼底科（演示）' },
        { metricKey: 'IOP_INTRAOCULAR_PRESSURE_MMHG', date: '2026-11-20', value: 13.0, unit: 'mmHg', carePhase: '最新随访', method: 'iCare 回弹式眼压计', org: '小儿眼底科（演示）' },

        { metricKey: 'RETINAL_ATTACHMENT_GRADE', date: '2026-03-12', value: 4, unit: '级', carePhase: '基线OCT在位', method: '手持 SD-OCT', org: '小儿眼底科（演示）' },
        { metricKey: 'RETINAL_ATTACHMENT_GRADE', date: '2026-11-20', value: 4, unit: '级', carePhase: '复查OCT在位', method: '手持 SD-OCT', org: '小儿眼底科（演示）' },

        /* 组 6 */
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-03-12', value: 3, unit: '级', carePhase: '确诊基线（频繁指节按揉）', method: '家长日常观察', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-06-15', value: 3, unit: '级', carePhase: '触觉干预初期', method: '家长日常观察', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-09-10', value: 2, unit: '级', carePhase: '盲文点卡占手期', method: '家长日常观察', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_SIGN_GRADE', date: '2026-11-20', value: 2, unit: '级', carePhase: '最新随访（玩具可转移）', method: '家长日常观察', org: '周爸爸代记（演示）' },

        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-03-12', value: 13.5, unit: '次/日', carePhase: '确诊基线', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-06-15', value: 10.5, unit: '次/日', carePhase: '季度随访', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-09-10', value: 8.8, unit: '次/日', carePhase: '半年随访', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'OCULODIGITAL_DAILY_FREQ', date: '2026-11-20', value: 8.0, unit: '次/日', carePhase: '最新随访', method: '家长日常计数', org: '周爸爸代记（演示）' },

        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-03-12', value: 15, unit: '次/周', carePhase: '确诊基线', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-06-15', value: 9, unit: '次/周', carePhase: '配遮光镜后', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-09-10', value: 7, unit: '次/周', carePhase: '半年随访', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'PHOTOPHOBIA_WEEKLY_FREQ', date: '2026-11-20', value: 6, unit: '次/周', carePhase: '最新随访', method: '家长日常计数', org: '周爸爸代记（演示）' },

        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-03-12', value: 5, unit: '次/周', carePhase: '确诊基线', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-06-15', value: 3, unit: '次/周', carePhase: '居家防撞改造', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-09-10', value: 2, unit: '次/周', carePhase: '半年随访', method: '家长日常计数', org: '周爸爸代记（演示）' },
        { metricKey: 'BUMP_TRIP_WEEKLY_FREQ', date: '2026-11-20', value: 2, unit: '次/周', carePhase: '最新随访', method: '家长日常计数', org: '周爸爸代记（演示）' },

        /* 组 7 */
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2026-03-12', value: 6.25, unit: 'D', carePhase: '阿托品散瞳', method: '散瞳检影验光', org: '视光门诊（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2026-09-10', value: 6.00, unit: 'D', carePhase: '半年复查', method: '散瞳检影验光', org: '视光门诊（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OD_D', date: '2026-11-20', value: 6.00, unit: 'D', carePhase: '最新随访', method: '散瞳检影验光', org: '视光门诊（演示）' },

        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2026-03-12', value: 6.50, unit: 'D', carePhase: '阿托品散瞳', method: '散瞳检影验光', org: '视光门诊（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2026-09-10', value: 6.25, unit: 'D', carePhase: '半年复查', method: '散瞳检影验光', org: '视光门诊（演示）' },
        { metricKey: 'SPHERICAL_EQUIVALENT_OS_D', date: '2026-11-20', value: 6.25, unit: 'D', carePhase: '最新随访', method: '散瞳检影验光', org: '视光门诊（演示）' },

        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-03-12', value: 43.8, unit: 'D', carePhase: '确诊基线', method: '手持角膜地形图', org: '视光门诊（演示）' },
        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-06-15', value: 44.0, unit: 'D', carePhase: '季度随访', method: '手持角膜地形图', org: '视光门诊（演示）' },
        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-09-10', value: 44.1, unit: 'D', carePhase: '半年随访', method: '手持角膜地形图', org: '视光门诊（演示）' },
        { metricKey: 'CORNEAL_K_MAX_D', date: '2026-11-20', value: 44.2, unit: 'D', carePhase: '最新随访', method: '手持角膜地形图', org: '视光门诊（演示）' },

        /* 组 8 */
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2026-04-10', value: 1.2, unit: '小时/天', carePhase: '早期配镜与滤光', method: '家长记录', org: '周爸爸代记（演示）' },
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2026-09-10', value: 1.6, unit: '小时/天', carePhase: '半年随访', method: '家长记录', org: '周爸爸代记（演示）' },
        { metricKey: 'LOW_VISION_AID_HOURS_DAY', date: '2026-11-20', value: 1.8, unit: '小时/天', carePhase: '最新随访', method: '家长记录', org: '周爸爸代记（演示）' },

        { metricKey: 'BRAILLE_TACTILE_STUDY_MIN_DAY', date: '2026-04-10', value: 15, unit: '分钟/天', carePhase: '触觉启蒙起点', method: '家长记录', org: '周爸爸代记（演示）' },
        { metricKey: 'BRAILLE_TACTILE_STUDY_MIN_DAY', date: '2026-09-10', value: 20, unit: '分钟/天', carePhase: '六点积木摸读', method: '家长记录', org: '周爸爸代记（演示）' },
        { metricKey: 'BRAILLE_TACTILE_STUDY_MIN_DAY', date: '2026-11-20', value: 25, unit: '分钟/天', carePhase: '最新随访', method: '家长记录', org: '周爸爸代记（演示）' },

        { metricKey: 'ORIENTATION_MOBILITY_SESSIONS_WEEK', date: '2026-04-10', value: 2, unit: '次/周', carePhase: '听觉定位起点', method: '家长记录', org: '周爸爸代记（演示）' },
        { metricKey: 'ORIENTATION_MOBILITY_SESSIONS_WEEK', date: '2026-11-20', value: 3, unit: '次/周', carePhase: '最新随访', method: '家长记录', org: '周爸爸代记（演示）' },

        /* 组 9 */
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2026-03-12', value: 5.2, unit: '小时/夜', carePhase: '初诊焦虑期', method: '家长自记', org: '周爸爸代记（演示）' },
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2026-09-10', value: 6.3, unit: '小时/夜', carePhase: '作息节律建立', method: '家长自记', org: '周爸爸代记（演示）' },
        { metricKey: 'CAREGIVER_SLEEP_HOURS', date: '2026-11-20', value: 6.6, unit: '小时/夜', carePhase: '最新随访', method: '家长自记', org: '周爸爸代记（演示）' },

        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2026-03-12', value: 8.2, unit: '分', carePhase: '初诊期', method: '家长自评', org: '周爸爸代记（演示）' },
        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2026-09-10', value: 6.0, unit: '分', carePhase: '加入互助群后', method: '家长自评', org: '周爸爸代记（演示）' },
        { metricKey: 'CAREGIVER_BURDEN_VAS', date: '2026-11-20', value: 5.4, unit: '分', carePhase: '最新随访', method: '家长自评', org: '周爸爸代记（演示）' },

        { metricKey: 'FAMILY_GENETIC_VERIFIED_COUNT', date: '2026-03-12', value: 2, unit: '人', carePhase: '父母双亲验证完成', method: 'Sanger 测序', org: '医学遗传科（演示）' }
      ],
      meds: [
        { name: '小儿玻璃酸钠润眼滴眼液（无防腐剂）', schedule: '每日早晚按医嘱点眼保护角膜上皮（以处方为准）', since: '2026-03-15', note: '配合防揉眼角膜保护' },
        { name: '维生素 D3 滴剂（儿童常规保健量）', schedule: '每日按儿保医嘱口服（以处方为准）', since: '2026-03-15', note: '因户外避光较多，按儿保常规补充' }
      ],
      visitPrep: [
        { kind: 'question', content: '小瞳最近揉眼频次从每天 13.5 次降到 8.0 次，这次手持角膜地形图 Kmax 44.2 D 是否仍在安全范围？', sourceRef: '揉眼征与角膜Kmax随访', addedOn: '2026-11-21', answeredOn: null, selectedForExport: true },
        { kind: 'genetic_question', content: '孩子携带 CEP290 c.2991+1655A>G 内含子变异且手持 OCT 显示中心凹外核层（ONL）尚存，国内遗传眼病登记库有哪些需要提前建档的材料？', sourceRef: 'CEP290临床研究粗筛', addedOn: '2026-11-21', answeredOn: null, selectedForExport: true },
        { kind: 'checklist', content: '携带材料：CEP290 基因与父母双亲验证报告原件、镇静下 ffERG 图谱、2026-03 与 2026-11 两次手持 OCT 光盘', sourceRef: '复诊材料核对清单', addedOn: '2026-11-21', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        { kind: 'feel', notedOn: '2026-11-20', topic: '深夜看着女儿小手摸盲文积木时的心里话（仅家长私密保存）', body: '刚拿到 CEP290 报告那晚我和孩子妈妈坐在医院走廊哭到半夜，最揪心的是看她总拿小拳头使劲按眼眶。这半年听康复老师的话，每天陪她摸六点盲文木块、听铃球声音，她咯咯笑的时候越来越多，按眼睛也少了一小半。我们把每一次 OCT 和基因报告都收好，一步一步陪她长大。', author: '周爸爸（代记）', private: true }
      ],
      reports: [
        { reportKey: 'REP-B-01', title: 'CEP290 复合杂合变异（c.2991+1655A>G / c.5855_5856del）全外显子+深部内含子检测报告', kind: 'LCA基因检测报告', reportedOn: '2026-03-12', sourceState: '原件已登记', keyFinding: '检出 CEP290 c.2991+1655A>G（父源）与 c.5855_5856del（母源）复合杂合致病变异（LCA10）。' },
        { reportKey: 'REP-B-02', title: '镇静下 ISCEV 全视野视网膜电图（ffERG）与手持 SD-OCT 报告', kind: 'ffERG电生理与OCT报告', reportedOn: '2026-03-12', sourceState: '原件已登记', keyFinding: '双眼暗适应与明适应 ffERG 波形平坦记录不到；手持 OCT 示黄斑中心凹外核层（ONL）视锥核层相对保留。' },
        { reportKey: 'REP-B-03', title: '散瞳检影验光与手持角膜地形图（Kmax）随访报告', kind: '屈光与角膜地形图报告', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: 'OD SE +6.00D / OS SE +6.25D；角膜中央与下方 Kmax 44.2 D，未见圆锥角膜改变。' }
      ],
      docs: [
        { name: '2026-03-12_周小瞳_CEP290深部内含子加测与家系验证报告.pdf', docType: '基因检测报告原件', docDate: '2026-03-12', state: '已核对' },
        { name: '2026-03-12_水合氯醛镇静下_ISCEV_ffERG与手持OCT原件.pdf', docType: '电生理与OCT原件', docDate: '2026-03-12', state: '已核对' },
        { name: '2026-11-20_散瞳验光与手持角膜地形图Kmax复查单.pdf', docType: '视光检查原件', docDate: '2026-11-20', state: '已核对' }
      ],
      hospitals: [
        { name: '示范儿童医学中心（演示医院）', dept: '小儿眼底病与遗传眼病联合门诊', contact: '每月第二个周四下午多学科门诊' },
        { name: '市视障儿童早期支持与低视力康复中心（演示）', dept: '0–6岁触觉盲文启蒙与定向行走指导室', contact: '每周六上午亲子触觉课' }
      ],
      savedTrials: [
        { nctId: 'NCT03913143', recordId: 'CTGOV:NCT03913143', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT03872479', recordId: 'CTGOV:NCT03872479', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT05768912', recordId: 'CTGOV:NCT05768912', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    LUX_PALETTE: LUX_PALETTE,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
