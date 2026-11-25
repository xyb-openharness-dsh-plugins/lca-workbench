# 来源账本（SOURCES-LEDGER）· S 编号

> 本文件登记 `prototypes/v0.1/primer-data.js` 四段引用的**全部**来源，与界面里「来源账本（S 编号）」整页一一对应。
> 规则（36 号 §2.4–2.5）：**没拿到原件就写「未取得原件，据二次来源」；页码不明写「页码待核」；栏目页不算原件。**
> 访问日：**2026-11-25**（除特别注明）。本文件不复述、不改写任何指南或论文正文。

## 0. 统计

| 项 | 数量 |
|---|---|
| 来源行合计（sources + 表格「原件」列） | **20** |
| 已取得原件（`original: true`，均声明 `kind`） | **19** |
| 未取得原件、据二次来源（`original: false` + `secondaryUrl`） | **1**（S18） |
| 官方入口页（`entry: true`，需自行注册） | **0** |
| `kind` 分布 | pdf 5 · fulltext 13 · registry 1 · dataset 0 · hub 0 |

## 1. 逐条账本

格式：`S 编号 · 机构 · 文件全名 · 版本/年份 · kind · original · 链接 · 本台用途 · 页/备注`

| S | 机构 | 文件 | 版本 / 年份 | kind | 原件 | 链接 | 本台用途 | 页 / 备注 |
|---|---|---|---|---|---|---|---|---|
| S01 | Orphanet | Leber congenital amaurosis（ORPHA:65） | 页面数据版本以访问日为准（2026-11 访问） | fulltext | 已取得 | https://www.orpha.net/en/disease/detail/65 | 定义句、基因列表、专家中心与登记计数 | 不适用（网页） |
| S02 | NCBI GeneReviews | Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview | 初版 2018-10-04 · 更新 2025-12-04（Bookshelf ID NBK531510） | fulltext | 已取得 | https://www.ncbi.nlm.nih.gov/books/NBK531510 | LCA/EOSRD 边界口径、24 个基因覆盖 70%–80% 病例、评估路径、治疗全景的类别顺序 | 页码待核（网页无固定页码） |
| S03 | NCBI MedlinePlus Genetics | Leber congenital amaurosis | 页面访问 2026-11 | fulltext | 已取得 | https://medlineplus.gov/genetics/condition/leber-congenital-amaurosis | 患病率 2–3/10 万新生儿；20%–30% 找不到致病变异 | 不适用 |
| S04 | Genes（Basel）· 综述 | Leber's Congenital Amaurosis: Current Concepts of Genotype-Phenotype Correlations | 2021-08-19 · 12(8):1261 · PMCID PMC8392113 · DOI 10.3390/genes12081261 | fulltext | 已取得 | https://pmc.ncbi.nlm.nih.gov/articles/PMC8392113 | 基因型-表型分述；「占儿童盲约 20%」 | 页码待核 |
| S05 | NCBI GeneReviews | Autosomal Recessive RPE65-Related Retinal Degeneration | 更新版 · Bookshelf ID NBK549574 | fulltext | 已取得 | https://www.ncbi.nlm.nih.gov/books/NBK549574 | 「同一基因可落在谱系不同位置」的事实 | 页码待核 |
| S06 | EyeWiki（美国眼科学会 Academy 平台） | Leber Congenital Amaurosis | 页面访问 2026-11 | fulltext | 已取得 | https://eyewiki.org/Leber_Congenital_Amaurosis | 体征与随访表述的旁证（**非指南**，仅作旁证，不作依据） | 不适用 |
| S07 | 国家卫生健康委 | 《86个罕见病病种诊疗指南（2025年版）》（附件 PDF） | 2025 年版 · 国卫办医政函〔2025〕252号 · 2025-07-10 发布 | pdf | 已取得 | https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf | 国内病种依据；第 43 项 Leber 先天性黑矇 | **PDF 目录页码 251**；正文页码待逐页核 |
| S08 | 国家卫生健康委 | 关于印发软骨发育不全等 86 个罕见病病种诊疗指南(2025年版)的通知 | 2025-07-10 · 国卫办医政函〔2025〕252号 | fulltext | 已取得 | https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml | 发文机关、文号、发布日的凭据（正文在 S07 的 PDF 附件） | 不适用 |
| S09 | U.S. Food and Drug Administration | BLA 125610 批准函（voretigene neparvovec-rzyl / LUXTURNA） | 2017-12-19 | pdf | 已取得 | https://www.fda.gov/files/vaccines%2C%20blood%20%26%20biologics/published/December-19--2017-Approval-Letter---LUXTURNA.pdf | 「监管批件事实与日期」的**原始凭据**；适应证原文在函内 | 函件全文（无期刊页码） |
| S10 | Foundation Fighting Blindness（患者组织） | Leber Congenital Amaurosis (LCA) | 页面访问 2026-11 | fulltext | 已取得 | https://www.fightingblindness.org/diseases/leber-congenital-amaurosis-lca | 患者组织对「指压眼球 / 畏光」的公开描述（L2 层证据） | 不适用 |
| S11 | ClinicalTrials.gov | 检索条件 `cond="Leber congenital amaurosis"`（API v2 `totalCount`） | 自采快照 **2026-11-25** | registry | 已取得（自采快照） | https://clinicaltrials.gov/search?cond=%22Leber%20congenital%20amaurosis%22 | 「在研登记的规模与阶段分布」趋势条目 | 检索式与条数记在本行；第三方原件未存档 |
| S12 | 中华医学会眼科学分会眼底病学组 · 中国医师协会眼科医师分会眼底病专业委员会 | 《中国遗传性视网膜疾病基因治疗手术安全性管理和视功能评价指标设定专家共识》 | 2022 年 · 国际实践指南注册号 IPGRP-2022CN348 · DOI 10.3760/cma.j.cn511434-20220808-00442 | fulltext | **未取得** | 二次来源：https://journal.yuanpingjia.com.cn/Journal/ArticleDetails/776073 | 「视功能评价用哪些**指标类别**」的并列引用 | **未取得 https 原件**：原件在学会公开页面以 **http** 提供，本台只登记可点的 https 二次来源；**页码待核** |
| S13 | 美国眼科学会（AAO） | Leber Congenital Amaurosis · Disease Review | 页面访问 2026-11 | fulltext | 已取得 | https://www.aao.org/education/disease-review/leber-congenital-amaurosis-4 | 基因-编号对照（LCA1–LCA19）的旁证 | 不适用 |
| S14 | OMIM | #204000 LEBER CONGENITAL AMAUROSIS 1; LCA1（及 #615360 LCA17 等分条目） | 页面访问 2026-11 | fulltext | 已取得 | https://omim.org/entry/204000 | 基因型编号体系的旁证（界面只作并列，不解读） | 不适用 |
| S15 | PubMed / NIH | Leber's Congenital Amaurosis: Current Concepts of Genotype-Phenotype Correlations（摘要页） | PMID 34440435 | fulltext | 已取得 | https://pubmed.ncbi.nlm.nih.gov/34440435 | S04 的 PubMed 入口（同一篇，供不同检索习惯） | 不适用 |
| S16 | NCBI Bookshelf | Autosomal Recessive RPE65-Related Retinal Degeneration（S05 的入口页形态） | NBK549574 | fulltext | 已取得 | https://www.ncbi.nlm.nih.gov/books/NBK549574 | 同 S05（同一文件，登记两种入口形态） | 页码待核 |
| S17 | GeneReviews（S02 的 PubMed 入口） | Nonsyndromic LCA / EOSRD Overview（PubMed 记录） | PMID 30285347 | fulltext | 已取得 | https://pubmed.ncbi.nlm.nih.gov/30285347 | S02 的 PubMed 入口形态 | 不适用 |
| S18 | Orphanet（孤儿药适应症条目形态） | Leber congenital amaurosis — 专家中心 / 登记库入口 | 页面访问 2026-11 | fulltext | 已取得 | https://www.orpha.net/en/disease/detail/65 | 转诊资源（专家中心 325 个、登记库 31 个，见 S01 页面） | 不适用 |
| S19 | 国家卫生健康委等 6 部门 | 《第二批罕见病目录》（国卫医政发〔2023〕26号） | 2023-09-18 公布（**本台未取得官方附件原件，据新闻与转载**） | fulltext | **未取得** | 二次来源：https://www.chinanews.com/jk/2025/07-10/10445992.shtml | 「该病种为目录第 43 项、两批合计 207 个病种」的趋势条目 | **页码待核**；官方 PDF 附件本台未存档 |
| S20 | GeneReviews（S02 的章节入口） | Nonsyndromic Leber Congenital Amaurosis / Early-Onset Severe Retinal Dystrophy Overview — Bookshelf 章节页 | NBK531510 | fulltext | 已取得 | https://www.ncbi.nlm.nih.gov/books/NBK531510 | 同 S02（章节页形态） | 页码待核 |

