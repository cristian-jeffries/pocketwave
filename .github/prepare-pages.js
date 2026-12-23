// Build only the public site in a temporary directory. The checkout stays runnable as-is.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')

function versionAssets(source, tag) {
  assert(/^v\d+\.\d+\.\d+$/.test(tag), 'Expected a validated release tag')
  return source.replace(/(["'])([.\w/-]+\.(?:css|m?js|svg|png|html|wav))(#[\w-]+)?\1/g, (match, quote, file, hash) => {
    if (file.startsWith('//')) return match
    return quote + file + '?v=' + tag.slice(1) + (hash||'') + quote
  })
}

module.exports = versionAssets
if (require.main === module) {
  const [tag, output, three] = process.argv.slice(2)
  const write = (file, data) => fs.writeFileSync(path.join(output,file),data)
  fs.mkdirSync(path.join(output,'device'),{recursive:true})
  for (const file of ['CHANGELOG.md','hardware.wav','device/garden-room.wav','device/garden-original.wav','device/garden-crimson.wav','device/garden-graphite.wav','device/garden-glacier.wav','console.css','art.js','main.js','synth.js','game.js','favicon.svg','spacedorito.png','chill-fishing.png','Cristian_Jeffries_Resume.pdf','device/device.css','studio.css','power-guide.css','showroom.css','view-fade.css','view-fade.js']) {
    fs.copyFileSync(file, path.join(output, file))
  }
  const cdn='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'
  if (three) {
    const engine = fs.readFileSync(path.join(three,'build/three.module.min.js'))
    assert.equal(createHash('sha256').update(engine).digest('hex'),'08fd7545d13d2c7fb65ab691530a802dafefd638596501854f267d0fb13c39e7')
    write('device/three.module.min.js',engine)
    write('device/three-LICENSE.txt',fs.readFileSync(path.join(three,'LICENSE')))
  }
  for(const file of ['index.html','showroom.html']){
    const html=fs.readFileSync(file,'utf8')
    write(file,versionAssets(three?html.replace(cdn,'./device/three.module.min.js'):html,tag))
  }
  for (const file of ['handheld.html','device/play.mjs','device/reveal.mjs','device/scene.mjs','device/model.mjs',
    'device/power-guide.mjs','device/space.mjs','device/showroom-audio.mjs']) {
    write(file,versionAssets(fs.readFileSync(file,'utf8'),tag))
  }
}
