import fs from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import * as icons from 'simple-icons'
import subset from 'subset-font'
process.chdir(import.meta.dirname)
const read = (p) => JSON.parse(fs.readFileSync(p))
const c = read('config.json')
const font = fs.readFileSync(
  '../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2',
)
const license = fs.readFileSync(
  '../node_modules/@fontsource/jetbrains-mono/LICENSE',
  'utf8',
)
fs.mkdirSync('cards', { recursive: true })
const range = (n) => Array.from({ length: n }, (_, i) => i)
const each = (n, fn) => range(n).map(fn).join('')
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const random = (i) => Math.abs(Math.sin(123 + i * 17.3) * 4123) % 1
const cached = fs.existsSync('data/github.json') && read('data/github.json')
const sample = cached?.username !== c.username
const data = sample
  ? {
      stats: [852, 62, 28, 115, 24],
      languages: {
        TypeScript: 42,
        Python: 24,
        JavaScript: 15,
        HTML: 11,
        CSS: 8,
      },
      days: range(365).map((i) => [
        new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10),
        (i >= 183 && i < 207) || i > 358
          ? 5
          : Math.max(0, Math.floor(random(i) * 14) - 4),
      ]),
    }
  : cached
const { left, top, size, mask } = c.photo || {}
let photo = sharp('avatar.jpg').rotate()
if (size) photo = photo.extract({ left, top, width: size, height: size })
const pixels = await photo
  .resize(80, 80, { position: sharp.strategy.attention })
  .greyscale()
  .sharpen({ sigma: 1, m1: 0.7, m2: 1.5 })
  .raw()
  .toBuffer()
function inside(x, y) {
  if (!mask) return true
  let ok = false
  mask.forEach(([a, b], i) => {
    const [u, v] = mask[(i + 1) % mask.length]
    if (b > y != v > y && x < ((u - a) * (y - b)) / (v - b) + a) ok = !ok
  })
  return ok
}
const glyphs =
  '0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 1111111515150a 11110a040a1111 11110a04040404 1f01020408101f'.split(
    ' ',
  )
const letters = c.name.toUpperCase()
if (!/^[A-Z ]{1,8}$/.test(letters))
  throw Error('Use 1-8 letters A-Z for the name')
