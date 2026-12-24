import fs from 'node:fs'
import assert from 'node:assert/strict'
import { SaxesParser } from 'saxes'
process.chdir(import.meta.dirname)
const readme = fs.readFileSync('../README.md', 'utf8')
const cards = fs.readdirSync('cards').filter((f) => f.endsWith('.svg'))
assert.equal(cards.length, 32)
for (const file of cards) {
  const xml = fs.readFileSync('cards/' + file, 'utf8')
  const parser = new SaxesParser({ xmlns: true })
  parser.on('opentag', (tag) => {
    assert(!['script', 'image', 'foreignObject'].includes(tag.local))
    assert(!Object.keys(tag.attributes).some((k) => /^on|href/.test(k)))
  })
  parser.write(xml).close()
  assert(readme.includes('profile/cards/' + file))
  for (const marker of [
    'data:font/woff2;base64,',
    '@keyframes',
    'prefers-reduced-motion',
  ])
    assert(xml.includes(marker))
  const css = xml.match(/<style>([^]*?)<\/style>/)[1]
  assert.doesNotMatch(css, /infinite|animation-iteration-count/, file)
  assert.match(css, /animation:pop [^;{}]+ 1 backwards/, file)
  assert(!/NaN|undefined|Infinity/.test(xml), file)
  if (file.startsWith('languages'))
    assert.equal((xml.match(/width="25" height="25"/g) || []).length, 100)
}
assert.equal((readme.match(/<picture>/g) || []).length, 16)
assert.equal((readme.match(/alt="[^"]+"/g) || []).length, 16)
console.log('Validated all 32 SVGs, language grids and README references.')
