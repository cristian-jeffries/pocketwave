const test = require('node:test')
const assert = require('node:assert/strict')
const validate = require('../.github/patch-notes')
const heading = '# Pocketwave CJ-01\n\n'
const old = '## Patch 1.2.3 — December 14, 2026\n\nThe sky changed.\n\n- Updated the sky.\n'
const body = 'The title fades in.\n\n### Design\n\n- Added a fade.'
const entry = '## Patch 1.2.4 — Title screen fade — December 15, 2026\n\n'+body
const check = (text,history=old) => validate(heading+old, heading+text+'\n\n'+history,
  new Date('2026-12-16T02:00:00Z'))

test('accepts one increment, uses Phoenix time and returns matching release text',()=>{
  assert.deepEqual(check(entry), {tag:'v1.2.4',title:'Patch 1.2.4 — Title screen fade — December 15, 2026',body})
  for(const next of ['1.3.0','2.0.0']) assert.equal(check(entry.replace('1.2.4',next)).tag,'v'+next)
})
test('rejects missing notes, rewritten history and multiple new entries',()=>{
  assert.throws(()=>validate(heading+old,heading+old),/Missing/)
  assert.throws(()=>check(entry,old.replace('sky','sun')),/unchanged/)
  assert.throws(()=>check(entry+'\n\n'+entry),/exactly one/)
})
test('rejects skipped or repeated versions, invalid dates and malformed notes',()=>{
  for(const next of ['1.2.3','1.2.5','1.3.1','2.1.0']) assert.throws(()=>check(entry.replace('1.2.4',next)),/next version/)
  assert.throws(()=>check(entry.replace('15,','16,')),/Phoenix/)
  assert.throws(()=>check(entry.replace('The title fades in.', 'A. B. C. D.')),/paragraph/)
  assert.throws(()=>check(entry.replace('Added','Changed')),/bullet/)
  assert.throws(()=>check(entry+'\n- Added a fade.'),/Repeated/)
  assert.throws(()=>check(entry+'\n- Updated the sky.'),/Repeated/)
})

test('requires a short title and accepts previously titled history',()=>{
  for(const title of ['', ' ', 'A'.repeat(61), 'Title.', 'One — Two']){
    assert.throws(()=>check(entry.replace('Title screen fade',title)),/short title/)
  }
  assert.throws(()=>check(entry.replace('Title screen fade — ','')),/short title/)
  const before = heading+entry+'\n\n'+old
  const next = entry.replace('1.2.4','1.2.5').replace('Added a fade','Improved the fade')
  assert.equal(validate(before,heading+next+'\n\n'+before.slice(heading.length),
    new Date('2026-12-15T19:00:00Z')).tag,'v1.2.5')
})

test('requires nonempty approved categories in order and rejects repeats across sections',()=>{
  const names = ['Interface','Controls','Design','Accessibility','Audio','Content','Performance','Maintenance']
  const all = names.map(name=>'### '+name+'\n\n- Updated the '+name.toLowerCase()+'.').join('\n\n')
  assert.ok(check(entry.split('###')[0]+all).body.endsWith(all))
  for(const name of ['Loading Screen','design','Design','Controls']){
    assert.throws(()=>check(entry+'\n\n### '+name+'\n\n- Added a switch.'),/category/)
  }
  assert.throws(()=>check(entry.replace('### Design\n\n','')),/category/)
  assert.throws(()=>check(entry+'\n\n### Audio'),/category/)
  assert.throws(()=>check(entry+'\n\n### Audio\n\n- Added a fade.'),/Repeated/)
})

test('every archived release uses the current title and category format',()=>{
  const notes = require('node:fs').readFileSync(require.resolve('../CHANGELOG.md'),'utf8')
  const entries = notes.slice(heading.length).trimEnd().split(/\n\n(?=## Patch )/)
  // A predecessor for the initial 1.0.0 release lets us check it the same way.
  let history = '## Patch 0.0.0 — December 14, 2026\n'
  for(const patch of entries.reverse()){
    const published = patch.split('\n')[0].split(' — ').at(-1)
    const updated = patch+'\n\n'+history
    validate(heading+history,heading+updated,new Date(published+' 12:00:00 GMT-0700'))
    history = updated
  }
})
