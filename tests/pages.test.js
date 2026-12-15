const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const versionAssets = require('../.github/prepare-pages')
const html = fs.readFileSync('index.html','utf8')

test('every patch changes the local asset URLs and preserves script order',()=>{
  for (const tag of ['v1.0.2','v1.0.3']) {
    const page = versionAssets(html,tag)
    const urls = [...page.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1])
    assert.deepEqual(urls, ['favicon.svg','console.css','art.js','main.js','synth.js','game.js']
      .map(file=>file+'?v='+tag.slice(1)))
    assert.equal(page.replaceAll('?v='+tag.slice(1),''),html)
  }
})
test('leaves external URLs alone and rejects missing versions',()=>{
  const external = '<script src="https://example.org/demo.js"></script>'
  assert.equal(versionAssets(external,'v2.0.0'), external)
  assert.throws(()=>versionAssets(html,''), /release tag/)
})
