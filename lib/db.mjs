/**
 * 小明眸宝 LcaPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与林小朗/周小瞳演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'lca_genetic_profiles', 'gene_therapy_steroid_logs', 'oculodigital_behavior_logs',
  'fst_mlmt_logs', 'fferg_screen_logs', 'refraction_cornea_logs',
  'low_vision_braille_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'visual_function', title: '1. 视力与视觉功能评估（跨工具拆可比组）' },
  { key: 'fst_retinal_sensitivity', title: '2. FST 全视野光刺激阈值（暗适应 dB）' },
  { key: 'mlmt_mobility_test', title: '3. MLMT 多亮度移动迷宫（通行照度与得分）' },
  { key: 'fferg_electrophysiology', title: '4. ffERG 全视野视网膜电生理（ISCEV 标准）' },
  { key: 'gene_therapy_steroid', title: '5. Luxturna 视网膜下基因治疗与激素递减' },
  { key: 'oculodigital_behavior', title: '6. Franceschetti 揉眼征与视觉行为（表达面）' },
  { key: 'refraction_anterior_segment', title: '7. 屈光发育（高度远视 SE）与角膜 Kmax' },
  { key: 'low_vision_braille_rehab', title: '8. 低视力康复、盲文触觉与定向行走' },
  { key: 'caregiver_support_family', title: '9. 家长照护负荷与家系遗传咨询' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO lca_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text,
       spectrum_band_text, family_carrier_summary, counseling_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTherapy = db.prepare(`INSERT INTO gene_therapy_steroid_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       prednisone_dose_mg, iop_paired_mmhg, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insBehavior = db.prepare(`INSERT INTO oculodigital_behavior_logs
      (profile_key, observed_on, scene_kind, outcome_label, oculodigital_sign_grade,
       oculodigital_daily_freq, photophobia_weekly_freq, bump_trip_weekly_freq, corneal_kmax_paired_d,
       protection_measure_text, scene_detail_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insFstMlmt = db.prepare(`INSERT INTO fst_mlmt_logs
      (profile_key, examined_on, protocol_group, fst_white_db, fst_blue_db, fst_red_db,
       mlmt_mobility_lux_grade, mlmt_passing_score, mlmt_nav_time_sec, pupil_light_reflex_grade,
       reliability_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insFferg = db.prepare(`INSERT INTO fferg_screen_logs
      (profile_key, screened_on, sedation_protocol, da001_b_amp_uv, da30_b_amp_uv, la30_b_amp_uv,
       flicker_30hz_amp_uv, erg_waveform_note, oct_foveal_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insRefr = db.prepare(`INSERT INTO refraction_cornea_logs
      (profile_key, measured_on, cycloplegia_method, se_od_d, se_os_d, corneal_kmax_d,
       iop_mmhg, va_logmar_best, va_tool_label, anterior_segment_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insBraille = db.prepare(`INSERT INTO low_vision_braille_logs
      (profile_key, logged_on, aid_category, aid_name, use_scene, daily_use_hours,
       braille_study_min_day, om_sessions_week, effect_self_note, active_flag, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.lcaRecord && p.lcaRecord.geneSymbolText) {
        const gp = p.lcaRecord
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || '', gp.variantVerbatimText || '',
          gp.inheritanceOriginText ?? null, gp.spectrumBandText ?? null, gp.familyCarrierSummary ?? null,
          gp.counselingProxyText ?? null, gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'lca_subtype_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const sc of p.oculodigitalBehaviorLogs || []) {
        insBehavior.run(
          p.id, sc.observedOn, sc.sceneKind || 'oculodigital_press', sc.outcomeLabel || '玩具可转移',
          sc.oculodigitalSignGrade ?? null, sc.oculodigitalDailyFreq ?? null,
          sc.photophobiaWeeklyFreq ?? null, sc.bumpTripWeeklyFreq ?? null, sc.cornealKmaxPairedD ?? null,
          sc.protectionMeasureText ?? null, sc.sceneDetailNote ?? null,
          sc.recorderOrg ?? null, sc.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTherapy.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.prednisoneDoseMg ?? null, t.iopPairedMmhg ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const fm of p.fstMlmtLogs || []) {
        insFstMlmt.run(
          p.id, fm.examinedOn, fm.protocolGroup || 'Espion-FST-DarkAdapted + MLMT', fm.fstWhiteDb ?? null,
          fm.fstBlueDb ?? null, fm.fstRedDb ?? null, fm.mlmtMobilityLuxGrade ?? null,
          fm.mlmtPassingScore ?? null, fm.mlmtNavTimeSec ?? null, fm.pupilLightReflexGrade ?? null,
          fm.reliabilityNote ?? null, fm.nextDueNote ?? null, fm.org ?? null, fm.note ?? null, fm.private ? 1 : 0,
        )
      }
      for (const eg of p.ffergScreenLogs || []) {
        insFferg.run(
          p.id, eg.screenedOn, eg.sedationProtocol || 'ISCEV 全视野 ERG', eg.da001BAmpUv ?? null,
          eg.da30BAmpUv ?? null, eg.la30BAmpUv ?? null, eg.flicker30hzAmpUv ?? null,
          eg.ergWaveformNote ?? null, eg.octFovealNote ?? null,
          eg.nextDueNote ?? null, eg.org ?? null, eg.note ?? null, eg.private ? 1 : 0,
        )
      }
      for (const rc of p.refractionCorneaLogs || []) {
        insRefr.run(
          p.id, rc.measuredOn, rc.cycloplegiaMethod || '睫状肌麻痹验光 + 角膜地形图', rc.seOdD ?? null,
          rc.seOsD ?? null, rc.cornealKmaxD ?? null, rc.iopMmhg ?? null,
          rc.vaLogmarBest ?? null, rc.vaToolLabel ?? null, rc.anteriorSegmentNote ?? null,
          rc.org ?? null, rc.note ?? null, rc.private ? 1 : 0,
        )
      }
      for (const aid of p.lowVisionBrailleLogs || []) {
        insBraille.run(
          p.id, aid.loggedOn, aid.aidCategory || 'electronic', aid.aidName,
          aid.useScene ?? null, aid.dailyUseHours ?? null,
          aid.brailleStudyMinDay ?? null, aid.omSessionsWeek ?? null,
          aid.effectSelfNote ?? null, aid.active === false ? 0 : 1,
          aid.org ?? null, aid.note ?? null, aid.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM lca_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'lca_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const lcaRecord = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    variantVerbatimText: genRow.variant_verbatim_text,
    inheritanceOriginText: genRow.inheritance_origin_text,
    spectrumBandText: genRow.spectrum_band_text,
    familyCarrierSummary: genRow.family_carrier_summary,
    counselingProxyText: genRow.counseling_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.gene_symbol_text || '',
  } : null

  const oculodigitalBehaviorLogs = db.prepare('SELECT * FROM oculodigital_behavior_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    sceneKind: r.scene_kind,
    outcomeLabel: r.outcome_label,
    oculodigitalSignGrade: r.oculodigital_sign_grade,
    oculodigitalDailyFreq: r.oculodigital_daily_freq,
    photophobiaWeeklyFreq: r.photophobia_weekly_freq,
    bumpTripWeeklyFreq: r.bump_trip_weekly_freq,
    cornealKmaxPairedD: r.corneal_kmax_paired_d,
    protectionMeasureText: r.protection_measure_text,
    sceneDetailNote: r.scene_detail_note,
    recorderOrg: r.recorder_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM gene_therapy_steroid_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    prednisoneDoseMg: r.prednisone_dose_mg,
    iopPairedMmhg: r.iop_paired_mmhg,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const fstMlmtLogs = db.prepare('SELECT * FROM fst_mlmt_logs WHERE profile_key = ? ORDER BY examined_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    examinedOn: r.examined_on,
    protocolGroup: r.protocol_group,
    fstWhiteDb: r.fst_white_db,
    fstBlueDb: r.fst_blue_db,
    fstRedDb: r.fst_red_db,
    mlmtMobilityLuxGrade: r.mlmt_mobility_lux_grade,
    mlmtPassingScore: r.mlmt_passing_score,
    mlmtNavTimeSec: r.mlmt_nav_time_sec,
    pupilLightReflexGrade: r.pupil_light_reflex_grade,
    reliabilityNote: r.reliability_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const ffergScreenLogs = db.prepare('SELECT * FROM fferg_screen_logs WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    sedationProtocol: r.sedation_protocol,
    da001BAmpUv: r.da001_b_amp_uv,
    da30BAmpUv: r.da30_b_amp_uv,
    la30BAmpUv: r.la30_b_amp_uv,
    flicker30hzAmpUv: r.flicker_30hz_amp_uv,
    ergWaveformNote: r.erg_waveform_note,
    octFovealNote: r.oct_foveal_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const refractionCorneaLogs = db.prepare('SELECT * FROM refraction_cornea_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    cycloplegiaMethod: r.cycloplegia_method,
    seOdD: r.se_od_d,
    seOsD: r.se_os_d,
    cornealKmaxD: r.corneal_kmax_d,
    iopMmhg: r.iop_mmhg,
    vaLogmarBest: r.va_logmar_best,
    vaToolLabel: r.va_tool_label,
    anteriorSegmentNote: r.anterior_segment_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const lowVisionBrailleLogs = db.prepare('SELECT * FROM low_vision_braille_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    aidCategory: r.aid_category,
    aidName: r.aid_name,
    useScene: r.use_scene,
    dailyUseHours: r.daily_use_hours,
    brailleStudyMinDay: r.braille_study_min_day,
    omSessionsWeek: r.om_sessions_week,
    effectSelfNote: r.effect_self_note,
    active: Boolean(r.active_flag),
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE']),
    isDemo: Boolean(s.is_demo),
    lcaRecord,
    oculodigitalBehaviorLogs,
    treatments,
    labs,
    fstMlmtLogs,
    ffergScreenLogs,
    refractionCorneaLogs,
    lowVisionBrailleLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('随访档案称呼不能为空')
  const key = String(input.profileKey || ('lca-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建 Leber 先天性黑矇（LCA）家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机随访档案，可陆续登记 RPE65/CEP290/GUCY2D 等基因报告原文、ffERG/FST/MLMT 测试、Franceschetti 揉眼与畏光行为观察及低视力盲文辅具使用记录。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['MLMT_MOBILITY_LUX_GRADE', 'FST_WHITE_SENSITIVITY_DB', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneSymbolText || input.variantVerbatimText || input.familyCarrierSummary) {
    db.prepare(`INSERT INTO lca_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text, family_carrier_summary, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'LCA 相关基因待补充'), String(input.variantVerbatimText || '待补充基因报告原文'), input.inheritanceOriginText ?? null, input.familyCarrierSummary ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访复查',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'gene_therapy_steroid') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('基因治疗/激素递减或康复事件名称不能为空')
    const info = db.prepare(`INSERT INTO gene_therapy_steroid_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, prednisone_dose_mg, iop_paired_mmhg, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.prednisoneDoseMg != null && p.prednisoneDoseMg !== '' ? Number(p.prednisoneDoseMg) : null,
        p.iopPairedMmhg != null && p.iopPairedMmhg !== '' ? Number(p.iopPairedMmhg) : null,
        p.statusText || '在用中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'oculodigital_behavior') {
    const info = db.prepare(`INSERT INTO oculodigital_behavior_logs
      (profile_key, observed_on, scene_kind, outcome_label, oculodigital_sign_grade, oculodigital_daily_freq, photophobia_weekly_freq, bump_trip_weekly_freq, corneal_kmax_paired_d, protection_measure_text, scene_detail_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.observedOn || today, p.sceneKind || 'oculodigital_press', p.outcomeLabel || '玩具可转移',
        p.oculodigitalSignGrade != null && p.oculodigitalSignGrade !== '' ? Number(p.oculodigitalSignGrade) : null,
        p.oculodigitalDailyFreq != null && p.oculodigitalDailyFreq !== '' ? Number(p.oculodigitalDailyFreq) : null,
        p.photophobiaWeeklyFreq != null && p.photophobiaWeeklyFreq !== '' ? Number(p.photophobiaWeeklyFreq) : null,
        p.bumpTripWeeklyFreq != null && p.bumpTripWeeklyFreq !== '' ? Number(p.bumpTripWeeklyFreq) : null,
        p.cornealKmaxPairedD != null && p.cornealKmaxPairedD !== '' ? Number(p.cornealKmaxPairedD) : null,
        p.protectionMeasureText ?? null, p.sceneDetailNote ?? null, p.recorderOrg || '家长代记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'fst_mlmt') {
    const info = db.prepare(`INSERT INTO fst_mlmt_logs
      (profile_key, examined_on, protocol_group, fst_white_db, fst_blue_db, fst_red_db, mlmt_mobility_lux_grade, mlmt_passing_score, mlmt_nav_time_sec, pupil_light_reflex_grade, reliability_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.examinedOn || today, p.protocolGroup || 'Espion-FST-DarkAdapted + MLMT',
        p.fstWhiteDb != null && p.fstWhiteDb !== '' ? Number(p.fstWhiteDb) : null,
        p.fstBlueDb != null && p.fstBlueDb !== '' ? Number(p.fstBlueDb) : null,
        p.fstRedDb != null && p.fstRedDb !== '' ? Number(p.fstRedDb) : null,
        p.mlmtMobilityLuxGrade != null && p.mlmtMobilityLuxGrade !== '' ? Number(p.mlmtMobilityLuxGrade) : null,
        p.mlmtPassingScore != null && p.mlmtPassingScore !== '' ? Number(p.mlmtPassingScore) : null,
        p.mlmtNavTimeSec != null && p.mlmtNavTimeSec !== '' ? Number(p.mlmtNavTimeSec) : null,
        p.pupilLightReflexGrade != null && p.pupilLightReflexGrade !== '' ? Number(p.pupilLightReflexGrade) : null,
        p.reliabilityNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'fferg_screen') {
    const info = db.prepare(`INSERT INTO fferg_screen_logs
      (profile_key, screened_on, sedation_protocol, da001_b_amp_uv, da30_b_amp_uv, la30_b_amp_uv, flicker_30hz_amp_uv, erg_waveform_note, oct_foveal_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.sedationProtocol || 'ISCEV 全视野 ERG',
        p.da001BAmpUv != null && p.da001BAmpUv !== '' ? Number(p.da001BAmpUv) : null,
        p.da30BAmpUv != null && p.da30BAmpUv !== '' ? Number(p.da30BAmpUv) : null,
        p.la30BAmpUv != null && p.la30BAmpUv !== '' ? Number(p.la30BAmpUv) : null,
        p.flicker30hzAmpUv != null && p.flicker30hzAmpUv !== '' ? Number(p.flicker30hzAmpUv) : null,
        p.ergWaveformNote ?? null, p.octFovealNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'refraction_cornea') {
    const info = db.prepare(`INSERT INTO refraction_cornea_logs
      (profile_key, measured_on, cycloplegia_method, se_od_d, se_os_d, corneal_kmax_d, iop_mmhg, va_logmar_best, va_tool_label, anterior_segment_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.measuredOn || today, p.cycloplegiaMethod || '睫状肌麻痹验光 + 角膜地形图',
        p.seOdD != null && p.seOdD !== '' ? Number(p.seOdD) : null,
        p.seOsD != null && p.seOsD !== '' ? Number(p.seOsD) : null,
        p.cornealKmaxD != null && p.cornealKmaxD !== '' ? Number(p.cornealKmaxD) : null,
        p.iopMmhg != null && p.iopMmhg !== '' ? Number(p.iopMmhg) : null,
        p.vaLogmarBest != null && p.vaLogmarBest !== '' ? Number(p.vaLogmarBest) : null,
        p.vaToolLabel ?? null, p.anteriorSegmentNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'low_vision_braille') {
    const aidName = String(p.aidName || '').trim()
    if (!aidName) throw new Error('低视力辅具或盲文训练名称不能为空')
    const info = db.prepare(`INSERT INTO low_vision_braille_logs
      (profile_key, logged_on, aid_category, aid_name, use_scene, daily_use_hours, braille_study_min_day, om_sessions_week, effect_self_note, active_flag, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.aidCategory || 'electronic', aidName, p.useScene ?? null,
        p.dailyUseHours != null && p.dailyUseHours !== '' ? Number(p.dailyUseHours) : null,
        p.brailleStudyMinDay != null && p.brailleStudyMinDay !== '' ? Number(p.brailleStudyMinDay) : null,
        p.omSessionsWeek != null && p.omSessionsWeek !== '' ? Number(p.omSessionsWeek) : null,
        p.effectSelfNote ?? null, p.active === false ? 0 : 1,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物/滴眼液名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}
