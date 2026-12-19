// Build only the public site in a temporary directory. The checkout stays runnable as-is.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

function versionAssets(html, tag) {
  assert(/^v\d+\.\d+\.\d+$/.test(tag), 'Expected a validated release tag')
  const version = tag.slice(1)
  return html.replace(/\b(href|src)="([^"]+\.(?:css|js|svg|png))"/g, (match, attr, file) => {
    if (/^(?:[a-z]+:|\/\/)/i.test(file)) return match
    return `${attr}="${file}?v=${version}"`
  })
}

module.exports = versionAssets
if (require.main === module) {
  const [tag, output] = process.argv.slice(2)
  const html = versionAssets(fs.readFileSync('index.html','utf8'), tag)
  fs.mkdirSync(output)
  for (const file of ['CHANGELOG.md','console.css','art.js','main.js','synth.js','game.js','favicon.svg','spacedorito.png','chill-fishing.png','Cristian_Jeffries_Resume.pdf']) {
    fs.copyFileSync(file, path.join(output, file))
  }
  fs.writeFileSync(path.join(output,'index.html'), html)
}
