import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（林小朗/周小瞳）、建档、新增 LCA 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    const dotKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key).sort()
    assert.deepEqual(dotKeys, ['MLMT_MOBILITY_LUX_GRADE', 'OCULODIGITAL_SIGN_GRADE', 'PUPIL_LIGHT_REFLEX_GRADE'])
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '林小朗')
    assert.equal(boot.profiles[1].name, '周小瞳')
    assert.ok(boot.profiles[0].lcaRecord.geneSymbolText.includes('RPE65'))
    assert.ok(boot.profiles[1].lcaRecord.variantVerbatimText.includes('c.2991+1655A>G'))

    const created = createSubject(db, { name: '陈小曦', ageYears: 1.5, tag: '1岁6个月 · 女 · GUCY2D 变异 · 妈妈代记', geneSymbolText: 'GUCY2D (LCA1)', variantVerbatimText: 'c.2302C>T' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'FST_WHITE_SENSITIVITY_DB', value: -18.5, unit: 'dB' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'braille_tactile_rehab', title: '盲文六点启蒙点卡', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'oculodigital_behavior', profileKey: created.profileKey, payload: { sceneKind: 'oculodigital_press', outcomeLabel: '玩具可转移', oculodigitalSignGrade: 2, oculodigitalDailyFreq: 5.0 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '示例眼科临床中心', dept: '小儿眼底与遗传眼病专病门诊' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