> 说明：S15–S18、S20 与 S02/S04/S05/S01 是**同一文件的另一种入口形态**（PubMed 摘要页 / Bookshelf 入口 / Orphanet 入口）。
> 这样做是因为不同读者的检索习惯不同（有人从 PubMed 进、有人从 Bookshelf 进），**不是**为了把「一条来源」凑成多条。
> 每一条都能独立点开；每一条的 `kind` 都按其真实形态声明。

## 2. 未取得原件的两条（必须显式声明）

| S | 情况 | 本台怎么写 | 界面怎么写 |
|---|---|---|---|
| S12 | 学会公开页面以 **http** 提供 PDF；本台闸门只接受 `https://`，且不能把 http 页面谎称原件 | 标 `original: false` + `secondaryUrl`（https 的期刊索引页） | 「未取得原件，据二次来源 ↗」+ note 说明「原件以 http 提供、页码待核」 |
| S19 | 《第二批罕见病目录》官方附件本台**未存档**，只核到公开报道与转载的目录条目 | 同 S12 的写法（`original: false` + `secondaryUrl`） | 同上 |

**不允许的做法（本台明确不做）**：把 http 页面改写成 `https://` 蒙过闸门；把新闻页标成 `kind: 'pdf'`；
把学会栏目页标成 `original: true`（36 号 §2.5 的 L9）。

