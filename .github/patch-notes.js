const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const assert = require('node:assert/strict')

const heading = '# Pocketwave CJ-01\n\n'
const version = /^## Patch (0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*) — (.+)$/
const date = new Intl.DateTimeFormat('en-US', {timeZone:'America/Phoenix', dateStyle:'long'})
const normalize = text => text.toLowerCase().replace(/\s+/g,' ').trim()

function validate(before, after, now = new Date()) {
  assert(before.startsWith(heading) && after.startsWith(heading), 'Keep the Pocketwave heading.')
  const history = before.slice(heading.length)
  assert(after !== before, 'Missing patch notes. Prepend one new entry to CHANGELOG.md.')
  assert(after.endsWith('\n\n'+history), 'Keep all previous entries unchanged below the new entry.')
  const entry = after.slice(heading.length, -history.length-2)
  const [title, summary, bullets, ...extra] = entry.split('\n\n')
  assert(summary && bullets && !extra.length, 'Add exactly one heading, summary paragraph and bullet list separated by blank lines.')
  const current = title.match(version)
  const previous = history.split('\n')[0].match(version)
  assert(current && previous, 'Use ## Patch X.Y.Z — Month D, YYYY.')
  const [major, minor, patch] = previous.slice(1,4).map(Number)
  const next = current.slice(1,4).join('.')
  const allowed = [`${major}.${minor}.${patch+1}`, `${major}.${minor+1}.0`, `${major+1}.0.0`]
  assert(allowed.includes(next), 'Use the next version: '+allowed.join(', '))
  assert.equal(current[4], date.format(now), 'Use today’s Phoenix date.')
  assert(!summary.includes('\n') && !/^[-#]/.test(summary) && /[.!?]$/.test(summary)
    && summary.split(/[.!?]\s+/).length <= 3, 'Write one to three sentences in one paragraph.')
  const seen = new Set(history.split('\n').map(normalize))
  for (const line of bullets.split('\n')) {
    assert(/^- (Added|Updated|Improved|Fixed|Removed) \S.*\.$/.test(line),
      'Start each bullet with "- Added", "- Updated", "- Improved", "- Fixed" or "- Removed" and end with a period.')
    assert(!seen.has(normalize(line)), 'Repeated patch note: '+line)
    seen.add(normalize(line))
  }
  return {tag:'v'+next, title:title.slice(3), body:summary+'\n\n'+bullets}
}

module.exports = validate
if (require.main === module) {
  const base = process.argv[2]
  const before = execFileSync('git', ['show', base+':CHANGELOG.md'], {encoding:'utf8'})
  const notes = validate(before, fs.readFileSync('CHANGELOG.md','utf8'),
    process.env.RELEASE_TIME ? new Date(process.env.RELEASE_TIME) : new Date())
  console.log(notes.title)
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, 'tag='+notes.tag+'\ntitle='+notes.title+'\n')
  }
}
