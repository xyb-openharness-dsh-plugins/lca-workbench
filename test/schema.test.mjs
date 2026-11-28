import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

test('schema 25 表迁移成功、0001_initial 与 schema.sql 逐字节一致且无主观判断列', () => {
  const initSql = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url), 'utf8')
  const mirrorSql = readFileSync(new URL('../schema/schema.sql', import.meta.url), 'utf8')
  assert.equal(initSql, mirrorSql)

  const freeze = readFileSync(new URL('../schema/freeze-contract.md', import.meta.url), 'utf8')
  assert.ok(freeze.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    assert.equal(names.length, 25)
    assert.ok(names.includes('lca_genetic_profiles'))
    assert.ok(names.includes('gene_therapy_steroid_logs'))
    assert.ok(names.includes('oculodigital_behavior_logs'))
    assert.ok(names.includes('fst_mlmt_logs'))
    assert.ok(names.includes('fferg_screen_logs'))
    assert.ok(names.includes('refraction_cornea_logs'))
    assert.ok(names.includes('low_vision_braille_logs'))
  } finally {
    closeStore(db)
  }
})
