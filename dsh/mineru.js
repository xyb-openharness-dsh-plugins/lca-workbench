/**
 * MinerU 六部件（Leber 先天性黑矇 · 小明眸宝 LcaPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 家长/患者核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.lca-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'VA_LOGMAR_BEST', names: ['最佳矫正视力', '最佳视力', 'BCVA', 'VA_LOGMAR_BEST'] },
  { code: 'PUPIL_LIGHT_REFLEX_GRADE', names: ['瞳孔对光反应分级', '瞳孔光反射分级', 'PUPIL_LIGHT_REFLEX_GRADE'] },
  { code: 'NYSTAGMUS_INTENSITY_GRADE', names: ['眼球震颤强度分级', '眼球震颤分级', 'NYSTAGMUS_INTENSITY_GRADE'] },
  { code: 'CONTRAST_SENSITIVITY_LOG', names: ['对比敏感度', 'CONTRAST_SENSITIVITY_LOG'] },
  { code: 'FST_WHITE_SENSITIVITY_DB', names: ['白光FST光刺激阈值', '白光FST阈值', 'FST白光', 'FST_WHITE_SENSITIVITY_DB'] },
  { code: 'FST_BLUE_SENSITIVITY_DB', names: ['蓝光FST光刺激阈值', '蓝光FST阈值', 'FST蓝光', 'FST_BLUE_SENSITIVITY_DB'] },
  { code: 'FST_RED_SENSITIVITY_DB', names: ['红光FST光刺激阈值', '红光FST阈值', 'FST红光', 'FST_RED_SENSITIVITY_DB'] },
  { code: 'MLMT_MOBILITY_LUX_GRADE', names: ['MLMT通行照度等级', '移动迷宫照度分级', 'MLMT_MOBILITY_LUX_GRADE'] },
  { code: 'MLMT_PASSING_SCORE', names: ['MLMT通行得分', '移动迷宫通行分', 'MLMT_PASSING_SCORE'] },
  { code: 'MLMT_NAV_TIME_SEC', names: ['MLMT迷宫穿行耗时', '迷宫穿行耗时', 'MLMT_NAV_TIME_SEC'] },
  { code: 'FFERG_DA001_B_AMP_UV', names: ['暗适应0.01 b波振幅', 'ffERG暗适应0.01', 'FFERG_DA001_B_AMP_UV'] },
  { code: 'FFERG_DA30_B_AMP_UV', names: ['暗适应3.0 b波振幅', 'ffERG暗适应3.0', 'FFERG_DA30_B_AMP_UV'] },
  { code: 'FFERG_LA30_B_AMP_UV', names: ['明适应3.0 b波振幅', 'ffERG明适应3.0', 'FFERG_LA30_B_AMP_UV'] },
  { code: 'FFERG_FLICKER_30HZ_AMP_UV', names: ['30Hz闪烁光振幅', 'ffERG 30Hz闪烁', 'FFERG_FLICKER_30HZ_AMP_UV'] },
  { code: 'PREDNISONE_DOSE_MG', names: ['口服泼尼松日剂量', '泼尼松剂量', 'PREDNISONE_DOSE_MG'] },
  { code: 'STEROID_TAPER_COMPLIANCE_PCT', names: ['激素递减依从率', 'STEROID_TAPER_COMPLIANCE_PCT'] },
  { code: 'IOP_INTRAOCULAR_PRESSURE_MMHG', names: ['眼压', 'IOP', 'IOP_INTRAOCULAR_PRESSURE_MMHG'] },
  { code: 'RETINAL_ATTACHMENT_GRADE', names: ['视网膜平伏级别', 'RETINAL_ATTACHMENT_GRADE'] },
  { code: 'OCULODIGITAL_SIGN_GRADE', names: ['Franceschetti揉眼分级', '揉眼征分级', 'OCULODIGITAL_SIGN_GRADE'] },
  { code: 'OCULODIGITAL_DAILY_FREQ', names: ['每日揉眼按压频次', '揉眼频次', 'OCULODIGITAL_DAILY_FREQ'] },
  { code: 'PHOTOPHOBIA_WEEKLY_FREQ', names: ['畏光回避频次', '每周畏光频次', 'PHOTOPHOBIA_WEEKLY_FREQ'] },
  { code: 'BUMP_TRIP_WEEKLY_FREQ', names: ['碰撞绊倒频次', '每周碰撞频次', 'BUMP_TRIP_WEEKLY_FREQ'] },
  { code: 'SPHERICAL_EQUIVALENT_OD_D', names: ['右眼等效球镜', '右眼SE', 'SPHERICAL_EQUIVALENT_OD_D'] },
  { code: 'SPHERICAL_EQUIVALENT_OS_D', names: ['左眼等效球镜', '左眼SE', 'SPHERICAL_EQUIVALENT_OS_D'] },
  { code: 'CORNEAL_K_MAX_D', names: ['角膜地形图Kmax', '角膜Kmax', 'CORNEAL_K_MAX_D'] },
  { code: 'LOW_VISION_AID_HOURS_DAY', names: ['助视器日均使用时长', 'LOW_VISION_AID_HOURS_DAY'] },
  { code: 'BRAILLE_TACTILE_STUDY_MIN_DAY', names: ['盲文触觉训练时长', 'BRAILLE_TACTILE_STUDY_MIN_DAY'] },
  { code: 'ORIENTATION_MOBILITY_SESSIONS_WEEK', names: ['定向行走周训练频次', 'ORIENTATION_MOBILITY_SESSIONS_WEEK'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