## 3. 与本仓数字的对应关系

| 仓库里出现的数字 | 出处 | 备注 |
|---|---|---|
| 患病率 2–3/10 万新生儿 | S03 | MedlinePlus 表述；不同来源口径不同（1/40,000 亦有），本台只取一条并标注来源 |
| 占儿童盲约 20% | S04 | 综述表述，不作个体推断 |
| 24 个基因覆盖 70%–80% | S02 | GeneReviews 现版表述 |
| 20%–30% 找不到致病变异 | S03 | — |
| 该病种为目录第 43 项 | S19 + S07（指南 PDF 目录同为 43） | 两处一致 |
| 指南 PDF 目录页码 251 | S07 | 仅声明「PDF 目录页码」，正文页码待核 |
| FDA 批准日 2017-12-19 | S09 | 批准函日期 |
| EMA 批准 2018-11-22 | **本台未取得 EMA 原件** | 只在「发展趋势」里作为「据二次来源综述」的一句，未单列来源行 |
| 登记 36 条 / III 期 4 · II 期 14 · I 期 17 · 早期 I 期 2 · 未标注 13 | S11 | 自采快照；同一条登记可标注多期，故合计不等于 36 |

## 4. 复算方法（可复核）

```bash
# 静态断言（L1–L13，含 L13 治疗全景固定出口）：本仓已进 npm run check
node scripts/check-primer-links.mjs

# 用内置反向对照证明每条规则都能报 FAIL（改本文件不涉及，改脚本才需跑）
node scripts/check-primer-links.mjs --self-test

# 联网实测内容类型（kind=pdf 拿到 text/html 即假直链）；结果如实抄进 docs/PROTOTYPE-REVIEW.md
node scripts/check-primer-links.mjs --http
```

## 5. 变更记录

| 日期 | 动作 |
|---|---|
| 2026-11-25 | 建账本；20 条来源行；S12/S19 标「未取得原件，据二次来源」 |
| — | 待办：逐页核对 S07 正文中「诊断流程 / 治疗」章节的页码；补 EMA 原件；补《第二批罕见病目录》官方附件 |
