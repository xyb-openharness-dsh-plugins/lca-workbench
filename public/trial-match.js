/* 35 号 · Leber 先天性黑矇（LCA）临床研究粗筛纯函数（小明眸宝 LcaPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /leber\s+congenital\s+amaurosis|\blca\d*\b|\beosrd\b|\brpe65\b|\bcep290\b|\bgucy2d\b|\bcrb1\b|\baipl1\b|\brdh12\b|voretigene|luxturna|sepofarsen|qr-110|edit-101|atsn-101|先天性黑矇|早发严重视网膜营养不良/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isLcaSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（Leber 先天性黑矇 LCA / EOSRD：RPE65 / CEP290 / GUCY2D 等相关视网膜营养不良）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Leber Congenital Amaurosis / LCA / EOSRD / RPE65 / CEP290 / GUCY2D 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 LCA 患儿/患者研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|leber|amaurosis|先天性黑矇/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为 Leber 先天性黑矇（LCA/EOSRD）患儿或患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照 LCA/EOSRD 患儿与患者基因干预或自然史随访研究；健康人群或预防性疫苗试验不适用'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ LCA 基因型与研究方向偏好 */
    if (prefSubtype === 'lca_rpe65_subretinal') {
      var mRpe = /rpe65|lca2|voretigene|luxturna|perceive|subretinal|视网膜下/i.test(haystack)
      out.push({
        state: mRpe ? '✓' : '?',
        label: '登记词条涉及 RPE65（LCA2）视网膜下 AAV2 基因替代或术后长期登记（Luxturna / PERCEIVE 等）',
        hard: false,
        got: mRpe ? '标题/适应症含 RPE65 / LCA2 / Voretigene / Luxturna 相关词条' : '快照摘要未结构化标注 RPE65 基因替代，标为待确认',
        req: '档案关注 RPE65（LCA2）视网膜下基因治疗与长期随访，以方案原文为准'
      })
    } else if (prefSubtype === 'lca_cep290_splicing_crispr') {
      var mCep = /cep290|lca10|2991\+1655|ivs26|sepofarsen|qr-110|edit-101|crispr|antisense/i.test(haystack)
      out.push({
        state: mCep ? '✓' : '?',
        label: '登记词条涉及 CEP290（LCA10 · c.2991+1655A>G）剪接调节 ASO 或体内 CRISPR 基因编辑研究',
        hard: false,
        got: mCep ? '标题/适应症含 CEP290 / LCA10 / QR-110 / EDIT-101 词条' : '快照摘要未结构化标注 CEP290 基因型干预，标为待确认',
        req: '档案关注 CEP290（LCA10）在研剪接调节与基因编辑研究'
      })
    } else if (prefSubtype === 'lca_gucy2d_gene') {
      var mGuc = /gucy2d|lca1|atsn-101|aav5-hgucy2d/i.test(haystack)
      out.push({
        state: mGuc ? '✓' : '?',
        label: '登记词条涉及 GUCY2D（LCA1）视网膜下基因递送研究（ATSN-101 等）',
        hard: false,
        got: mGuc ? '标题/适应症含 GUCY2D / LCA1 / ATSN-101 词条' : '快照摘要未结构化标注 GUCY2D 基因研究，标为待确认',
        req: '档案关注 GUCY2D（LCA1）基因递送在研研究'
      })
    } else if (prefSubtype === 'lca_natural_rehab') {
      var mNat = /natural\s+history|registry|rehabilitation|low\s+vision|braille|fst|fferg|自然史|登记队列|低视力|康复|盲文/i.test(haystack)
      out.push({
        state: mNat ? '✓' : '?',
        label: '登记词条涉及 LCA/EOSRD 自然史、FST/ffERG 评估或儿童低视力/盲文康复队列',
        hard: false,
        got: mNat ? '标题/适应症含自然史、FST/ffERG 或儿童低视力盲文康复队列词条' : '快照摘要未结构化标注自然史与低视力康复要求，标为待确认',
        req: '档案关注 LCA/EOSRD 自然史与儿童低视力康复研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合双等位基因确诊、年龄范围与 OCT 残存感光细胞层结构标准——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为 Leber 先天性黑矇患儿/患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.LcaTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
