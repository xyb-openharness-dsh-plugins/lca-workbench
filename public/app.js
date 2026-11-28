/* 小明眸宝 LcaPal · Leber 先天性黑矇（Leber Congenital Amaurosis，LCA · 罕见病 R3 #43）家长代记与患者工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（28 项）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 动态多泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. Franceschetti 揉眼征/畏光行为表达面与 FST/MLMT/ffERG/角膜 Kmax 检查指标面两列并置，零因果推断、零手术指征或剂量建议；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床研究走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '揉眼/畏光行为与FST/MLMT并置', subs: [{ key: 'overview', label: '全景并置与迷宫照度条' }, { key: 'alerts', label: '围术期/角膜随访与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: 'FST/揉眼曲线与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（MLMT/揉眼征/瞳孔）' }] },
    { key: 'treatment', label: '基因分型与治疗/行为', sub: '基因·Luxturna激素·揉眼征', subs: [{ key: 'oculodigital_behavior', label: 'Franceschetti 揉眼征与畏光并置台账' }, { key: 'lca_genetics', label: 'RPE65/CEP290 基因分型与家系验证原话' }, { key: 'gene_therapy_steroid', label: 'Luxturna 视网膜下注射与泼尼松递减历程' }] },
    { key: 'care', label: 'FST/ffERG与盲文辅具', sub: 'FST/MLMT·电生理·盲文助视', subs: [{ key: 'fst_mlmt', label: 'FST 全视野光阈值与 MLMT 移动迷宫' }, { key: 'fferg_refraction', label: 'ISCEV ffERG、高度远视 SE 与角膜 Kmax' }, { key: 'braille_aids', label: '电子助视器、盲文触觉启蒙与定向行走' }] },
    { key: 'trials', label: '临床研究', sub: 'LCA 临床研究粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因·ERG·OCT·解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与随访团队' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '随访节点与私密隔离区', subs: [{ key: 'prep', label: '眼科/遗传咨询待问清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'oculodigital_behavior',
      care: 'fst_mlmt',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', LUX_PALETTE: [], METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function luxPalette() {
    return data().LUX_PALETTE || [
      { num: 0, label: '0级 未过400lux', swatch: '#d6d3cd', group: '0–2级 亮光区' },
      { num: 1, label: '1级 400 lux', swatch: '#efe2ba', group: '0–2级 亮光区' },
      { num: 2, label: '2级 125 lux', swatch: '#f2d68a', group: '0–2级 亮光区' },
      { num: 3, label: '3级 50 lux', swatch: '#edc24d', group: '3–4级 弱光区' },
      { num: 4, label: '4级 10 lux', swatch: '#d99e26', group: '3–4级 弱光区' },
      { num: 5, label: '5级 4 lux', swatch: '#5f8d4e', group: '5–6级 微光通行' },
      { num: 6, label: '6级 1 lux微光', swatch: '#22664e', group: '5–6级 微光通行' }
    ]
  }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.oculodigitalBehaviorLogs, prof.fstMlmtLogs, prof.ffergScreenLogs, prof.refractionCorneaLogs, prof.lowVisionBrailleLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      subretinal_gene_therapy: '#22664e',
      steroid_taper: '#b7791f',
      low_vision_aid_fitting: '#2b6cb0',
      braille_tactile_rehab: '#6b4c9a',
      cornea_refraction_care: '#c05621',
      genetic_counseling: '#4a6078'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      subretinal_gene_therapy: 'Luxturna 视网膜下基因治疗手术（照手术记录抄录）',
      steroid_taper: '围术期口服泼尼松阶梯递减方案（照医嘱抄录）',
      low_vision_aid_fitting: '电子/光学助视器与防眩滤光镜适配',
      braille_tactile_rehab: '盲文六点触觉启蒙与揉眼占手干预',
      cornea_refraction_care: '高度远视散瞳配镜与角膜地形图随访',
      genetic_counseling: '家系一代验证与多学科遗传咨询',
      other: '其他随访与康复事件'
    }
    return map[kind] || kind || '随访干预记录'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'lca:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var lr = prof.lcaRecord || {}
    var lines = [
      '【小明眸宝 LcaPal · Leber 先天性黑矇（LCA）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + ' ｜ 档案标签：' + (prof.tag || '—'),
      '致病基因与分档原文：' + (lr.geneSymbolText || '未登记') + ' ｜ ' + (lr.variantVerbatimText || '—'),
      '最新核心随访指标（揉眼/畏光行为表达面与 FST/MLMT/ffERG/角膜 Kmax 检查面并列）：'
    ]
    var keys = ['MLMT_MOBILITY_LUX_GRADE', 'MLMT_PASSING_SCORE', 'FST_WHITE_SENSITIVITY_DB', 'FST_BLUE_SENSITIVITY_DB', 'VA_LOGMAR_BEST', 'PUPIL_LIGHT_REFLEX_GRADE', 'FFERG_DA30_B_AMP_UV', 'OCULODIGITAL_SIGN_GRADE', 'OCULODIGITAL_DAILY_FREQ', 'PHOTOPHOBIA_WEEKLY_FREQ', 'SPHERICAL_EQUIVALENT_OD_D', 'CORNEAL_K_MAX_D', 'IOP_INTRAOCULAR_PRESSURE_MMHG', 'LOW_VISION_AID_HOURS_DAY', 'BRAILLE_TACTILE_STUDY_MIN_DAY']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + ' · ' + (last.method || '门诊/家长代记') + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('家长待问小儿眼科/遗传眼病/低视力康复医生问题与携带清单：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的小儿眼科与遗传眼病门诊复诊沟通用语（只并列事实，不做因果推断、不合成视力总分、不给手术或用药剂量建议）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'MLMT_MOBILITY_LUX_GRADE') return v >= 4 ? '<span class="tag ok">' + v + ' 级 · 微光可通行</span>' : '<span class="tag warn">' + v + ' 级 · 需高照度/引导</span>'
    if (def.key === 'OCULODIGITAL_SIGN_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 无/偶见轻揉</span>' : '<span class="tag warn">' + v + ' 级 · 揉眼占手干预</span>'
    if (def.key === 'PUPIL_LIGHT_REFLEX_GRADE') return v >= 2 ? '<span class="tag ok">' + v + ' 级 · 对光收缩可辨</span>' : '<span class="tag warn">' + v + ' 级 · 迟钝/微弱</span>'
    if (def.key === 'FST_WHITE_SENSITIVITY_DB' || def.key === 'FST_BLUE_SENSITIVITY_DB' || def.key === 'FST_RED_SENSITIVITY_DB') return '<span class="tag">' + fmtNum(v, 1) + ' dB</span>'
    if (def.key === 'VA_LOGMAR_BEST') return '<span class="tag">' + fmtNum(v, 2) + ' logMAR</span>'
    if (def.key === 'CORNEAL_K_MAX_D') return v <= 46.0 ? '<span class="tag ok">' + fmtNum(v, 1) + ' D</span>' : '<span class="tag warn">' + fmtNum(v, 1) + ' D</span>'
    if (def.key === 'IOP_INTRAOCULAR_PRESSURE_MMHG') return v <= 21 ? '<span class="tag ok">' + fmtNum(v, 1) + ' mmHg</span>' : '<span class="tag warn">' + fmtNum(v, 1) + ' mmHg</span>'
    if (def.key === 'STEROID_TAPER_COMPLIANCE_PCT') return v >= 95 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 执行</span>' : '<span class="tag">' + fmtNum(v, 0) + '%</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var lr = prof.lcaRecord || {}
    var mlmt = labsFor(prof, 'MLMT_MOBILITY_LUX_GRADE', 'all').pop()
    var fstW = labsFor(prof, 'FST_WHITE_SENSITIVITY_DB', 'all').pop()
    var oculoGrade = labsFor(prof, 'OCULODIGITAL_SIGN_GRADE', 'all').pop()
    var oculoFreq = labsFor(prof, 'OCULODIGITAL_DAILY_FREQ', 'all').pop()
    var kmax = labsFor(prof, 'CORNEAL_K_MAX_D', 'all').pop()
    var pupil = labsFor(prof, 'PUPIL_LIGHT_REFLEX_GRADE', 'all').pop()
    var curLuxNum = mlmt ? Math.round(Number(mlmt.value)) : null

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>围术期眼压/激素递减、揉眼角膜保护与复诊节点提醒（本台无任何综合总评）</h2><p>表达面（Franceschetti 揉眼征与畏光观察）与检查面（FST/MLMT/ffERG/角膜 Kmax）并列呈现，不写因果推断</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>表达面（Franceschetti 揉眼征）</span><strong>' + (oculoGrade ? fmtNum(oculoGrade.value, 0) + ' 级' : '—') + ' · 日均 ' + (oculoFreq ? fmtNum(oculoFreq.value, 1) + ' 次/日' : '—') + '</strong><small>用触觉发声玩具占手转移，防范长期按压损伤角膜</small></div>' +
          '<div class="stat-box"><span>检查面（暗适应 FST 与 MLMT 迷宫）</span><strong>白光 FST ' + (fstW ? fmtNum(fstW.value, 1) + ' dB' : '—') + ' · MLMT ' + (mlmt ? fmtNum(mlmt.value, 0) + ' 级' : '—') + '</strong><small>来自视功能评估室原件，跨设备不混连</small></div>' +
          '<div class="stat-box"><span>角膜地形图 Kmax 与瞳孔光反应</span><strong>Kmax ' + (kmax ? fmtNum(kmax.value, 1) + ' D' : '—') + ' · 瞳孔 ' + (pupil ? fmtNum(pupil.value, 0) + ' 级' : '—') + '</strong><small>基因分型：' + esc(lr.subtypeLabel || lr.geneSymbolText || '已登记') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">眼科与遗传咨询门诊待问清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var paletteBar = '<div class="stool-card-bar">' + luxPalette().map(function (s) {
      return '<div class="stool-swatch' + (curLuxNum === s.num ? ' active' : '') + '">' +
        '<i style="background:' + esc(s.swatch) + '"></i>' +
        '<b>' + esc(s.label) + '</b>' +
        '<small>' + esc(s.group) + '</small>' +
      '</div>'
    }).join('') + '</div>'

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #43 Leber 先天性黑矇（LCA / EOSRD）· 家长代记本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          (lr.subtypeLabel ? '<span class="pill-info">' + esc(lr.subtypeLabel) + '</span>' : '') +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>表达面（Franceschetti 揉眼征与畏光）</span><strong>揉眼 ' + (oculoGrade ? fmtNum(oculoGrade.value, 0) + ' 级' : '—') + '（' + (oculoFreq ? fmtNum(oculoFreq.value, 1) + ' 次/日' : '—') + '）</strong><small>最近观察：' + (oculoGrade ? esc(oculoGrade.date) : '—') + ' · 与角膜 Kmax 并置不写因果</small></div>' +
        '<div class="stat-box"><span>检查面（暗适应 FST 与 MLMT 移动迷宫）</span><strong>白光 FST ' + (fstW ? fmtNum(fstW.value, 1) + ' dB' : '—') + ' · MLMT ' + (mlmt ? fmtNum(mlmt.value, 0) + ' 级' : '—') + '</strong><small>最近报告：' + (fstW ? esc(fstW.date) : '—') + ' · 同设备同协议可比</small></div>' +
        '<div class="stat-box"><span>角膜地形图 Kmax 与瞳孔对光反应</span><strong>Kmax ' + (kmax ? fmtNum(kmax.value, 1) + ' D' : '—') + ' · 瞳孔 ' + (pupil ? fmtNum(pupil.value, 0) + ' 级' : '—') + '</strong><small>只记录日期、验光/OCT原文与盲文助视器台账</small></div>' +
      '</div>' +
      paletteBar +
      (prof.actionPlan ? '<div class="callout-plan"><strong>门诊随访与护眼照护备忘（病历原话照录 · 出现眼红眼痛/闪光感或角膜异常立即返院）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 LCA 家长代记随访分组（28 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记检查/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长日常快捷入口</h2><p>记录一次揉眼/畏光行为观察、查看 FST/MLMT 一图秀、登记基因治疗/激素/盲文辅具事件或生成复诊整理草稿</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="add-behavior"><strong>＋ 记一次 Franceschetti 揉眼/畏光观察</strong><span>记录每日按揉眼球频次、0–4 级程度、触觉玩具占手转移与户外滤光镜使用</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开 FST 光阈值与揉眼/迷宫一图秀</strong><span>5 刻度时间轴 + 动态治疗/康复泳道 + 3 项离散散点（MLMT/揉眼征/瞳孔）</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>查看 FST/ffERG、角膜 Kmax 与盲文助视器</strong><span>视力跨工具拆组 + 高度远视散瞳 SE + 盲文六点触觉启蒙与电子助视器</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成复诊前一页整理草稿</strong><span>脱敏客观记录一键填入 AI 面板，家长私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与家长观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检测机构、视力工具（Teller/LEA/ETDRS 拆可比组）与检查协议</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var trs = state.showEpisodes ? (prof.treatments || []) : []
    var laneCount = Math.max(3, trs.length)
    var padL = 46, padR = 168, padT = 20 + laneCount * 18, padB = 34
    var W = 840, H = 262 + padT
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + idx * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#d5e5dc" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'MLMT_MOBILITY_LUX_GRADE' ? 6 : (def.key === 'OCULODIGITAL_SIGN_GRADE' ? 4 : 3)) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#586f64" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>FST 全视野光阈值、MLMT 移动迷宫与 Franceschetti 揉眼征随访一图秀</h2><p>5 刻度时间轴 + 顶部基因治疗/激素递减/盲文康复泳道；MLMT_MOBILITY_LUX_GRADE、OCULODIGITAL_SIGN_GRADE 与 PUPIL_LIGHT_REFLEX_GRADE 严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗/激素/康复泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Leber 先天性黑矇多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），只呈现同一时间轴上同时发生了什么，不代表因果关系；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var lr = prof.lcaRecord || {}
    if (sub === 'lca_genetics') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>LCA / EOSRD 致病基因分型与家系一代验证病历原话</h2><p>只照录基因检测报告中的基因符号、变异位点（c./p.）与父母双亲共分离验证结果，本台不作致病性重分类或再发风险推算</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因报告日期</span><strong>' + esc(lr.specimenDate || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>致病基因与亚型编号</span><strong>' + esc(lr.geneSymbolText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>分档登记口径</span><strong>' + esc(lr.subtypeLabel || 'LCA / EOSRD 分档') + '</strong></div>' +
          '<div class="kv-item"><span>检测实验室</span><strong>' + esc(lr.reportOrg || '—') + '</strong></div>' +
          '<div class="kv-item"><span>报告参考编号</span><strong>' + esc(lr.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>随访锚点</span><strong>' + esc(prof.anchorDate || '—') + '（' + esc(prof.anchorLabel || '') + '）</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">基因检测报告变异位点原文摘录</h3><p class="para">' + esc(lr.variantVerbatimText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">常染色体隐性家系一代验证与综合征排查原文</h3><p class="para">' + esc(lr.inheritanceOriginText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">LCA / EOSRD 谱系分档病历记录（跨分档旧记录保留原分档）</h3><p class="para">' + esc(lr.spectrumBandText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">亲属携带验证与遗传咨询门诊原话（仅记称谓，不记真实姓名）</h3><p class="para">' + esc(lr.familyCarrierSummary || '暂无记录') + '</p><p class="para">' + esc(lr.counselingProxyText || '') + '</p>' +
      '</section>'
    }

    if (sub === 'gene_therapy_steroid') {
      var trs = prof.treatments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>Luxturna 视网膜下基因治疗、围术期泼尼松阶梯递减与康复干预历程（同步一图秀泳道）</h2><p>照手术记录与出院医嘱抄录注射日期、口服泼尼松日剂量、依从率与同期眼压（IOP）；本台不换算剂量、不提示加减或停药</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录基因治疗/激素/康复事件</button></div>' +
        '<ul class="list">' + (trs.map(function (t) {
          return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '在用中') + '</span>' +
            '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
            '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.adherencePct != null ? ' · 执行率 ' + t.adherencePct + '%' : '') + (t.prednisoneDoseMg != null ? ' · 泼尼松 ' + t.prednisoneDoseMg + ' mg/天' : '') + (t.iopPairedMmhg != null ? ' · 同期眼压 ' + t.iopPairedMmhg + ' mmHg' : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无基因治疗与康复干预历程</li>') + '</ul>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录基因治疗/激素/康复事件</button></div>' +
      '</section>'
    }

    var bhs = filterPublicRecords(prof.oculodigitalBehaviorLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>Franceschetti 揉眼征（眼指征）、畏光回避表达面与同期角膜 Kmax 两列并置台账</h2><p>左列为家长日常代记的按揉眼球频次（次/日）、0–4 级分级、畏光与触觉占手措施，右列为同期角膜地形图 Kmax，严禁合并或写因果</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-behavior">＋ 记一次揉眼/畏光观察</button></div>' +
      '<ul class="list">' + (bhs.map(function (b) {
        return '<li><div><strong>' + esc(b.observedOn) + ' ｜ 【表达面】揉眼征 ' + esc(b.oculodigitalSignGrade != null ? b.oculodigitalSignGrade + ' 级' : '—') + '（' + fmtNum(b.oculodigitalDailyFreq, 1) + ' 次/日）· 畏光 ' + fmtNum(b.photophobiaWeeklyFreq, 0) + ' 次/周 · 碰撞 ' + fmtNum(b.bumpTripWeeklyFreq, 0) + ' 次/周 ｜ 【并置检查面】角膜 Kmax ' + fmtNum(b.cornealKmaxPairedD, 1) + ' D</strong> ' + (b.oculodigitalSignGrade <= 1 ? '<span class="tag ok">0–1级 无/轻揉</span>' : '<span class="tag warn">' + esc(b.outcomeLabel || '触觉占手干预') + '</span>') +
          '<p class="item-body">' + esc(b.sceneDetailNote || '') + '</p>' +
          '<small>防护与占手措施：' + esc(b.protectionMeasureText || '—') + ' · 记录人：' + esc(b.recorderOrg || '家长代记') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无揉眼与畏光行为观察记录</li>') + '</ul>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'fferg_refraction') {
      var ergs = filterPublicRecords(prof.ffergScreenLogs)
      var rxs = filterPublicRecords(prof.refractionCorneaLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>ISCEV 全视野视网膜电图（ffERG）与黄斑 SD-OCT 结构独立轨道</h2><p>明确标注镇静或清醒配合状态；记录暗适应 0.01、暗适应 3.0、明适应 3.0 及 30Hz 闪烁光波幅（μV）与 OCT 中心凹外核层（ONL）原文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-fferg">＋ 登记 ffERG / OCT 报告</button></div>' +
        '<ul class="list">' + (ergs.map(function (e) {
          return '<li><div><strong>' + esc(e.screenedOn) + ' · 【' + esc(e.sedationProtocol) + '】DA 0.01 ' + fmtNum(e.da001BAmpUv, 1) + ' μV · DA 3.0 ' + fmtNum(e.da30BAmpUv, 1) + ' μV · LA 3.0 ' + fmtNum(e.la30BAmpUv, 1) + ' μV · 30Hz ' + fmtNum(e.flicker30hzAmpUv, 1) + ' μV</strong>' +
            '<p class="item-body">ffERG 报告原文：' + esc(e.ergWaveformNote || '—') + '</p>' +
            '<p class="item-body">黄斑 OCT 原文：' + esc(e.octFovealNote || '—') + '</p>' +
            '<small>机构：' + esc(e.org || '—') + ' · 下次复查：' + esc(e.nextDueNote || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 ffERG 与 OCT 记录</li>') + '</ul>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>睫状肌麻痹验光（高度远视 SE）、角膜地形图（Kmax 防圆锥角膜）与视力工具拆组</h2><p>不同视力测试工具（Teller 优先注视卡 / LEA 图形 / HOTV / ETDRS 灯箱）各自独立标记，绝不跨工具混算</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-refraction">＋ 登记验光与角膜 Kmax</button></div>' +
        '<ul class="list">' + (rxs.map(function (r) {
          return '<li><div><strong>' + esc(r.measuredOn) + ' · 右眼 SE +' + fmtNum(r.seOdD, 2) + ' D / 左眼 SE +' + fmtNum(r.seOsD, 2) + ' D · 角膜 Kmax ' + fmtNum(r.cornealKmaxD, 1) + ' D · 眼压 ' + fmtNum(r.iopMmhg, 1) + ' mmHg</strong> <span class="tag">' + esc(r.vaToolLabel || '视力工具可比组') + '：' + fmtNum(r.vaLogmarBest, 2) + ' logMAR</span>' +
            '<p class="item-body">' + esc(r.anteriorSegmentNote || '') + '</p>' +
            '<small>方法：' + esc(r.cycloplegiaMethod || '') + ' · 机构：' + esc(r.org || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无验光与角膜地形图记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'braille_aids') {
      var aids = filterPublicRecords(prof.lowVisionBrailleLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>低视力助视器（电子/光学/滤光）、盲文六点触觉启蒙与定向行走康复台账</h2><p>记录使用场景、每日助视器小时数、盲文点卡摸读分钟数及学校合理便利（放大试卷/前排防眩座位）落实情况</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-braille-aid">＋ 登记助视器/盲文训练</button></div>' +
        '<ul class="list">' + (aids.map(function (a) {
          return '<li><div><strong>' + esc(a.loggedOn) + ' · ' + esc(a.aidName) + '</strong> <span class="tag ' + (a.active !== false ? 'ok' : '') + '">' + (a.active !== false ? '在用中' : '已停用保留历史') + '</span>' +
            '<p class="item-body">使用感受与合理便利自述：' + esc(a.effectSelfNote || '—') + '</p>' +
            '<small>场景：' + esc(a.useScene || '—') + ' · 助视器 ' + fmtNum(a.dailyUseHours, 1) + ' 小时/天 · 盲文触觉 ' + fmtNum(a.brailleStudyMinDay, 0) + ' 分钟/天 · 定向行走 ' + fmtNum(a.omSessionsWeek, 0) + ' 次/周</small></div></li>'
        }).join('') || '<li class="muted">暂无低视力辅具与盲文康复记录</li>') + '</ul>' +
      '</section>'
    }

    var fms = filterPublicRecords(prof.fstMlmtLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>FST 全视野光刺激阈值（白/蓝/红光 dB）与 MLMT 多亮度移动迷宫独立轨道</h2><p>追踪暗适应全视野光刺激敏感度（dB）及 1–400 lux 多亮度移动迷宫通行照度等级（0–6 级）、通行记分与耗时</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-fst-mlmt">＋ 登记 FST / MLMT 评估</button></div>' +
      '<ul class="list">' + (fms.map(function (f) {
        return '<li><div><strong>' + esc(f.examinedOn) + ' · 白光 FST ' + fmtNum(f.fstWhiteDb, 1) + ' dB · 蓝光 FST ' + fmtNum(f.fstBlueDb, 1) + ' dB · 红光 FST ' + fmtNum(f.fstRedDb, 1) + ' dB ｜ MLMT 照度 ' + esc(f.mlmtMobilityLuxGrade != null ? f.mlmtMobilityLuxGrade + ' 级' : '—') + '（得分 ' + fmtNum(f.mlmtPassingScore, 1) + ' 分 · ' + fmtNum(f.mlmtNavTimeSec, 0) + ' 秒）</strong>' +
          '<p class="item-body">检查条件与报告原文：' + esc(f.reliabilityNote || '—') + '</p>' +
          '<small>瞳孔光反应：' + esc(f.pupilLightReflexGrade != null ? f.pupilLightReflexGrade + ' 级' : '—') + ' · 协议：' + esc(f.protocolGroup || '') + ' · 下次复查：' + esc(f.nextDueNote || '—') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无 FST 与 MLMT 评估记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供家长在遗传眼病多学科复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.LcaTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>Leber 先天性黑矇（LCA / EOSRD）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段（基因型 RPE65 / CEP290 / GUCY2D 等）；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="基因型与研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 LCA 研究方向</option>' +
          '<option value="lca_rpe65_subretinal"' + (state.trialPrefs.subtype === 'lca_rpe65_subretinal' ? ' selected' : '') + '>RPE65（LCA2）视网膜下基因治疗与随访</option>' +
          '<option value="lca_cep290_splicing_crispr"' + (state.trialPrefs.subtype === 'lca_cep290_splicing_crispr' ? ' selected' : '') + '>CEP290（LCA10）剪接调节 ASO / CRISPR 编辑</option>' +
          '<option value="lca_gucy2d_gene"' + (state.trialPrefs.subtype === 'lca_gucy2d_gene' ? ' selected' : '') + '>GUCY2D（LCA1）视网膜下基因递送</option>' +
          '<option value="lca_natural_rehab"' + (state.trialPrefs.subtype === 'lca_natural_rehab' ? ' selected' : '') + '>LCA/EOSRD 自然史与低视力盲文康复队列</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / RPE65 / CEP290 / GUCY2D / Luxturna / FST…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长照处方抄录的围术期与日常护眼药物台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服/点眼药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与小儿眼底/遗传眼病/低视力康复团队联络备忘</h2><p>记录遗传眼病专病门诊、视觉电生理室、低视力康复中心与早期特教指导室</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机视功能报告与家长观察文本解析（候选核对入库）</h2><p>粘贴 FST 光刺激阈值、MLMT 移动迷宫、角膜地形图 Kmax 或揉眼频次文本，在本机抽取 LCA 核心指标候选（in_use=0），家长核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n白光FST阈值: -47.2 dB\nMLMT通行照度等级: 6 级\n每日揉眼按压频次: 0 次/日\n角膜地形图Kmax: 43.5 D"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心基因检测、ffERG 电生理、FST/MLMT 与出院小结原文摘录（' + reps.length + ' 份）</h2><p>RPE65/CEP290 基因报告、ISCEV 全视野 ERG、手持/频域 SD-OCT 与角膜地形图原文摘录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>代记家长私密感受与夜间照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条家长私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>小儿眼科、低视力康复与遗传咨询门诊待问清单（' + prep.length + ' 条）</h2><p>只提醒携带原件与待问问题，不判断恢复好坏；可一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增节点/问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问/待带') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.LCA_LIVE_API) {
      fetch((window.LCA_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿/患者随访档案（家长代记）',
        '<label class="fld"><span>患儿称呼/化名 *</span><input name="name" required placeholder="如：陈小曦"></label>' +
        '<label class="fld"><span>年龄（岁，婴幼儿可填小数如 1.5）</span><input name="ageYears" type="number" step="0.1" min="0" max="80" placeholder="如：1.5"></label>' +
        '<label class="fld"><span>致病基因与代记家长标签</span><input name="tag" placeholder="如：1岁6个月 · GUCY2D 变异（LCA1）· 妈妈代记"></label>' +
        '<label class="fld"><span>确诊或随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'lca-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建 Leber 先天性黑矇（LCA）家长代记随访档案', headline: v.name.trim() + ' 的本机家长代记档案，可陆续登记致病基因报告原文、ffERG/FST/MLMT、Franceschetti 揉眼征与盲文助视器记录。',
            anchorDate: v.anchorDate || today, anchorLabel: '首次建档随访起点', dashKeys: ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE'],
            lcaRecord: { specimenDate: v.anchorDate || today, geneSymbolText: v.tag || 'LCA 相关基因待补充' }, oculodigitalBehaviorLogs: [], treatments: [], labs: [], fstMlmtLogs: [], ffergScreenLogs: [], refractionCorneaLogs: [], lowVisionBrailleLogs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.LCA_LIVE_API) {
            fetch((window.LCA_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建随访档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记眼科检查或家长观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/观察数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段或测试工具（视力请注明 Teller/LEA/ETDRS）</span><input name="carePhase" placeholder="如：术后半年复查 / ETDRS灯箱"></label>' +
        '<label class="fld"><span>检查机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访复查', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-behavior') {
      openDialog('记一次 Franceschetti 揉眼征与畏光日常观察',
        '<label class="fld"><span>观察日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>Franceschetti 揉眼/按压眼球程度分级（0–4 级）*</span><select name="oculodigitalSignGrade">' +
          '<option value="0">0 级 · 无揉眼或按压行为</option>' +
          '<option value="1">1 级 · 睡前偶见轻揉</option>' +
          '<option value="2" selected>2 级 · 清醒手指按压，可被触觉玩具转移</option>' +
          '<option value="3">3 级 · 频繁指节/拳头按揉产生光幻视</option>' +
          '<option value="4">4 级 · 强迫性剧烈按压需戴防抓护具</option>' +
        '</select></label>' +
        '<label class="fld"><span>每日按揉眼球频次（次/日）</span><input name="oculodigitalDailyFreq" type="number" step="0.5" value="5"></label>' +
        '<label class="fld"><span>每周强光回避/畏光频次（次/周）</span><input name="photophobiaWeeklyFreq" type="number" step="1" value="4"></label>' +
        '<label class="fld"><span>每周弱光碰撞/绊倒频次（次/周）</span><input name="bumpTripWeeklyFreq" type="number" step="1" value="1"></label>' +
        '<label class="fld"><span>同期角膜地形图 Kmax（D，选填）</span><input name="cornealKmaxPairedD" type="number" step="0.1" placeholder="如：44.2"></label>' +
        '<label class="fld"><span>触觉玩具转移/遮光镜措施与场景备注</span><input name="sceneDetailNote" placeholder="如：递给六点盲文木块后停止按压"></label>',
        function (v) {
          var rec = {
            observedOn: v.observedOn || today,
            sceneKind: 'oculodigital_press',
            outcomeLabel: Number(v.oculodigitalSignGrade) <= 1 ? '0–1级 无/轻揉' : '触觉玩具转移',
            oculodigitalSignGrade: Number(v.oculodigitalSignGrade || 0),
            oculodigitalDailyFreq: v.oculodigitalDailyFreq !== '' ? Number(v.oculodigitalDailyFreq) : null,
            photophobiaWeeklyFreq: v.photophobiaWeeklyFreq !== '' ? Number(v.photophobiaWeeklyFreq) : null,
            bumpTripWeeklyFreq: v.bumpTripWeeklyFreq !== '' ? Number(v.bumpTripWeeklyFreq) : null,
            cornealKmaxPairedD: v.cornealKmaxPairedD !== '' ? Number(v.cornealKmaxPairedD) : null,
            protectionMeasureText: '触觉玩具占手 + 户外防眩遮光镜',
            sceneDetailNote: v.sceneDetailNote || '',
            recorderOrg: '家长代记'
          }
          persistRecord('oculodigital_behavior', rec, function (p) {
            p.oculodigitalBehaviorLogs = [rec].concat(p.oculodigitalBehaviorLogs || [])
            p.labs = (p.labs || []).concat([{ metricKey: 'OCULODIGITAL_SIGN_GRADE', date: rec.observedOn, value: rec.oculodigitalSignGrade, unit: '级', carePhase: '日常揉眼观察', method: '家长日常观察', org: '家长代记', note: rec.sceneDetailNote }])
          })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录 Luxturna 基因治疗、泼尼松递减或低视力康复事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>干预类别 *</span><select name="courseKind">' +
          '<option value="subretinal_gene_therapy">Luxturna 视网膜下基因治疗手术</option>' +
          '<option value="steroid_taper">围术期口服泼尼松阶梯递减</option>' +
          '<option value="low_vision_aid_fitting">电子/光学助视器与滤光镜适配</option>' +
          '<option value="braille_tactile_rehab">盲文六点触觉启蒙与揉眼占手干预</option>' +
          '<option value="cornea_refraction_care">高度远视配镜与角膜地形图随访</option>' +
          '<option value="other">其他随访事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：围术期泼尼松递减 / 4x电子助视器适配"></label>' +
        '<label class="fld"><span>医嘱或康复记录原文抄录</span><textarea name="regimenText" rows="2" placeholder="照处方/手术记录抄录（以医嘱为准，不换算剂量）"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（在用中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>执行依从率 (%)</span><input name="adherencePct" type="number" min="0" max="100" value="98"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, adherencePct: v.adherencePct !== '' ? Number(v.adherencePct) : null, statusText: v.endDate ? '已按医嘱完成' : '在用中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-fst-mlmt') {
      openDialog('登记 FST 全视野光刺激阈值与 MLMT 移动迷宫评估',
        '<label class="fld"><span>检查日期 *</span><input name="examinedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>白光 FST 阈值 (dB)</span><input name="fstWhiteDb" type="number" step="0.1" placeholder="如：-45.6"></label>' +
        '<label class="fld"><span>蓝光 FST 阈值 (dB)</span><input name="fstBlueDb" type="number" step="0.1" placeholder="如：-50.4"></label>' +
        '<label class="fld"><span>红光 FST 阈值 (dB)</span><input name="fstRedDb" type="number" step="0.1" placeholder="如：-24.0"></label>' +
        '<label class="fld"><span>MLMT 移动迷宫通行照度等级 (0–6 级)</span><input name="mlmtMobilityLuxGrade" type="number" min="0" max="6" value="6"></label>' +
        '<label class="fld"><span>MLMT 通行记分 (0–6 分)</span><input name="mlmtPassingScore" type="number" step="0.5" value="6"></label>' +
        '<label class="fld"><span>瞳孔对光反应分级 (0–3 级)</span><input name="pupilLightReflexGrade" type="number" min="0" max="3" value="3"></label>' +
        '<label class="fld"><span>报告原文说明</span><input name="reliabilityNote"></label>',
        function (v) {
          var rec = { examinedOn: v.examinedOn || today, protocolGroup: 'Espion-FST-DarkAdapted + MLMT', fstWhiteDb: v.fstWhiteDb !== '' ? Number(v.fstWhiteDb) : null, fstBlueDb: v.fstBlueDb !== '' ? Number(v.fstBlueDb) : null, fstRedDb: v.fstRedDb !== '' ? Number(v.fstRedDb) : null, mlmtMobilityLuxGrade: v.mlmtMobilityLuxGrade !== '' ? Number(v.mlmtMobilityLuxGrade) : null, mlmtPassingScore: v.mlmtPassingScore !== '' ? Number(v.mlmtPassingScore) : null, pupilLightReflexGrade: v.pupilLightReflexGrade !== '' ? Number(v.pupilLightReflexGrade) : null, reliabilityNote: v.reliabilityNote || '', org: '视功能评估室' }
          persistRecord('fst_mlmt', rec, function (p) { p.fstMlmtLogs = [rec].concat(p.fstMlmtLogs || []) })
        })
      return
    }

    if (act === 'add-fferg') {
      openDialog('登记 ISCEV 全视野 ERG（ffERG）与黄斑 OCT 报告',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>镇静/配合协议 *</span><input name="sedationProtocol" value="ISCEV 全视野 ERG + 频域黄斑 OCT" required></label>' +
        '<label class="fld"><span>暗适应 0.01 b 波振幅 (μV)</span><input name="da001BAmpUv" type="number" step="0.1"></label>' +
        '<label class="fld"><span>暗适应 3.0 b 波振幅 (μV)</span><input name="da30BAmpUv" type="number" step="0.1"></label>' +
        '<label class="fld"><span>明适应 3.0 b 波振幅 (μV)</span><input name="la30BAmpUv" type="number" step="0.1"></label>' +
        '<label class="fld"><span>ffERG 波形报告原文</span><input name="ergWaveformNote"></label>' +
        '<label class="fld"><span>黄斑 OCT 外核层 (ONL) 报告原文</span><input name="octFovealNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, sedationProtocol: v.sedationProtocol, da001BAmpUv: v.da001BAmpUv !== '' ? Number(v.da001BAmpUv) : null, da30BAmpUv: v.da30BAmpUv !== '' ? Number(v.da30BAmpUv) : null, la30BAmpUv: v.la30BAmpUv !== '' ? Number(v.la30BAmpUv) : null, ergWaveformNote: v.ergWaveformNote || '', octFovealNote: v.octFovealNote || '', org: '视觉电生理室' }
          persistRecord('fferg_screen', rec, function (p) { p.ffergScreenLogs = [rec].concat(p.ffergScreenLogs || []) })
        })
      return
    }

    if (act === 'add-refraction') {
      openDialog('登记散瞳验光（等效球镜 SE）与角膜地形图 Kmax',
        '<label class="fld"><span>测量日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>右眼等效球镜 SE (D)</span><input name="seOdD" type="number" step="0.25" value="4.50"></label>' +
        '<label class="fld"><span>左眼等效球镜 SE (D)</span><input name="seOsD" type="number" step="0.25" value="4.75"></label>' +
        '<label class="fld"><span>角膜地形图 Kmax (D)</span><input name="cornealKmaxD" type="number" step="0.1" value="43.5"></label>' +
        '<label class="fld"><span>眼压 IOP (mmHg)</span><input name="iopMmhg" type="number" step="0.1" value="15.0"></label>' +
        '<label class="fld"><span>视力工具可比组名称</span><input name="vaToolLabel" value="ETDRS 4m 灯箱（独立可比组）"></label>' +
        '<label class="fld"><span>最佳矫正视力 (logMAR)</span><input name="vaLogmarBest" type="number" step="0.01" value="0.80"></label>',
        function (v) {
          var rec = { measuredOn: v.measuredOn || today, cycloplegiaMethod: '散瞳验光 + 角膜地形图', seOdD: v.seOdD !== '' ? Number(v.seOdD) : null, seOsD: v.seOsD !== '' ? Number(v.seOsD) : null, cornealKmaxD: v.cornealKmaxD !== '' ? Number(v.cornealKmaxD) : null, iopMmhg: v.iopMmhg !== '' ? Number(v.iopMmhg) : null, vaToolLabel: v.vaToolLabel || '', vaLogmarBest: v.vaLogmarBest !== '' ? Number(v.vaLogmarBest) : null, org: '视光门诊' }
          persistRecord('refraction_cornea', rec, function (p) { p.refractionCorneaLogs = [rec].concat(p.refractionCorneaLogs || []) })
        })
      return
    }

    if (act === 'add-braille-aid') {
      openDialog('登记低视力助视器、盲文触觉启蒙或定向行走训练',
        '<label class="fld"><span>记录日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>辅具或训练名称 *</span><input name="aidName" required placeholder="如：4x便携电子助视器 / 六点盲文启蒙板"></label>' +
        '<label class="fld"><span>使用场景</span><input name="useScene" placeholder="如：普通小学课堂 / 居家亲子触觉摸读"></label>' +
        '<label class="fld"><span>助视器日均使用时长 (小时/天)</span><input name="dailyUseHours" type="number" step="0.5" value="2.5"></label>' +
        '<label class="fld"><span>盲文点字/触觉训练时长 (分钟/天)</span><input name="brailleStudyMinDay" type="number" step="5" value="20"></label>' +
        '<label class="fld"><span>定向行走周训练频次 (次/周)</span><input name="omSessionsWeek" type="number" step="1" value="2"></label>' +
        '<label class="fld"><span>使用感受与学校合理便利自述</span><input name="effectSelfNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, aidCategory: 'electronic', aidName: v.aidName.trim(), useScene: v.useScene || '', dailyUseHours: v.dailyUseHours !== '' ? Number(v.dailyUseHours) : null, brailleStudyMinDay: v.brailleStudyMinDay !== '' ? Number(v.brailleStudyMinDay) : null, omSessionsWeek: v.omSessionsWeek !== '' ? Number(v.omSessionsWeek) : null, effectSelfNote: v.effectSelfNote || '', active: true, org: '家长代记' }
          persistRecord('low_vision_braille', rec, function (p) { p.lowVisionBrailleLogs = [rec].concat(p.lowVisionBrailleLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增随访节点或门诊待问问题',
        '<label class="fld"><span>条目类型</span><select name="itemKind"><option value="question">待问眼科/低视力医生问题</option><option value="genetic_question">待问遗传咨询问题</option><option value="checklist">复诊携带材料清单</option></select></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊携带材料提醒或想问医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：FST/MLMT复查 / 揉眼征与角膜Kmax"></label>',
        function (v) {
          var rec = { kind: v.itemKind || 'question', itemKind: v.itemKind || 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：夜间陪伴或融合教育沟通心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在用药物/滴眼液',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="如：醋酸泼尼松片 / 玻璃酸钠滴眼液"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：每日按处方医嘱执行（以处方为准）"></label>' +
        '<label class="fld"><span>开具科室/备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_FST光阈值与手持OCT报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与遗传眼病/康复门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿眼底与遗传眼病专病门诊"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.LCA_LIVE_API) {
            fetch((window.LCA_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出 Leber 先天性黑矇核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && state.sel.length >= 4) { t.checked = false; showToast('一图秀最多同时叠加 4 项指标，请先取消一项'); return }
        if (!t.checked && state.sel.length <= 1) { t.checked = true; showToast('至少保留 1 项指标'); return }
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.LCA_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.LCA_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.LCA_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.LCA_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[lcapal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.LCA_APP) {
      window.LCA_APP.state.trialRecords = t.records
      if (t.total) window.LCA_APP.state.trialSnapshotTotal = t.total
      if (window.LCA_APP.state.page === 'trials') window.LCA_APP.render()
    }
  }).catch(function () {})
})()
