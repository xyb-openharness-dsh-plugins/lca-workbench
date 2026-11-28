/* 疾病概要数据 · Leber 先天性黑矇（LCA）
 * 契约：36 号 §4.2（window.DISEASE_PRIMER，四段固定、顺序不变）
 *
 * 三层信息边界：本文件整体属第 ② 层（解释）——只整理公开信息，不生成针对个人的判断。
 *  · 不写「预后」「建议治疗」「治愈率」，不做方案优劣比较；
 *  · 非肿瘤病种：治疗全景只写**手段类别**，不写具体药名、剂量、疗程、手术指征；
 *  · 「发展趋势」只写已发生的事实（指南版本、监管批件、登记数量与阶段、章节更新），带日期或版本号；
 *  · 没拿到原件的行写「未取得原件，据二次来源」并给可点的 https 二次来源；页码不明写「页码待核」。
 *
 * 来源账本（S 编号）见 research/SOURCES-LEDGER.md；四段正文草稿见 research/PRIMER-DRAFT.md。
 */
window.DISEASE_PRIMER = {
  brand: '小明眸宝 LcaPal',
  name: 'Leber 先天性黑矇',
  en: 'Leber Congenital Amaurosis（LCA）· 遗传性视网膜营养不良谱系中最严重的一端（谱系另一端为早发严重视网膜营养不良 EOSRD）',
  updated: '2026-11-25',

  sections: [
    /* ---------------- ① 定义 ---------------- */
    {
      id: 'definition',
      title: '定义',
      intro: 'Leber 先天性黑矇（LCA）是一组遗传性视网膜营养不良，位于「早发严重视网膜营养不良」谱系中最严重的一端：致盲性视功能损害出现在出生后第一年内；第一年之后、5 岁之前出现同类损害时登记为早发严重视网膜营养不良（EOSRD）。两者的边界带有定义成分，临床上常按起病年龄与检查证据并列记录，而不是二选一。',
      points: [
        '常见体征（可并列出现，不要求齐备）：出生后数月内注视与追视差、眼球震颤、瞳孔对光反应迟钝或近消失；眼底在早期可以看起来接近正常，而全视野视网膜电图（ERG）已严重降低或记录不到。',
        '常同时记录到的其他眼部情况：高度远视、畏光、指压或按揉眼球（oculo-digital 习惯）、斜视、角膜圆锥与白内障等；这些是并列观察项，不是本病的「分期」。',
        '遗传方式以常染色体隐性为主；少数基因（如 CRX、IMPDH1、OTX2）可为常染色体显性。已报道的致病基因超过 20 个，常见的有 CEP290、GUCY2D、CRB1、RPE65、AIPL1、RDH12；仍有一部分病例在做完现有检测后找不到致病变异。',
        '部分基因同时可导致综合征型（例如 CEP290、IQCB1 与 Joubert 综合征、Senior-Løken 综合征相关；另有 Bardet-Biedl 综合征等）。是否属于综合征型由门诊评估与基因报告共同确定，本台不据此推断。',
        '命名体系：文献与指南按基因型并列登记为 LCA1（GUCY2D）、LCA2（RPE65）、LCA10（CEP290）等编号；同一编号对应一个基因，不同编号的患者在检查结果与随访节奏上并不相同。',
        '本台按「基因型 + 起病年龄 + 检查证据」在档案内分档（LCA 分档 / EOSRD 分档），分档可随门诊病历修订；修订后旧记录仍指向当时的分档，跨分档的记录不合并成一条曲线。'
      ],
      sources: [
        { org: 'Orphanet', doc: 'Leber congenital amaurosis（ORPHA:65）', version: '页面数据版本以访问日为准（2026-11 访问）', original: true, kind: 'fulltext', url: 'https://www.orpha.net/en/disease/detail/65', note: '定义句与基因列表取自该页；页码不适用' },
        { org: 'NCBI GeneReviews', doc: 'Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview', version: '初版 2018-10-04 · 更新 2025-12-04', original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531510', note: 'LCA 与 EOSRD 的边界口径、基因清单来源' },
        { org: 'NCBI MedlinePlus Genetics', doc: 'Leber congenital amaurosis', version: '页面访问 2026-11', original: true, kind: 'fulltext', url: 'https://medlineplus.gov/genetics/condition/leber-congenital-amaurosis', note: '患病率与「20%–30% 找不到致病变异」的来源' },
        { org: 'Genes（Basel）综述', doc: "Leber's Congenital Amaurosis: Current Concepts of Genotype-Phenotype Correlations", version: '2021-08-19 · 12(8):1261 · PMCID PMC8392113', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8392113', note: '基因型-表型分述与「占儿童盲约 20%」的并列引用' }
      ]
    },

    /* ---------------- ② 医学资料规范和指南情况 ---------------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro: '这一节只回答「有哪些文件、哪一版、本台拿到的是不是原件」。本台不评价指南等级，也不把指南条文改写成对你的建议。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件', '本台用途'],
        rows: [
          ['国家卫生健康委', '《86个罕见病病种诊疗指南（2025年版）》（含 Leber 先天性黑矇，该版第 43 项；PDF 目录页码 251）', '2025 年版 · 国卫办医政函〔2025〕252号 · 2025-07-10 发布',
            { text: '已取得：官方 PDF', kind: 'pdf', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf', note: '本台所在病种的国内指南来源' },
            '病种定义、诊疗流程与随访结构的并列引用'],
          ['NCBI GeneReviews', 'Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview', '初版 2018-10-04 · 更新 2025-12-04',
            { text: '已取得：GeneReviews 全文', kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531510', note: '覆盖 24 个基因、可解释 70%–80% 病例' },
            '基因清单、评估路径、遗传咨询结构的并列引用'],
          ['NCBI GeneReviews', 'Autosomal Recessive RPE65-Related Retinal Degeneration', '更新版 · Bookshelf ID NBK549574',
            { text: '已取得：GeneReviews 全文', kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK549574', note: 'RPE65 相关表型谱系（LCA 至较轻 RP）' },
            '「同一基因可落在谱系不同位置」这一事实的引用'],
          ['Orphanet', 'Leber congenital amaurosis（ORPHA:65）', '页面数据版本以访问日为准（2026-11 访问）',
            { text: '已取得：疾病页面全文', kind: 'fulltext', url: 'https://www.orpha.net/en/disease/detail/65', note: '含基因列表、专家中心与登记库入口计数' },
            '患病率、基因列表与转诊资源的并列引用'],
          ['U.S. Food and Drug Administration', 'BLA 125610 批准函（voretigene neparvovec-rzyl）', '2017-12-19',
            { text: '已取得：官方批准函 PDF', kind: 'pdf', url: 'https://www.fda.gov/files/vaccines%2C%20blood%20%26%20biologics/published/December-19--2017-Approval-Letter---LUXTURNA.pdf', note: '只作「批准事实与日期」的原始凭据' },
            '监管批件事实的原始证据（不据此判断适用性）'],
          ['中华医学会眼科学分会眼底病学组 · 中国医师协会眼科医师分会眼底病专业委员会', '《中国遗传性视网膜疾病基因治疗手术安全性管理和视功能评价指标设定专家共识》', '2022 年 · 国际实践指南注册号 IPGRP-2022CN348',
            { text: '未取得 https 原件，据二次来源', original: false, secondaryUrl: 'https://journal.yuanpingjia.com.cn/Journal/ArticleDetails/776073', note: '原件在学会公开页面以 http 协议提供，本台只登记可点的 https 二次来源；页码待核' },
            '「视功能评价用哪些指标类别」的并列引用']
        ]
      },
      points: [
        '「原件」列的含义：`PDF` 指官方 PDF 直链，`全文页` 指可整页阅读的全文，`登记库记录` 指登记平台的检索入口，`自采快照` 指本台自己拉取并存档的数据；栏目页不算原件。',
        '国内目前没有单独成册的 LCA 专病指南；病种层面的国内依据是上表第一行的《86个罕见病病种诊疗指南（2025年版）》，指南正文只在原文件里，本台不复述条文。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '国家卫生健康委办公厅关于印发软骨发育不全等 86 个罕见病病种诊疗指南(2025年版)的通知', version: '2025-07-10 · 国卫办医政函〔2025〕252号', original: true, kind: 'fulltext', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml', note: '通知页；指南正文在上表第一行的 PDF 附件里' }
      ]
    },

    /* ---------------- ③ 目前治疗全景概要 ---------------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      intro: '下面是文献与指南里列出的手段**类别**：不写具体药名、不写剂量与疗程、不写疗效排序，也不写手术指征。LCA 没有肿瘤那样的病期与线序，所以这些类别按来源文本顺序并列。',
      groups: [
        {
          label: '一、与基因型相关的手段类别（按给药路径与作用层次分）',
          points: [
            '载体介导的基因增补：用病毒载体把目标基因的功能拷贝递送到视网膜细胞；按给药路径分为视网膜下注射与玻璃体腔注射两类。适用范围与基因型绑定，具体到哪个基因、哪种路径，属门诊与研究者判断。',
            '按变异类型分类的在研干预方向：剪接调节类（针对特定内含子变异）、光遗传学类（不依赖单一基因型、以残余细胞的光反应为目标）、细胞替代类。这些方向在登记平台上分别处于不同阶段，本台只并列类别，不比较先后。',
            '基因型检测本身是上述类别的入口条件：没有明确的基因报告，就没有可对应的类别。'
          ]
        },
        {
          label: '二、低视力康复与助视辅具（按使用场景分）',
          points: [
            '光学助视器：远用望远镜式、近用放大镜、棱镜类。',
            '电子助视器：便携式（手持/穿戴）与桌面式两类。',
            '非光学手段：照明与对比度调整、大字印刷与盲文、电子教材与读屏软件。',
            '定向行走与独立生活训练、功能性视力评估与视觉效率训练。',
            '以上均为「用什么、在什么场景、自己觉得如何」的登记对象，本台记录使用与自述，不评价优劣。'
          ]
        },
        {
          label: '三、教育与家庭支持（按场景分）',
          points: [
            '学校合理便利类别：座位与照明、教材形式（大字/电子/盲文）、考试时长与形式调整、辅助技术设备。',
            '家长或本人的观察记录与就诊准备（本台承担的部分；它属于记录与并列，不属于治疗手段）。',
            '发育与语言、社交支持的转介类别（视功能损害出现得早时，门诊可能同时安排发育评估）。'
          ]
        },
        {
          label: '四、遗传咨询与家庭计划（按环节分）',
          points: [
            '家系验证与携带者检测。',
            '产前诊断与胚胎植入前遗传学检测（PGT-M）的咨询环节。',
            '再发风险与家庭计划的讨论（结论以遗传咨询门诊的书面意见为准，本台只登记门诊原话）。'
          ]
        },
        {
          label: '五、并发症与全生命周期随访（按随访对象分）',
          points: [
            '屈光矫正与屈光变化的复测（高度远视在本病中常见）。',
            '角膜圆锥、白内障、眼压等伴随问题的随访。',
            '视功能与视网膜结构检查的定期复测（ERG、OCT、视野等，按年龄与配合度选择）。',
            '按年龄与场景切换的康复目标（学龄前以家庭与游戏为主，学龄期以课堂与教材为主，成年后以出行与就业为主）。'
          ]
        }
      ],
      points: [
        '以上是文献与指南里列出的手段类别，按来源文本顺序并列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      /* 排序口径：不套用肿瘤的「按病期与线序」，也不自己造一个临床排序。
         36 号 §2.2 给非肿瘤病种留了第二条路：声明「按来源顺序呈现」并给出匹配来源 + 理由。 */
      ordering: {
        mode: 'source-order',
        rationale: '本页引用的来源没有为这些手段类别规定统一的临床排序依据（LCA 没有肿瘤那样的病期与线序，指南按类别分述而非分级推荐）。因此本页只按来源文本的列出顺序并列呈现，不作临床排序、不作适用性判断；需要个人化的先后，属于门诊判断。',
        sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK531510'
      },
      sources: [
        { org: 'NCBI GeneReviews', doc: 'Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview · Evaluation/Treatment 小节', version: '更新 2025-12-04', original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531510', note: '本段类别顺序的来源' },
        { org: '国家卫生健康委', doc: '《86个罕见病病种诊疗指南（2025年版）》第 43 项', version: '2025 年版', original: true, kind: 'pdf', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf', note: '国内指南中的类别分述' },
        { org: 'U.S. FDA', doc: 'BLA 125610 批准函', version: '2017-12-19', original: true, kind: 'pdf', url: 'https://www.fda.gov/files/vaccines%2C%20blood%20%26%20biologics/published/December-19--2017-Approval-Letter---LUXTURNA.pdf', note: '「基因增补类中已有获批产品」这一事实的原始凭据' }
      ]
    },

    /* ---------------- ④ 发展趋势 ---------------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro: '这一节只写已经发生的事，每条都带日期或版本号。不写展望、不写优劣、不写「谁更适合」。',
      points: [
        '2023-09-18：国家卫生健康委等 6 部门公布《第二批罕见病目录》（国卫医政发〔2023〕26号），Leber 先天性黑矇列为该目录第 43 项；两批目录合计 207 个病种。',
        '2025-07-10：国家卫生健康委发布《86个罕见病病种诊疗指南（2025年版）》（国卫办医政函〔2025〕252号），为该批 86 个病种逐病种制定诊疗指南；Leber 先天性黑矇为该版第 43 项（PDF 目录页码 251）。',
        '2017-12-19：美国 FDA 批准 BLA 125610，适应证为确诊的双等位 RPE65 突变相关视网膜营养不良，给药方式为视网膜下注射；这是首个经该路径获批的腺相关病毒载体基因治疗。2018-11-22 欧洲药品管理局随之批准（此条据二次来源综述，本台未取得 EMA 原件）。',
        '2021-08-19：Genes（Basel）刊出的 LCA 基因型-表型综述按 CEP290、CRB1、GUCY2D、RDH12、RPE65 分述临床过程与检查表现，把「按基因型分档」写入综述结构。',
        '2025-12-04：GeneReviews「Nonsyndromic LCA / EOSRD Overview」完成一次更新（初版 2018-10-04）；该章现列 24 个基因，可解释 70%–80% 的非综合征型病例。',
        '截至 2026-11-25：ClinicalTrials.gov 以疾病条件「Leber congenital amaurosis」检索返回登记 36 条；其中标注 III 期 4 条、标注 II 期 14 条、标注 I 期 17 条、标注早期 I 期 2 条（同一条登记可标注多个期别），未标注期别 13 条。只报数量与阶段，不解读结果。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '《86个罕见病病种诊疗指南（2025年版）》', version: '2025 年版', original: true, kind: 'pdf', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf', note: '第 1、2 条趋势的来源' },
        { org: 'U.S. FDA', doc: 'BLA 125610 批准函', version: '2017-12-19', original: true, kind: 'pdf', url: 'https://www.fda.gov/files/vaccines%2C%20blood%20%26%20biologics/published/December-19--2017-Approval-Letter---LUXTURNA.pdf', note: '第 3 条趋势的原始凭据' },
        { org: 'ClinicalTrials.gov', doc: '检索条件：cond="Leber congenital amaurosis"（API v2 totalCount）', version: '自采快照 2026-11-25', original: true, kind: 'registry', url: 'https://clinicaltrials.gov/search?cond=%22Leber%20congenital%20amaurosis%22', note: '第 6 条趋势的自采快照；第三方原件未存档，检索式与条数记在本行' },
        { org: 'NCBI GeneReviews', doc: 'Nonsyndromic LCA / EOSRD Overview', version: '更新 2025-12-04', original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531510', note: '第 5 条趋势的来源' }
      ]
    }
  ]
};