const paths = {
  linkedin: 'M3 9v12M3 3v1M9 21V9m0 5q10-11 11 0v7',
  instagram:
    'M7 2H17Q22 2 22 7V17Q22 22 17 22H7Q2 22 2 17V7Q2 2 7 2M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 6h.1',
  email: 'M2 4h20v16H2zM2 5l10 8 10-8',
}
function icon(name, x, y, size, color) {
  const key =
    name === 'Node.js'
      ? 'nodedotjs'
      : name.toLowerCase().replace(/[^a-z0-9]/g, '')
  const d = icons['si' + key[0].toUpperCase() + key.slice(1)]?.path
  return `<path transform="translate(${x} ${y}) scale(${size / 24})" ${d ? 'fill="' + color + '"' : 'fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"'} d="${d || paths[key] || 'M8 5l-7 7 7 7M16 5l7 7-7 7M14 2l-4 20'}"/>`
}
const rows = []
const themes = {
  dark: [
    '#140A0B',
    '#2E1A1C',
    '#FBF3EC',
    '#A98F8B',
    '#24100F',
    '#5A0D12',
    '#9A1218',
    '#E1141A',
    '#FF5A5E',
  ],
  light: [
    '#FBF3EC',
    '#EAD3CC',
    '#1E0B0C',
    '#7A5E5A',
    '#F1E2DD',
    '#F7C6BF',
    '#F08A80',
    '#E1141A',
    '#9A0B10',
  ],
}
for (const [theme, [bg, border, fg, muted, ...q]] of Object.entries(themes)) {
  const dark = theme === 'dark',
    red = q[4]
  const portrait = dark
    ? [
        '#360e15',
        '#79131b',
        '#bb2029',
        '#ee4146',
        '#ff7971',
        '#ffb0a1',
        '#ffe1ce',
      ]
    : [
        '#420b12',
        '#80111b',
        '#bc1721',
        '#e8383e',
        '#fc756c',
        '#ffaaa0',
        '#ffdbca',
      ]
  const rect = (x, y, w, h, f, r = 4, attr = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${attr}/>`
  const txt = (x, y, s, n = 24, f = fg, anchor = 'start', max = 1240) =>
    `<text x="${x}" y="${y}" font-size="${Math.min(n, Math.floor(max / (String(s).length * 0.61)))}" fill="${f}" text-anchor="${anchor}">${esc(s)}</text>`
  const anim = (s, t = 0, k = 'pop') =>
    `<g class="${k}" style="animation-delay:${Math.round(t)}ms">${s}</g>`
  const title = (s, w = 1280, label = '') =>
    rect(34, 34, 14, 14, red, 2) +
    txt(64, 51, s, 29) +
    txt(w - 34, 50, label, 19, muted, 'end')
  const badge = sample ? 'Sample data' : ''
  async function card(id, w, h, body, alt, url = '') {
    const chars = [
      ...new Set(
        [...body.matchAll(/<text [^>]*>(.*?)<\/text>/gs)]
          .map((m) => m[1])
          .join('') + '&<>"',
      ),
    ].join('')
    const face = await subset(font, chars, { targetFormat: 'woff2' })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${esc(alt)}</title><metadata>${esc(license)}</metadata>
<style>
@font-face{font-family:Jet;src:url(data:font/woff2;base64,${face.toString('base64')}) format('woff2')}
text{font-family:Jet,monospace;font-variant-ligatures:none}
@media (prefers-reduced-motion:no-preference){
g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s both infinite}
g.flip{animation-name:flip}g.drop{animation-name:drop}g.draw{animation-name:draw;transform-origin:top}g.glow{animation-name:glow}
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.5)}3%,91%{opacity:1;transform:none}}
@keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}5%,91%{opacity:1;transform:none}}
@keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-22px)}4%,91%{opacity:1;transform:none}}
@keyframes draw{0%,96%,100%{transform:scaleY(0)}6%,91%{transform:none}}
@keyframes glow{0%,96%,100%{opacity:0}3%,91%{opacity:1}10%{filter:brightness(1.8)}17%{filter:none}}
}
</style>
${rect(1, 1, w - 2, h - 2, bg, 24, 'stroke="' + border + '" stroke-width="2"')}
${body}</svg>`
    fs.writeFileSync('cards/' + id + '-' + theme + '.svg', svg)
    if (dark) rows.push({ id, w, alt, url })
  }
  const pitch = Math.min(26, Math.floor(806 / (letters.length * 6 - 1)))
  const cols = Math.floor(806 / pitch)
  // Four luminance samples per tile retain detail while the 40x40 grid animates.
  let header =
    '<defs><clipPath id="tile"><rect width="8.4" height="8.4" rx="1.5"/></clipPath></defs>'
  header += each(1600, (i) => {
    const x = i % 40,
      y = Math.floor(i / 40)
    const shades = range(4).map((j) => {
      const u = x * 2 + (j % 2),
        v = y * 2 + Math.floor(j / 2)
      const value = pixels[v * 80 + u]
      if (
        !inside((u + 0.5) * 1.25, (v + 0.5) * 1.25) ||
        (!mask && value >= 235)
      )
        return q[0]
      return portrait[Math.min(6, Math.floor(value / 37))]
    })
    const tile = shades.every((f) => f === shades[0])
      ? rect(0, 0, 8.4, 8.4, shades[0], 1.5)
      : '<g clip-path="url(#tile)">' +
        each(4, (j) =>
          rect((j % 2) * 4.2, Math.floor(j / 2) * 4.2, 4.3, 4.3, shades[j], 0),
        ) +
        '</g>'
    const delay = Math.hypot(x - 20, y - 16) * 38
    return (
      '<g transform="translate(' +
      (30 + x * 9) +
      ' ' +
      (30 + y * 9) +
      ')">' +
      anim(tile, delay) +
      '</g>'
    )
  })
  header +=
    '<path d="M24 52V24H52 M368 24H396V52 M24 368V396H52 M368 396H396V368" fill="none" stroke="' +
    red +
    '" stroke-width="3"/>'
  header +=
    txt(434, 65, '@' + c.username, 25, red) +
    txt(1238, 65, 'GITHUB  /  PROFILE', 19, muted, 'end')
  header += each(cols * 7, (i) => {
    const x = i % cols,
      y = Math.floor(i / cols),
      g = glyphs[letters.charCodeAt(Math.floor(x / 6)) - 65]
    const on =
      g && x % 6 < 5 && parseInt(g.slice(y * 2, y * 2 + 2), 16) & (16 >> x % 6)
    const dot = (f) =>
      rect(434 + x * pitch, 184 + (y - 3.5) * pitch, pitch - 3, pitch - 3, f, 3)
    return (
      anim(dot(random(i) > 0.72 ? q[1] : q[0]), x * 9 + y * 13) +
      (on ? anim(dot(y < 5 ? red : q[3]), 500 + (x * 1100) / cols, 'glow') : '')
    )
  })
  header += anim(
    txt(434, 331, c.role, 31, fg, 'start', 805) +
      txt(434, 377, c.location || 'github.com/' + c.username, 23, muted),
    1250,
  )
  await card(
    'header',
    1280,
    420,
    header,
    c.name + ' · ' + c.role + ' ' + c.location,
  )
  let log = title('git log --graph', 1280, 'main')
  c.about.forEach(([message, date], i) => {
    const y = 109 + i * 61
    if (i) log += anim(rect(46, y - 67, 4, 60, q[3]), i * 350 - 250, 'draw')
    const hash = createHash('sha1').update(message).digest('hex').slice(0, 7)
    log += anim(
      rect(39, y - 18, 18, 18, red, 4) +
        txt(85, y, hash, 23, red) +
        (i ? '' : txt(211, y, '(HEAD -> main)', 22, red)) +
        txt(i ? 211 : 420, y, message, 24, fg, 'start', i ? 865 : 660) +
        txt(1244, y, date, 21, muted, 'end', 145),
      i * 350,
    )
  })
  await card(
    'about',
    1280,
    89 + c.about.length * 61,
    log,
    c.about.map((a) => a.join(' · ')).join(' / '),
  )
  await card(
    'stack',
    1280,
    97 + Math.ceil(c.stack.length / 8) * 153,
    title('Stack') +
      c.stack
        .map((name, i) => {
          const x = 33 + (i % 8) * 153,
            y = 80 + Math.floor(i / 8) * 153
          return anim(
            rect(x, y, 141, 141, q[0], 15) +
              icon(name, x + 43, y + 24, 55, red) +
              txt(x + 70, y + 115, name, 20, fg, 'middle', 130),
            90 * i,
            'flip',
          )
        })
        .join(''),
    c.stack.join(', '),
  )
  const labels = ['Commits', 'PRs', 'Issues', 'Stars', 'Repos']
  const stats = data.stats
    .map((v, i) => {
      const x = 83 + 116 * i,
        n = v
          ? Math.max(
              1,
              Math.round(
                (11 * Math.log1p(v)) / Math.log1p(Math.max(...data.stats)),
              ),
            )
          : 0
      return (
        each(11, (j) =>
          each(4, (k) => {
            const block = rect(
              x - 41 + k * 21,
              337 - j * 21,
              18,
              18,
              j < n ? (j === n - 1 ? red : q[3]) : q[0],
              3,
            )
            return j < n
              ? anim(block, i * 140 + j * 66 + k * 24, 'drop')
              : block
          }),
        ) +
        anim(
          txt(
            x,
            343 - n * 21,
            v.toLocaleString('en-US'),
            25,
            fg,
            'middle',
            105,
          ),
          n * 66 + i * 140,
        ) +
        txt(x, 392, labels[i], 21, muted, 'middle')
      )
    })
    .join('')
  await card(
    'stats',
    630,
    430,
    title('Stats', 630, badge) + stats,
    [badge, ...labels.map((l, i) => l + ' ' + data.stats[i])].join(' '),
  )
  const langs = Object.entries(data.languages)
    .filter((a) => a[1] > 0)
    .sort((a, b) => b[1] - a[1])
  if (langs.length > 6)
    langs.push(['Other', langs.splice(5).reduce((s, a) => s + a[1], 0)])
  const total = langs.reduce((s, a) => s + a[1], 0)
  const pct = langs.map((a) => (100 * a[1]) / total),
    counts = pct.map(Math.floor)
  range(langs.length)
    .sort((a, b) => (pct[b] % 1) - (pct[a] % 1))
    .slice(0, 100 - counts.reduce((a, b) => a + b, 0))
    .forEach((i) => counts[i]++)
  const colors = dark
    ? ['#ff5a5e', '#ffafa1', '#dd1922', '#9a1218', '#ffded4', '#66151c']
    : ['#a80910', '#f48376', '#e1141a', '#661018', '#fbb6ae', '#bc5156']
  const cells = counts.flatMap((n, i) => Array(n).fill(colors[i]))
  const legend = langs
    .map(([name], i) =>
      anim(
        rect(345, 115 + i * 48, 17, 17, colors[i], 3) +
          txt(374, 131 + i * 48, name, 21, fg, 'start', 153) +
          txt(597, 131 + i * 48, counts[i] + '%', 21, muted, 'end'),
        i * 180,
      ),
    )
    .join('')
  await card(
    'languages',
    630,
    430,
    title('Languages', 630, badge) +
      each(100, (i) =>
        anim(
          rect(
            33 + (i % 10) * 29,
            105 + Math.floor(i / 10) * 29,
            25,
            25,
            cells[i] || q[0],
          ),
          i * 13,
        ),
      ) +
      (legend || txt(350, 245, 'No code yet', 21)),
    badge + ' ' + langs.map(([n], i) => n + ' ' + counts[i] + '%').join(', '),
  )
  const days = data.days
  let run = 0,
    best = 0,
    end = -1,
    sum = 0
  days.forEach(([date, v], i) => {
    sum += v
    if (i && Date.parse(date) - Date.parse(days[i - 1][0]) !== 86400000)
      throw Error('Nonconsecutive contribution calendar')
    if (!v && i === days.length - 1) return
    run = v ? run + 1 : 0
    if (run > best) {
      best = run
      end = i
    }
  })
  const fmt = (i, month = false) =>
    new Date(days[i][0]).toLocaleDateString('en-US', {
      month: 'short',
      day: month ? undefined : 'numeric',
      timeZone: 'UTC',
    })
  const span = (i, n) =>
    n ? fmt(i - n + 1) + ' – ' + fmt(i) : 'No active days'
  const offset = new Date(days[0][0]).getUTCDay()
  let last = -70
  let graph = days
    .map(([date, v], i) => {
      const x = 35 + Math.floor((offset + i) / 7) * 17,
        y = 124 + ((offset + i) % 7) * 17
      const label = (date.endsWith('-01') || !i) && x - last > 51 && x < 907
      if (label) last = x
      const tile = (f) => rect(x, y, 14, 14, f, 3)
      return (
        (label ? txt(x, 104, fmt(i, true), 17, muted) : '') +
        anim(
          tile(q[v ? Math.min(3, 1 + Math.floor(Math.log2(v))) : 0]),
          i * 2.6,
        ) +
        (i > end - best && i <= end
          ? anim(tile(red), 1150 + ((i - end + best) * 1300) / best, 'glow')
          : '')
      )
    })
    .join('')
  graph +=
    txt(35, 289, days[0][0] + '  /  ' + days.at(-1)[0], 19, muted) +
    txt(678, 289, 'Less', 18, muted) +
    each(5, (i) => rect(740 + i * 23, 273, 17, 17, q[i], 3)) +
    txt(865, 289, 'More', 18, muted)
  const metrics = [
    ['Contributions', sum, 'Last year'],
    ['Current streak', run, span(days.length - (days.at(-1)[1] ? 1 : 2), run)],
    ['Longest streak', best, span(end, best)],
  ]
  graph +=
    rect(974, 34, 2, 258, border) +
    metrics
      .map(([l, v, d], i) =>
        anim(
          txt(1006, 62 + 89 * i, l, 19, muted) +
            txt(1245, 64 + 89 * i, v, 25, i === 2 ? red : fg, 'end', 78) +
            txt(1006, 93 + 89 * i, d, 18),
          i * 400,
        ),
      )
      .join('')
  await card(
    'streak',
    1280,
    328,
    title('Contribution streak', 969, badge) + graph,
    badge + ' ' + metrics.map((m) => m.join(' ')).join(', '),
  )
  await card(
    'projects',
    1280,
    86,
    title('Projects', 1280, 'PUBLIC REPOSITORIES'),
    'Projects',
  )
  for (const [i, p] of c.projects.entries()) {
    const lines = []
    for (const word of p.description.split(' ')) {
      if (!lines.length || lines.at(-1).length + word.length >= 41)
        lines.push(word)
      else lines[lines.length - 1] += ' ' + word
    }
    let x = 32
    const tags = p.tags
      .map((t) => {
        const w = t.length * 11 + 28
        x += w + 9
        return (
          rect(x - w - 9, 166, w, 35, q[0], 8) +
          txt(x - w + 4, 190, t, 18, muted)
        )
      })
      .join('')
    const body =
      txt(32, 53, p.name, 32, fg, 'start', 495) +
      txt(592, 53, '↗', 32, red, 'end') +
      lines
        .map((l, j) => txt(32, 98 + j * 31, l, 22, muted, 'start', 565))
        .join('') +
      tags +
      (p.language
        ? `<circle cx="${575 - p.language.length * 12}" cy="184" r="7" fill="${red}"/>` +
          txt(596, 191, p.language, 20, fg, 'end')
        : '')
    await card(
      'project-' + i,
      630,
      230,
      anim(body, i * 165),
      p.name + ' · ' + p.description,
      p.url,
    )
  }
  for (const [i, [name, url]] of Object.entries(c.links).entries()) {
    await card(
      'link-' + i,
      300,
      86,
      anim(
        icon(name, 39, 25, 36, url ? red : muted) +
          txt(101, 52, name, 25, url ? fg : muted),
        i * 170,
        'flip',
      ),
      name + (url ? '' : ' (unconfigured)'),
      url,
    )
  }
  await card(
    'footer',
    1280,
    150,
    txt(34, 55, '$ ', 25, red) +
      txt(68, 55, 'git push origin main', 25) +
      each(64, (i) =>
        anim(rect(34 + i * 19, 91, 15, 15, i < 48 ? q[3] : red, 3), i * 22),
      ) +
      anim(txt(1244, 55, 'Everything up-to-date', 23, muted, 'end'), 1550),
    'git push origin main · Everything up-to-date',
  )
}
const groups = [1, 1, 1, 2, 1, 1, 2, 2, 4, 1].map((n) => rows.splice(0, n))
function layout(theme) {
  return groups
    .map(
      (group) =>
        '<p align="center">' +
        group
          .map(({ id, w, alt, url }) => {
            const src = 'profile/cards/' + id + '-'
            const width = w === 630 ? 49 : w === 300 ? 23 : 100
            const img = `<img src="${src}${theme || 'light'}.svg" width="${width}%" alt="${esc(alt)}">`
            const picture = theme
              ? img.replace(
                  src + theme + '.svg',
                  'data:image/svg+xml;base64,' +
                    fs
                      .readFileSync('cards/' + id + '-' + theme + '.svg')
                      .toString('base64'),
                )
              : `<picture><source media="(prefers-color-scheme: dark)" srcset="${src}dark.svg">${img}</picture>`
            return url ? `<a href="${esc(url)}">${picture}</a>` : picture
          })
          .join(' ') +
        '</p>',
    )
    .join('\n\n')
}
fs.writeFileSync(
  '../README.md',
  '<!-- Generated from profile/config.json -->\n\n' + layout() + '\n',
)
fs.writeFileSync(
  '../preview.html',
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile preview</title>
<style>body{margin:0;font:16px monospace;background:#0d1117;color:white}section{padding:24px 12px}section:last-child{background:white;color:#171717}p,nav{max-width:896px;margin:0 auto 12px}img{vertical-align:middle}a{color:inherit}</style>
<section id="dark"><nav>Dark · <a href="#light">View light ↓</a></nav>${layout('dark')}</section>
<section id="light"><nav>Light · <a href="#dark">View dark ↑</a></nav>${layout('light')}</section>`,
)
