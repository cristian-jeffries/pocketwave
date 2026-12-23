const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const versionAssets = require('../.github/prepare-pages')
const html = fs.readFileSync('handheld.html','utf8')

test('every patch changes the local asset URLs and preserves script order',()=>{
  for (const tag of ['v1.0.2','v1.0.3']) {
    const page = versionAssets(html,tag)
    const urls = [...page.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1])
    assert.deepEqual(urls, ['favicon.svg','console.css','chill-fishing.png','spacedorito.png','art.js','main.js','synth.js','game.js']
      .map(file=>file+'?v='+tag.slice(1)))
    assert.equal(page.replaceAll('?v='+tag.slice(1),''),html)
  }
})
test('leaves external URLs alone and rejects missing versions',()=>{
  const external = '<script src="https://example.org/demo.js"></script>'
  assert.equal(versionAssets(external,'v2.0.0'), external)
  assert.throws(()=>versionAssets(html,''), /release tag/)
})
test('Pages ships the patch archive and both versioned game thumbnails',t=>{
  const path = require('node:path')
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pocketwave-pages-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const output = path.join(root,'site')
  require('node:child_process').execFileSync(process.execPath,['.github/prepare-pages.js','v1.2.3',output])
  const read = file=>fs.readFileSync(path.join(output,file),'utf8')
  const page = read('handheld.html')
  const entry = read('index.html')
  for(const file of ['device/device.css','device/play.mjs','handheld.html']){
    assert.ok(entry.includes(file+'?v=1.2.3'))
    assert.ok(read(file).length)
  }
  assert.ok(read('device/play.mjs').includes("frame.src='handheld.html?v=1.2.3'"))
  for(const name of ['play','scene','reveal','model']){
    const source = read('device/'+name+'.mjs')
    for(const [,file,version] of source.matchAll(/from '\.\/([a-z]+\.mjs)([^']*)'/g)){
      assert.equal(version,'?v=1.2.3')
      assert.ok(read('device/'+file).length)
    }
  }
  assert.deepEqual(fs.readFileSync(path.join(output,'hardware.wav')),fs.readFileSync('hardware.wav'))
  assert.deepEqual(fs.readFileSync(path.join(output,'CHANGELOG.md')),fs.readFileSync('CHANGELOG.md'))
  for(const file of ['spacedorito.png','chill-fishing.png']){
    assert.ok(page.includes('src="'+file+'?v=1.2.3"'))
    assert.deepEqual(fs.readFileSync(path.join(output,file)),fs.readFileSync(file))
  }
})

test('handheld reader preserves every title, date, summary and categorized bullet',()=>{
  const source=fs.readFileSync(require.resolve('../main.js'),'utf8')
  const parse=require('node:vm').runInNewContext(source+'\nparsePatchNotes')
  const archive=fs.readFileSync('CHANGELOG.md','utf8')
  const notes=parse(archive)
  const entries=notes.map(({version,title,date,summary,sections})=>[
    '## Patch '+version+' — '+title+' — '+date,
    summary,
    ...sections.flatMap(({name,bullets})=>['### '+name,bullets.map(line=>'- '+line).join('\n')])
  ].join('\n\n'))
  assert.equal('# Pocketwave CJ-01\n\n'+entries.join('\n\n')+'\n',archive)
  assert.throws(()=>parse('<html>Not found</html>'),/Missing patch notes/)
})

test('showroom links retain the picker fragment after cache busting',()=>{
  assert.equal(versionAssets('"showroom.html#enter"','v1.8.0'),'"showroom.html?v=1.8.0#enter"')
  assert.equal(versionAssets('"#enter"','v1.8.0'),'"#enter"')
})

test('both view entry points and their lazy dependencies ship together',t=>{
  const path=require('node:path')
  const output=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pw-showroom-'))
  t.after(()=>fs.rmSync(output,{recursive:true,force:true}))
  require('node:child_process').execFileSync(process.execPath,['.github/prepare-pages.js','v1.8.0',output])
  const seen=new Set()
  function visit(file){
    if(seen.has(file))return
    seen.add(file)
    const source=fs.readFileSync(path.join(output,file),'utf8')
    if(!/\.(html|mjs)$/.test(file)||file==='handheld.html')return
    for(const [,url] of source.matchAll(/["']([.\w/-]+\.(?:css|m?js|html|svg|wav)(?:\?[^"'#]+)?(?:#[\w-]+)?)["']/g)){
      assert.match(url,/\?v=1\.8\.0(#enter)?$/,file+' references '+url)
      const base=url.startsWith('./')?path.dirname(file):'.'
      visit(path.join(base,url.split('?')[0]))
    }
  }
  visit('index.html')
  for(const name of ['showroom.html','showroom.css','studio.css','view-fade.js','view-fade.css','power-guide.css',
    'device/power-guide.mjs','device/showroom-audio.mjs','device/space.mjs','hardware.wav','device/garden-room.wav','device/garden-original.wav','device/garden-crimson.wav','device/garden-graphite.wav','device/garden-glacier.wav','handheld.html']){
    assert.ok(seen.has(name),name)
  }
})
