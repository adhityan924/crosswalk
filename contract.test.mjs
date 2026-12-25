import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse,suggest,validate,csv} from './web/contract.mjs'
const data=parse(readFileSync('web/day.csv','utf8')),map=suggest(data.headers)
test('all daily rentals reconcile and round-trip',()=>{
  const r=validate(data,map)
  assert.equal(r.items.length,731)
  assert.equal(r.rejected,0)
  assert.equal(r.rides,3292679n)
  const clean=parse(csv(r.items,false))
  assert.equal(validate(clean,suggest(clean.headers)).rides,r.rides)
})
test('reject drift, recover by restoring the contract',()=>{
  assert.throws(()=>validate(data,[0,0,1,2]))
  assert.throws(()=>validate(data,[-1,1,2,3]))
  assert.equal(validate(data,[map[0],map[1],map[2],0]).rejected,731)
  assert.equal(suggest(['cnt','total'])[3],-1)
})
test('quoted commas, escaped quotes, line breaks, BOM and invalid CSV',()=>{
  assert.deepEqual(parse('\ufeffname,n\r\n"x, ""z""\ny",2').rows,[['x, "z"\ny','2']])
  for(const s of ['a,b\n"broken','a,a\n1,2','a,b\n"x"z,4',''])assert.throws(()=>parse(s))
})
test('quarantine both duplicate days, malformed counts, dates and short rows',()=>{
  const d=parse('date,casual,members,total\n2024-02-29,1,2,3\n2024-02-29,1,2,3\n2025-02-29,0,1,1\n2025-02-28,=1,1,2\n2025-03-01,1,2')
  const r=validate(d,suggest(d.headers))
  assert.equal(r.rejected,5)
  assert.match(csv(r.items,true),/"'=1"/)
  assert.equal(r.rides,0n)
})

import {series} from './web/series.mjs'
test('the daily peak links to its source even when sorted',()=>{
  const readings=series(validate(data,map).items.reverse())
  const peak=readings.reduce((a,b)=>a.value>b.value?a:b)
  assert.equal(peak.index,624)
  assert.equal(peak.value,8714)
  assert.equal(readings[6].avg,data.rows.slice(0,7).reduce((s,r)=>s+Number(r[map[3]]),0)/7)
})
test('rejected days break the seven-day window',()=>{
  const report=validate(data,map)
  report.items[6].errors.push('Counts do not balance')
  const readings=series(report.items)
  assert.equal(readings.length,730)
  assert.equal(readings[11].avg,undefined)
  assert.ok(readings[12].avg>0)
})
