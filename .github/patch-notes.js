const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')

const heading = '# Pocketwave CJ-01\n\n'
const version = /^## Patch (0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*) — (.+)$/
const categories = ['Interface', 'Controls', 'Design', 'Accessibility', 'Audio', 'Content', 'Performance', 'Maintenance']
const date = new Intl.DateTimeFormat('en-US', {timeZone:'America/Phoenix', dateStyle:'long'})
const normalize = text => text.toLowerCase().replace(/\s+/g,' ').trim()

function validate(before, after, now = new Date()) {
  assert(before.startsWith(heading) && after.startsWith(heading), 'Keep the Pocketwave heading.')
  let history = before.slice(heading.length)
  assert(after !== before, 'Missing patch notes. Prepend one new entry to CHANGELOG.md.')
  if (!after.endsWith('\n\n'+history)) {
    // Pin both sides of the one-time 1.1.2 archive reformat. Any other edit fails.
    const archive = after.slice(after.indexOf('\n\n## Patch ', heading.length)+2)
    const change = createHash('sha256').update(history+'\0'+archive).digest('hex')
    assert.equal(change, '3e280ff5985c4a0a132d74cf2906229f88ad1ae7e56076a54f1f8de48ed55bac',
      'Keep all previous entries unchanged below the new entry.')
    history = archive
  }
  const entry = after.slice(heading.length, -history.length-2)
  const [title, summary, ...sections] = entry.split('\n\n')
  assert(!/^## Patch /m.test(entry.slice(title.length)), 'Add exactly one patch entry.')
  const current = title.match(version)
  const previous = history.split('\n')[0].match(version)
  assert(current && previous, 'Use ## Patch X.Y.Z — Short title — Month D, YYYY.')
  const [topic, published, ...extra] = current[4].split(' — ')
  assert(published && !extra.length && topic.length <= 60 && /^[A-Z0-9].*\S$/.test(topic)
    && !/[.!?]$/.test(topic), 'Give the main change a short title of up to 60 characters before the date.')
  const [major, minor, patch] = previous.slice(1,4).map(Number)
  const next = current.slice(1,4).join('.')
  const allowed = [`${major}.${minor}.${patch+1}`, `${major}.${minor+1}.0`, `${major+1}.0.0`]
  assert(allowed.includes(next), 'Use the next version: '+allowed.join(', '))
  assert.equal(published, date.format(now), 'Use today’s Phoenix date.')
  assert(summary && !summary.includes('\n') && !/^[-#]/.test(summary) && /[.!?]$/.test(summary)
    && summary.split(/[.!?]\s+/).length <= 3, 'Write one to three sentences in one paragraph.')
  const seen = new Set(history.split('\n').map(normalize))
  assert(sections.length && sections.length % 2 === 0, 'Pair each category heading with a bullet list.')
  let last = -1
  for (let i = 0; i < sections.length; i += 2) {
    const index = categories.findIndex(name => sections[i] === '### '+name)
    assert(index > last, 'Use each category once in this order: '+categories.join(', '))
    last = index
    for (const line of sections[i+1].split('\n')) {
      assert(/^- (Added|Updated|Improved|Fixed|Removed) \S.*\.$/.test(line),
        'Start each bullet with "- Added", "- Updated", "- Improved", "- Fixed" or "- Removed" and end with a period.')
      assert(!seen.has(normalize(line)), 'Repeated patch note: '+line)
      seen.add(normalize(line))
    }
  }
  return {tag:'v'+next, title:title.slice(3), body:[summary,...sections].join('\n\n')}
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
