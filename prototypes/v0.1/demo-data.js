/* 演示数据 · Leber 先天性黑矇（LCA）工作台 v0.1
 *
 * ⚠ 全部为虚构演示数据：不含任何真实患者信息，不来自病历、登记库或任何真实机构。
 *   机构名一律写成「演示」后缀或泛称；日期与数值为构造值，用于演示交互与读模型。
 *
 * 数据契约（docs/14-HTML-AND-DATA-CONTRACT.md）：
 *  · 领域事实分层：档案（profiles）→ 分档（bandHistory）→ 记录（records/observations/events）→ 读模型（页面现算）
 *  · 观测值只存「谁在什么时候用什么方法测了什么」，delta / 极差 / 计数一律读取时算，不落库；
 *  · 分档是状态（可修订），记录带 bandId：跨分档的记录不合并成一条曲线，旧记录不重算。
 */
window.LCA_DEMO = {
  brand: '小曦宝 LcaPal',
  demoToday: '2026-11-25',
  note: '演示数据为虚构；机构名、日期与数值均为构造值，不含真实患者信息。',

  /* 分档定义：LCA 与 EOSRD 是同一谱系的两端，按起病年龄与检查证据分档，可随门诊病历修订 */
  bands: [
    { id: 'lca', name: 'LCA 分档', desc: '出生后第一年内出现严重视功能损害（本台按病历原文与起病年龄登记）' },
    { id: 'eosrd', name: 'EOSRD 分档', desc: '1–5 岁之间出现同类损害（早发严重视网膜营养不良）' }
  ],

  /* 记录来源类型（用于「来源」列，不参与判断） */
  sourceKinds: {
    report: '检查报告原件（演示）',
    clinic: '门诊病历（演示）',
    parent: '家长观察记录（演示）',
    self: '本人自述（演示）',
    school: '学校反馈（演示）',
    lab: '基因检测报告（演示）'
  },

  /* 行为观察的观察项目录：只记「看到了什么、在什么场景」，不记因果、不记处置 */
  behaviorKinds: [
    { id: 'photo', name: '畏光', unit: '次/周', hint: '在窗边、户外、强光下出现回避或闭眼的次数（家长估）' },
    { id: 'press', name: '眼球按压 / 按揉', unit: '次/日', hint: '非困倦状态下用手指或拳按压、按揉眼球的次数' },
    { id: 'bump', name: '碰撞 / 绊倒', unit: '次/周', hint: '在熟悉与陌生环境里撞到人或物、绊倒的次数' },
    { id: 'light', name: '光感变化自述', unit: '档', hint: '「能看见窗、能分辨白天黑夜、完全无光感」三档，由本人或家长选' },
    { id: 'night', name: '夜间 / 陌生环境行走', unit: '档', hint: '「可独立、需牵引、完全不尝试」三档' }
  ],

  /* 助视与助学辅具的类型目录（只分类，不评价优劣） */
  aidTypes: [
    { id: 'optical', name: '光学助视器', examples: '远用望远镜式 / 近用放大镜 / 棱镜' },
    { id: 'electronic', name: '电子助视器', examples: '便携式 / 桌面式' },
    { id: 'lighting', name: '照明与对比度', examples: '可调光台灯 / 高对比度标识' },
    { id: 'print', name: '大字与盲文', examples: '大字教材 / 盲文读物 / 触摸图' },
    { id: 'digital', name: '电子教材与读屏', examples: '电子课本 / 读屏软件 / 语音输出' },
    { id: 'om', name: '定向行走与独立生活', examples: '盲杖 / 定向行走训练 / 生活技能' }
  ],

  aidScenes: [
    { id: 'class', name: '课堂' },
    { id: 'home', name: '家里' },
    { id: 'outdoor', name: '户外 / 出行' },
    { id: 'exam', name: '考试与作业' },
    { id: 'clinic', name: '门诊与检查' }
  ],

  /* 辅具效果自述的档位：记录用词，不是分级判断 */
  effectLevels: [
    { id: 'good', name: '好用（自述）' },
    { id: 'ok', name: '一般（自述）' },
    { id: 'bad', name: '不好用（自述）' },
    { id: 'unknown', name: '还说不清（自述）' }
  ],

  /* 指标目录：分组顺序与一图秀同一来源；单位/方法/机构变化即拆可比组 */
  catalog: {
    categories: [
      { id: 'va', name: '视功能（检查所得）', note: '只抄报告里的数值与工具名；工具或单位变化即拆可比组，不合成「视力评分」' },
      { id: 'beh', name: '行为观察（自述所得）', note: '表达面：只记观察到的行为与场景；与检查面并置，不写因果、不写处置' },
      { id: 'rehab', name: '康复与助学辅具（在册）', note: '在册件数是「正在用」的计数，不代表效果；效果另由自述记录' }
    ],
    metrics: [
      { code: 'vaR', name: '视力 · 右眼', unit: 'logMAR', dec: 2, cat: 'va', kind: 'va', note: 'logMAR 数值越大视力越差；不同工具（Teller / LEA / HOTV / ETDRS）拆可比组' },
      { code: 'vaL', name: '视力 · 左眼', unit: 'logMAR', dec: 2, cat: 'va', kind: 'va', note: '同上' },
      { code: 'seR', name: '等效球镜 · 右眼', unit: 'D', dec: 2, cat: 'va', kind: 'refraction', note: '高度远视在本病中常见；只抄验光单' },
      { code: 'pressDay', name: '眼球按压', unit: '次/日', dec: 1, cat: 'beh', kind: 'behavior', note: '家长或本人估数，不是检查值' },
      { code: 'photoWeek', name: '畏光场景', unit: '次/周', dec: 0, cat: 'beh', kind: 'behavior', note: '家长或本人估数' },
      { code: 'bumpWeek', name: '碰撞 / 绊倒', unit: '次/周', dec: 0, cat: 'beh', kind: 'behavior', note: '家长或本人估数' },
      { code: 'aidInUse', name: '在册在用辅具', unit: '件', dec: 0, cat: 'rehab', kind: 'aid', note: '按配发/停用记录现算的在册件数' }
    ]
  },

  profiles: [
    /* ======================= 档案 A：婴幼儿刚确诊 ======================= */
    {
      id: 'A',
      label: '档案 A',
      labelLong: '档案 A · 婴幼儿刚确诊（2 岁 4 个月）',
      ageText: '2 岁 4 个月',
      sexText: '女',
      dxDate: '2026-08-12',
      dxBasis: '全视野 ERG（镇静下）报告 + 基因检测报告（两份原件照抄，本台不下诊断）',
      genotype: {
        gene: 'CEP290',
        lcaNo: 'LCA10',
        text: '报告原文节选（演示）：CEP290 检出两处致病变异，分别来自父亲与母亲；家系验证已完成。',
        reportDate: '2026-08-12'
      },
      bandHistory: [
        {
          from: '2026-08-12',
          bandId: 'lca',
          basisText: '门诊病历原文（演示）：生后 3 个月起注视差、眼球水平震颤；镇静下 ERG 双眼记录不到。',
          sourceLabel: '门诊病历（演示）'
        }
      ],
      bandGapsText: '本档案目前只有一段分档，没有历史分档可比；将来门诊修订分档后，旧记录会保留在当时的分档下。',
      nextVisit: { date: '2026-12-18', dept: '小儿眼科 · 遗传眼病门诊（演示）', items: '复查屈光与眼底，带基因报告与 ERG 报告' },

      /* 检查所得：视力只记录「用什么工具、结果是什么原文」 */
      vaRecords: [
        { id: 'A-va-1', date: '2026-08-12', bandId: 'lca', eye: '双眼', method: '镇静下间接评估（未做定量视力）', valueLogMAR: null, text: '未配合定量', org: '演示医院 小儿眼科' , sourceLabel: '检查报告原件（演示）' },
        { id: 'A-va-2', date: '2026-09-24', bandId: 'lca', eye: '双眼', method: 'Teller 优先注视卡（双眼分别试）', valueLogMAR: null, text: '能追光、能追人脸，未给卡值（报告未写）', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'A-va-3', date: '2026-10-30', bandId: 'lca', eye: '右眼 / 左眼', method: 'LEA 图形视力（尝试）', valueLogMAR: null, text: '未配合，改日再试', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' }
      ],
      ergRecords: [
        { id: 'A-erg-1', date: '2026-08-12', bandId: 'lca', protocol: 'ISCEV 2015 全视野 ERG（镇静下）', reportText: '报告原文（演示）：双眼暗适应 0.01、暗适应 3.0、明适应 3.0 刺激下 a 波、b 波均记录不到。', org: '演示医院 视觉电生理室', sourceLabel: '检查报告原件（演示）' }
      ],
      octRecords: [
        { id: 'A-oct-1', date: '2026-08-12', bandId: 'lca', protocol: '手持 OCT（不配合时的替代）', reportText: '报告原文（演示）：中心凹形态未见囊样改变；分层判读以报告医师意见为准。', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' }
      ],
      refractions: [
        { id: 'A-rx-1', date: '2026-08-12', bandId: 'lca', od: '+5.50 / -1.00 × 180', os: '+6.00 / -1.25 × 175', seOd: 5.00, seOs: 5.38, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' }
      ],

      /* 行为观察：家长代记 */
      behaviors: [
        { id: 'A-b-1', date: '2026-09-24', bandId: 'lca', kind: 'photo', value: 4, unit: '次/周', scene: '家里 · 窗边', who: 'parent', note: '拉开窗帘时会转头、闭眼；户外推车里会用手挡脸', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-2', date: '2026-09-24', bandId: 'lca', kind: 'press', value: 3.0, unit: '次/日', scene: '家里 · 睡前', who: 'parent', note: '非困倦状态下也会按，按的时候手指压在眼球上方', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-3', date: '2026-10-30', bandId: 'lca', kind: 'photo', value: 5, unit: '次/周', scene: '户外 · 晴天', who: 'parent', note: '晴天出门明显更抗拒', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-4', date: '2026-10-30', bandId: 'lca', kind: 'press', value: 2.5, unit: '次/日', scene: '家里', who: 'parent', note: '比上个月少一点；具体原因说不清', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-5', date: '2026-10-30', bandId: 'lca', kind: 'bump', value: 2, unit: '次/周', scene: '家里 · 客厅', who: 'parent', note: '茶几角撞到两次', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-6', date: '2026-11-20', bandId: 'lca', kind: 'press', value: 2.0, unit: '次/日', scene: '家里', who: 'parent', note: '记录方式与上月一致（家长自述）', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-7', date: '2026-11-20', bandId: 'lca', kind: 'photo', value: 4, unit: '次/周', scene: '家里 · 窗边', who: 'parent', note: '同上', sourceLabel: '家长观察记录（演示）' },
        { id: 'A-b-8', date: '2026-11-20', bandId: 'lca', kind: 'bump', value: 1, unit: '次/周', scene: '户外 · 小区', who: 'parent', note: '同上', sourceLabel: '家长观察记录（演示）' }
      ],

      /* 康复与助学辅具清单 */
      aids: [
        { id: 'A-aid-1', name: '大字绘本（家里用）', type: 'print', scene: 'home', since: '2026-10-05', sourceText: '自费（演示）', status: 'in-use', effect: 'good', effectText: '自述：翻页时能看清图，字还是小', reviewAt: '2027-03', sourceLabel: '家长记录（演示）' },
        { id: 'A-aid-2', name: '桌面可调光灯', type: 'lighting', scene: 'home', since: '2026-10-05', sourceText: '自费（演示）', status: 'in-use', effect: 'ok', effectText: '自述：晚上看绘本时有用，白天用不上', reviewAt: '2027-03', sourceLabel: '家长记录（演示）' },
        { id: 'A-aid-3', name: '便携电子助视器（试用）', type: 'electronic', scene: 'clinic', since: '', sourceText: '助视器评估门诊（演示）', status: 'evaluated', effect: 'unknown', effectText: '自述：试用 10 分钟，孩子不太接受，尚未配', reviewAt: '2026-12', sourceLabel: '门诊评估记录（演示）' }
      ],

      visits: [
        { id: 'A-v-1', date: '2026-08-12', dept: '小儿眼科 · 遗传眼病门诊（演示）', why: '初诊：震颤与注视差，安排镇静 ERG 与基因检测', tookAwayText: '门诊原话（演示）：「先把基因报告和 ERG 做全，下次带报告来。」', sourceLabel: '门诊病历（演示）' },
        { id: 'A-v-2', date: '2026-09-24', dept: '小儿眼科（演示）', why: '看报告、验光配镜', tookAwayText: '门诊原话（演示）：「远视度数先矫正，三个月复查。」', sourceLabel: '门诊病历（演示）' },
        { id: 'A-v-3', date: '2026-10-30', dept: '助视器评估门诊（演示）', why: '低视力辅具评估', tookAwayText: '门诊原话（演示）：「孩子还小，先试，不急着配。」', sourceLabel: '门诊病历（演示）' }
      ],

      /* 家族与遗传咨询准备：只记关系、检测状态与门诊原话，不写「该不该查」 */
      relatives: [
        { relation: '父亲', ageText: '34 岁', tested: 'yes', resultText: '携带者（报告原文）', fromText: '基因检测报告（演示）', note: '无症状' },
        { relation: '母亲', ageText: '32 岁', tested: 'yes', resultText: '携带者（报告原文）', fromText: '基因检测报告（演示）', note: '无症状' },
        { relation: '弟弟', ageText: '8 个月', tested: 'no', resultText: '未检测', fromText: '—', note: '门诊原话（演示）：「等他会坐、能配合了再安排。」' }
      ],
      counselingQuotes: [
        { date: '2026-09-24', who: '遗传咨询门诊（演示）', quote: '门诊原话：「你们两位都是携带者，再生育时每次怀孕的风险是四分之一，具体到你们家要结合报告再谈。」' },
        { date: '2026-09-24', who: '遗传咨询门诊（演示）', quote: '门诊原话：「产前诊断和胚胎检测的流程与时间窗，需要到遗传科单独约一次咨询。」' }
      ],

      /* 就诊准备清单（勾选状态存在页面内存） */
      prepItems: [
        { id: 'A-p-1', text: '基因检测报告（原件 + 复印件）', owner: '家长' },
        { id: 'A-p-2', text: '镇静下 ERG 报告', owner: '家长' },
        { id: 'A-p-3', text: '验光单与配镜处方', owner: '家长' },
        { id: 'A-p-4', text: '在册辅具清单（含试用记录）', owner: '本台' },
        { id: 'A-p-5', text: '想问的问题清单', owner: '本台' }
      ],
      questionHints: [
        '这次复查的 ERG，报告上跟上次比写了什么？',
        '孩子按眼睛这个动作，门诊记录里是怎么写的？',
        '远视度数这次变了多少，镜片要不要换？',
        '助视器下次评估安排在什么时候？'
      ]
    },

    /* ======================= 档案 B：学龄长期随访 ======================= */
    {
      id: 'B',
      label: '档案 B',
      labelLong: '档案 B · 学龄长期随访（11 岁 2 个月）',
      ageText: '11 岁 2 个月',
      sexText: '男',
      dxDate: '2018-05-10',
      dxBasis: '门诊病历 + 全视野 ERG 报告 + 基因检测报告（三份原件照抄，本台不下诊断）',
      genotype: {
        gene: 'RPE65',
        lcaNo: 'LCA2',
        text: '报告原文节选（演示）：RPE65 检出两处致病变异，分别来自父亲与母亲；2018-07 完成家系验证。',
        reportDate: '2018-07-02'
      },
      bandHistory: [
        {
          from: '2018-05-10',
          bandId: 'lca',
          basisText: '门诊病历原文（演示）：1 岁前起病，注视差伴眼球震颤；镇静下 ERG 记录不到。',
          sourceLabel: '门诊病历（演示）'
        },
        {
          from: '2022-05-16',
          bandId: 'eosrd',
          basisText: '门诊病历原文（演示）：结合 3 岁 2 个月起病、复查 ERG 有残余反应与较好残余视力，分档修订为 EOSRD。',
          sourceLabel: '门诊病历（演示）'
        }
      ],
      bandGapsText: '本档案有两段分档：LCA 分档（2018-05 起，已修订）与 EOSRD 分档（2022-05 起，当前）。切换分档只显示该段记录，两段不合并成一条曲线。',
      nextVisit: { date: '2026-12-05', dept: '眼科 · 遗传眼病门诊（演示）', items: '复查视力与 OCT，带学校合理便利回执' },

      vaRecords: [
        { id: 'B-va-1', date: '2018-05-10', bandId: 'lca', eye: '右眼', method: 'Teller 优先注视卡', valueLogMAR: 1.30, text: '换算自卡值（报告附换算表）', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-2', date: '2019-05-14', bandId: 'lca', eye: '右眼', method: 'LEA 图形视力', valueLogMAR: 1.10, text: '—', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-3', date: '2022-05-16', bandId: 'eosrd', eye: '右眼', method: 'HOTV 远视力', valueLogMAR: 1.00, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-4', date: '2024-03-11', bandId: 'eosrd', eye: '右眼', method: 'ETDRS 远视力', valueLogMAR: 0.90, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-5', date: '2026-05-14', bandId: 'eosrd', eye: '右眼', method: 'ETDRS 远视力', valueLogMAR: 0.90, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-6', date: '2018-05-10', bandId: 'lca', eye: '左眼', method: 'Teller 优先注视卡', valueLogMAR: 1.40, text: '换算自卡值（报告附换算表）', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-7', date: '2019-05-14', bandId: 'lca', eye: '左眼', method: 'LEA 图形视力', valueLogMAR: 1.20, text: '—', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-8', date: '2022-05-16', bandId: 'eosrd', eye: '左眼', method: 'HOTV 远视力', valueLogMAR: 1.10, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-9', date: '2024-03-11', bandId: 'eosrd', eye: '左眼', method: 'ETDRS 远视力', valueLogMAR: 1.00, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-va-10', date: '2026-05-14', bandId: 'eosrd', eye: '左眼', method: 'ETDRS 远视力', valueLogMAR: 0.95, text: '—', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' }
      ],
      ergRecords: [
        { id: 'B-erg-1', date: '2018-05-10', bandId: 'lca', protocol: 'ISCEV 2015 全视野 ERG（镇静下）', reportText: '报告原文（演示）：双眼暗适应与明适应刺激下 a 波、b 波均记录不到。', org: '演示医院 视觉电生理室', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-erg-2', date: '2022-05-16', bandId: 'eosrd', protocol: 'ISCEV 2015 全视野 ERG（清醒配合）', reportText: '报告原文（演示）：双眼明适应 3.0 刺激下 b 波低平、可辨波形；暗适应反应仍记录不到。', org: '演示医院 视觉电生理室', sourceLabel: '检查报告原件（演示）' }
      ],
      octRecords: [
        { id: 'B-oct-1', date: '2022-05-16', bandId: 'eosrd', protocol: '频域 OCT（黄斑容积扫描）', reportText: '报告原文（演示）：中心凹形态存在；外层视网膜分层判读以报告医师意见为准。', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-oct-2', date: '2026-05-14', bandId: 'eosrd', protocol: '频域 OCT（黄斑容积扫描）', reportText: '报告原文（演示）：与 2024-03 片比较的结论写在报告结论栏，本台只抄原文，不解读。', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' }
      ],
      refractions: [
        { id: 'B-rx-1', date: '2018-05-10', bandId: 'lca', od: '+4.50 / -0.75 × 175', os: '+4.75 / -1.00 × 5', seOd: 4.50, seOs: 4.75, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-rx-2', date: '2021-06-08', bandId: 'lca', od: '+5.25 / -1.00 × 180', os: '+5.50 / -1.25 × 175', seOd: 5.25, seOs: 5.38, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-rx-3', date: '2024-03-11', bandId: 'eosrd', od: '+5.50 / -1.25 × 180', os: '+5.75 / -1.25 × 170', seOd: 5.50, seOs: 5.63, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
        { id: 'B-rx-4', date: '2026-05-14', bandId: 'eosrd', od: '+5.75 / -1.25 × 175', os: '+6.00 / -1.50 × 170', seOd: 5.75, seOs: 6.00, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' }
      ],

      behaviors: [
        { id: 'B-b-1', date: '2022-05-16', bandId: 'eosrd', kind: 'photo', value: 5, unit: '次/周', scene: '学校 · 户外课', who: 'self', note: '晴天操场会躲到阴影里；戴帽檐能缓解（本人自述）', sourceLabel: '本人自述（演示）' },
        { id: 'B-b-2', date: '2022-05-16', bandId: 'eosrd', kind: 'press', value: 2.0, unit: '次/日', scene: '家里 · 写作业', who: 'parent', note: '写作业时会按，比小时候少', sourceLabel: '家长观察记录（演示）' },
        { id: 'B-b-3', date: '2022-05-16', bandId: 'eosrd', kind: 'bump', value: 3, unit: '次/周', scene: '学校 · 走廊', who: 'school', note: '课间在走廊撞到同学', sourceLabel: '学校反馈（演示）' },
        { id: 'B-b-4', date: '2024-03-11', bandId: 'eosrd', kind: 'photo', value: 3, unit: '次/周', scene: '学校 · 户外课', who: 'self', note: '换到靠窗座位后自己会拉窗帘', sourceLabel: '本人自述（演示）' },
        { id: 'B-b-5', date: '2024-03-11', bandId: 'eosrd', kind: 'press', value: 1.0, unit: '次/日', scene: '家里', who: 'parent', note: '集中在考试周', sourceLabel: '家长观察记录（演示）' },
        { id: 'B-b-6', date: '2024-03-11', bandId: 'eosrd', kind: 'bump', value: 1, unit: '次/周', scene: '学校 · 走廊', who: 'school', note: '用了盲杖之后减少', sourceLabel: '学校反馈（演示）' },
        { id: 'B-b-7', date: '2026-05-14', bandId: 'eosrd', kind: 'photo', value: 3, unit: '次/周', scene: '户外 · 出行', who: 'self', note: '同上', sourceLabel: '本人自述（演示）' },
        { id: 'B-b-8', date: '2026-05-14', bandId: 'eosrd', kind: 'press', value: 0.5, unit: '次/日', scene: '家里', who: 'parent', note: '同上', sourceLabel: '家长观察记录（演示）' },
        { id: 'B-b-9', date: '2026-05-14', bandId: 'eosrd', kind: 'bump', value: 1, unit: '次/周', scene: '学校', who: 'school', note: '同上', sourceLabel: '学校反馈（演示）' },
        { id: 'B-b-10', date: '2026-05-14', bandId: 'eosrd', kind: 'light', value: 1, unit: '档', scene: '户外 · 傍晚', who: 'self', note: '档位：1=能看见窗、能分辨白天黑夜；本人选 1', sourceLabel: '本人自述（演示）' }
      ],

      aids: [
        { id: 'B-aid-1', name: '远用单筒望远镜式助视器', type: 'optical', scene: 'class', since: '2023-09-05', sourceText: '残联辅具补贴（演示）', status: 'in-use', effect: 'good', effectText: '自述：看黑板板书能用，走动时不用', reviewAt: '2027-01', sourceLabel: '辅具配发记录（演示）' },
        { id: 'B-aid-2', name: '便携式电子助视器', type: 'electronic', scene: 'exam', since: '2023-09-05', sourceText: '残联辅具补贴（演示）', status: 'in-use', effect: 'good', effectText: '自述：考试放大试卷用，翻页慢一点', reviewAt: '2027-01', sourceLabel: '辅具配发记录（演示）' },
        { id: 'B-aid-3', name: '桌面可调光台灯', type: 'lighting', scene: 'home', since: '2022-09-01', sourceText: '自费（演示）', status: 'in-use', effect: 'ok', effectText: '自述：写字时用，偶尔觉得刺眼', reviewAt: '2027-01', sourceLabel: '家长记录（演示）' },
        { id: 'B-aid-4', name: '电子教材与读屏（学校配发）', type: 'digital', scene: 'class', since: '2024-03-11', sourceText: '学校（演示）', status: 'in-use', effect: 'ok', effectText: '自述：听读比看快，但数学公式读屏会跳', reviewAt: '2026-12', sourceLabel: '学校反馈（演示）' },
        { id: 'B-aid-5', name: '盲杖（短杖，校内用）', type: 'om', scene: 'class', since: '2024-03-11', sourceText: '康复机构（演示）', status: 'stopped', effect: 'bad', effectText: '自述：校内用不方便，同学会围观；改成走廊扶手定位', reviewAt: '2025-06', sourceLabel: '本人自述（演示）' }
      ],

      visits: [
        { id: 'B-v-1', date: '2018-05-10', dept: '小儿眼科（演示）', why: '注视差 + 眼球震颤，安排镇静 ERG 与基因检测', tookAwayText: '门诊原话（演示）：「先做电生理和基因，别急着下结论。」', sourceLabel: '门诊病历（演示）' },
        { id: 'B-v-2', date: '2022-05-16', dept: '眼科 · 遗传眼病门诊（演示）', why: '复查 ERG 与 OCT，讨论分档', tookAwayText: '门诊原话（演示）：「复查有残余反应，诊断按早发视网膜营养不良这一档记。」', sourceLabel: '门诊病历（演示）' },
        { id: 'B-v-3', date: '2023-09-05', dept: '低视力康复门诊（演示）', why: '助视器评估与配发', tookAwayText: '门诊原话（演示）：「先配远用的，考试用的那台下次再试。」', sourceLabel: '门诊病历（演示）' },
        { id: 'B-v-4', date: '2024-03-11', dept: '学校 + 康复机构联席（演示）', why: '合理便利申请与定向行走训练', tookAwayText: '会议记录（演示）：「教材改电子版，座位调到第一排靠窗一侧。」', sourceLabel: '学校反馈（演示）' },
        { id: 'B-v-5', date: '2025-06-20', dept: '眼科（演示）', why: '年度复查', tookAwayText: '门诊原话（演示）：「视力表和 OCT 都稳定，半年后再来。」', sourceLabel: '门诊病历（演示）' },
        { id: 'B-v-6', date: '2026-05-14', dept: '眼科 · 遗传眼病门诊（演示）', why: '年度复查 + 辅具复核', tookAwayText: '门诊原话（演示）：「电子助视器继续用，明年换一台。」', sourceLabel: '门诊病历（演示）' }
      ],

      relatives: [
        { relation: '父亲', ageText: '41 岁', tested: 'yes', resultText: '携带者（报告原文）', fromText: '基因检测报告（演示）', note: '无症状' },
        { relation: '母亲', ageText: '39 岁', tested: 'yes', resultText: '携带者（报告原文）', fromText: '基因检测报告（演示）', note: '无症状' },
        { relation: '妹妹', ageText: '6 岁', tested: 'yes', resultText: '未检出致病变异（报告原文）', fromText: '基因检测报告（演示）', note: '门诊原话（演示）：「查过就放心了，后续按常规体检走。」' }
      ],
      counselingQuotes: [
        { date: '2018-07-02', who: '遗传咨询门诊（演示）', quote: '门诊原话：「两份报告对上了，你们两位各带一个；再生育的风险是四分之一。」' },
        { date: '2022-05-16', who: '遗传咨询门诊（演示）', quote: '门诊原话：「孩子这一档和 RPE65 相关，将来如果有针对这个基因的方案，会先看基因报告和残余细胞。」' }
      ],

      prepItems: [
        { id: 'B-p-1', text: '基因检测报告（原件 + 复印件）', owner: '家长' },
        { id: 'B-p-2', text: '最近一次 ERG 与 OCT 报告', owner: '家长' },
        { id: 'B-p-3', text: '在册辅具清单（含停用记录）', owner: '本台' },
        { id: 'B-p-4', text: '学校合理便利回执', owner: '家长' },
        { id: 'B-p-5', text: '想问的问题清单', owner: '本台' }
      ],
      questionHints: [
        '这次的 OCT 报告结论栏，跟去年比写了什么？',
        '电子助视器明年换新，流程要提前多久申请？',
        '学校电子教材的公式读屏问题，门诊能不能开个说明？',
        '视力表这次是哪个工具测的，跟去年可比吗？'
      ]
    }
  ],

  /* 观测值事实表：{code,date,bandId,value,method,org,sourceLabel}
     delta / 计数 / 极差一律读取时算，不落库 */
  observations: {
    A: [
      { code: 'seR', date: '2026-08-12', bandId: 'lca', value: 5.00, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2026-09-24', bandId: 'lca', value: 3.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2026-09-24', bandId: 'lca', value: 4, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'pressDay', date: '2026-10-30', bandId: 'lca', value: 2.5, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2026-10-30', bandId: 'lca', value: 5, method: '家长估数', org: '户外', sourceLabel: '家长观察记录（演示）' },
      { code: 'bumpWeek', date: '2026-10-30', bandId: 'lca', value: 2, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'pressDay', date: '2026-11-20', bandId: 'lca', value: 2.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2026-11-20', bandId: 'lca', value: 4, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'bumpWeek', date: '2026-11-20', bandId: 'lca', value: 1, method: '家长估数', org: '户外', sourceLabel: '家长观察记录（演示）' },
      { code: 'aidInUse', date: '2026-11-20', bandId: 'lca', value: 2, method: '在册在用计数', org: '本台', sourceLabel: '辅具清单（演示）' }
    ],
    B: [
      { code: 'seR', date: '2018-05-10', bandId: 'lca', value: 4.50, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaR', date: '2018-05-10', bandId: 'lca', value: 1.30, method: 'Teller 优先注视卡', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaL', date: '2018-05-10', bandId: 'lca', value: 1.40, method: 'Teller 优先注视卡', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2018-05-10', bandId: 'lca', value: 6.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'vaR', date: '2019-05-14', bandId: 'lca', value: 1.10, method: 'LEA 图形视力', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaL', date: '2019-05-14', bandId: 'lca', value: 1.20, method: 'LEA 图形视力', org: '演示医院 小儿眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2019-05-14', bandId: 'lca', value: 4.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'bumpWeek', date: '2019-05-14', bandId: 'lca', value: 4, method: '家长估数', org: '学校', sourceLabel: '学校反馈（演示）' },
      { code: 'seR', date: '2021-06-08', bandId: 'lca', value: 5.25, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaR', date: '2022-05-16', bandId: 'eosrd', value: 1.00, method: 'HOTV 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaL', date: '2022-05-16', bandId: 'eosrd', value: 1.10, method: 'HOTV 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2022-05-16', bandId: 'eosrd', value: 2.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2022-05-16', bandId: 'eosrd', value: 5, method: '本人自述', org: '学校', sourceLabel: '本人自述（演示）' },
      { code: 'bumpWeek', date: '2022-05-16', bandId: 'eosrd', value: 3, method: '学校记录', org: '学校', sourceLabel: '学校反馈（演示）' },
      { code: 'aidInUse', date: '2022-05-16', bandId: 'eosrd', value: 1, method: '在册在用计数', org: '本台', sourceLabel: '辅具清单（演示）' },
      { code: 'aidInUse', date: '2023-09-05', bandId: 'eosrd', value: 3, method: '在册在用计数', org: '本台', sourceLabel: '辅具清单（演示）' },
      { code: 'vaR', date: '2024-03-11', bandId: 'eosrd', value: 0.90, method: 'ETDRS 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaL', date: '2024-03-11', bandId: 'eosrd', value: 1.00, method: 'ETDRS 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2024-03-11', bandId: 'eosrd', value: 1.0, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2024-03-11', bandId: 'eosrd', value: 3, method: '本人自述', org: '学校', sourceLabel: '本人自述（演示）' },
      { code: 'bumpWeek', date: '2024-03-11', bandId: 'eosrd', value: 1, method: '学校记录', org: '学校', sourceLabel: '学校反馈（演示）' },
      { code: 'aidInUse', date: '2024-03-11', bandId: 'eosrd', value: 4, method: '在册在用计数', org: '本台', sourceLabel: '辅具清单（演示）' },
      { code: 'seR', date: '2024-03-11', bandId: 'eosrd', value: 5.50, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaR', date: '2026-05-14', bandId: 'eosrd', value: 0.90, method: 'ETDRS 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'vaL', date: '2026-05-14', bandId: 'eosrd', value: 0.95, method: 'ETDRS 远视力', org: '演示医院 眼科', sourceLabel: '检查报告原件（演示）' },
      { code: 'pressDay', date: '2026-05-14', bandId: 'eosrd', value: 0.5, method: '家长估数', org: '家里', sourceLabel: '家长观察记录（演示）' },
      { code: 'photoWeek', date: '2026-05-14', bandId: 'eosrd', value: 3, method: '本人自述', org: '户外', sourceLabel: '本人自述（演示）' },
      { code: 'bumpWeek', date: '2026-05-14', bandId: 'eosrd', value: 1, method: '学校记录', org: '学校', sourceLabel: '学校反馈（演示）' },
      { code: 'aidInUse', date: '2026-05-14', bandId: 'eosrd', value: 4, method: '在册在用计数', org: '本台', sourceLabel: '辅具清单（演示）' },
      { code: 'seR', date: '2026-05-14', bandId: 'eosrd', value: 5.75, method: '睫状肌麻痹验光', org: '演示医院 视光中心', sourceLabel: '检查报告原件（演示）' }
    ]
  },

  /* 事件泳道：检查、门诊、基因报告、辅具、学校动作。kind 决定颜色与图例 */
  events: {
    A: [
      { date: '2026-08-12', kind: 'gene', label: '基因检测报告（CEP290）' },
      { date: '2026-08-12', kind: 'exam', label: '镇静下全视野 ERG' },
      { date: '2026-09-24', kind: 'visit', label: '看报告 + 验光配镜' },
      { date: '2026-10-30', kind: 'aid', label: '助视器评估（未配）' }
    ],
    B: [
      { date: '2018-05-10', kind: 'visit', label: '首次门诊 + 镇静 ERG' },
      { date: '2018-07-02', kind: 'gene', label: '基因检测报告（RPE65）+ 家系验证' },
      { date: '2022-05-16', kind: 'exam', label: '复查 ERG / OCT，分档修订' },
      { date: '2023-09-05', kind: 'aid', label: '助视器配发（远用 + 便携）' },
      { date: '2024-03-11', kind: 'school', label: '合理便利 + 定向行走训练' },
      { date: '2025-06-20', kind: 'visit', label: '年度复查' },
      { date: '2026-05-14', kind: 'exam', label: '年度复查 + 辅具复核' }
    ]
  },

  eventKinds: [
    { id: 'gene', name: '基因报告', color: '#8A6A3A' },
    { id: 'exam', name: '检查', color: '#3A5A78' },
    { id: 'visit', name: '门诊', color: '#5C7A5A' },
    { id: 'aid', name: '辅具', color: '#A4443C' },
    { id: 'school', name: '学校', color: '#7A5A7A' }
  ]
};
