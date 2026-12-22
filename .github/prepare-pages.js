// Build only the public site in a temporary directory. The checkout stays runnable as-is.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')

function versionAssets(source, tag) {
  assert(/^v\d+\.\d+\.\d+$/.test(tag), 'Expected a validated release tag')
  return source.replace(/(["'])([.\w/-]+\.(?:css|m?js|svg|png|html))\1/g, (match, quote, file) => {
    if (file.startsWith('//')) return match
    return quote + file + '?v=' + tag.slice(1) + quote
  })
}

module.exports = versionAssets
if (require.main === module) {
  const [tag, output, three] = process.argv.slice(2)
  const write = (file, data) => fs.writeFileSync(path.join(output,file),data)
  fs.mkdirSync(path.join(output,'device'),{recursive:true})
  for (const file of ['CHANGELOG.md','hardware.wav','console.css','art.js','main.js','synth.js','game.js','favicon.svg','spacedorito.png','chill-fishing.png','Cristian_Jeffries_Resume.pdf','device/device.css']) {
    fs.copyFileSync(file, path.join(output, file))
  }
  let html = fs.readFileSync('index.html','utf8')
  if (three) {
    const engine = fs.readFileSync(path.join(three,'build/three.module.min.js'))
    assert.equal(createHash('sha256').update(engine).digest('hex'),'08fd7545d13d2c7fb65ab691530a802dafefd638596501854f267d0fb13c39e7')
    write('device/three.module.min.js',engine)
    write('device/three-LICENSE.txt',fs.readFileSync(path.join(three,'LICENSE')))
    html = html.replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','./device/three.module.min.js')
  }
  write('index.html',versionAssets(html,tag))
  for (const file of ['handheld.html','device/play.mjs','device/reveal.mjs','device/scene.mjs','device/model.mjs']) {
    write(file,versionAssets(fs.readFileSync(file,'utf8'),tag))
  }
}
