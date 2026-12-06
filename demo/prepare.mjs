// Builds the demo's sample archive in demo/source/:
//  - downloads the CC0 / public-domain photos listed in photos.json (Wikimedia Commons)
//  - resizes them (1200px, q80) and gives them fake EXIF dates
//  - arranges them into year/album folders sized to show every feature
//    (single card, H1/H2 split, Q1-Q4 split, one-photo albums)
// Needs Node 18+, ImageMagick (convert) and exiftool.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const photos = JSON.parse(readFileSync(join(here, 'photos.json'), 'utf8'))
const cache = join(here, '.cache')
const source = join(here, 'source')
const UA = 'aperture-demo-builder/1.0 (https://github.com/kecsi-san/thumbsup-theme-aperture)'

// deterministic pseudo-random so every build gives the same archive
let seed = 20261206
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const sleep = ms => new Promise(r => setTimeout(r, ms))

mkdirSync(cache, { recursive: true })
async function download (p, i) {
  const file = join(cache, String(i).padStart(3, '0') + '.jpg')
  if (existsSync(file)) return file
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(p.url, { headers: { 'User-Agent': UA } })
    if (res.ok) { writeFileSync(file, Buffer.from(await res.arrayBuffer())); await sleep(300); return file }
    await sleep(1500 * (attempt + 1))
  }
  console.warn('could not download', p.title)
  return null
}

const files = []
for (let i = 0; i < photos.length; i++) {
  const f = await download(photos[i], i)
  if (f) files.push({ ...photos[i], file: f })
}
console.log(`${files.length} photos available`)

// group by topic; each album takes the next unused photos of one topic (wrapping around)
const byTopic = {}
files.forEach(f => (byTopic[f.topic] ||= []).push(f))
const topics = Object.keys(byTopic)
const cursor = {}
const used = new Set()
function takePhotos (topic, count) {
  const list = byTopic[topic]
  const out = []
  for (let k = 0; k < count; k++) {
    cursor[topic] = (cursor[topic] || 0) + 1
    const idx = (cursor[topic] - 1) % list.length
    out.push(list[idx])
  }
  return out
}

// years -> number of albums (chosen to exercise the card splitting rules)
const years = { 2025: 9, 2024: 14, 2023: 22, 2022: 5, 2021: 3 }
rmSync(source, { recursive: true, force: true })
let total = 0
for (const [year, albumCount] of Object.entries(years)) {
  // distinct sorted days in the year
  const days = new Set()
  while (days.size < albumCount) days.add(1 + Math.floor(rnd() * 360))
  const sortedDays = [...days].sort((a, b) => a - b)
  sortedDays.forEach((doy, n) => {
    const date = new Date(Date.UTC(Number(year), 0, doy))
    const ymd = date.toISOString().slice(0, 10)
    const topic = topics[Math.floor(rnd() * topics.length)]
    const count = n === 0 ? 1 : 2 + Math.floor(rnd() * 3) // first album of each year has a single photo
    const dir = join(source, year, ymd.replace(/-/g, '') + '-' + topic)
    mkdirSync(dir, { recursive: true })
    takePhotos(topic, count).forEach((p, k) => {
      const out = join(dir, `${topic}-${k + 1}.jpg`)
      execFileSync('convert', [p.file, '-auto-orient', '-resize', '1200x1200>', '-quality', '80', '-strip', out])
      const hh = String(9 + k).padStart(2, '0')
      execFileSync('exiftool', ['-q', '-overwrite_original', `-DateTimeOriginal=${ymd.replace(/-/g, ':')} ${hh}:${10 + k}:00`, `-CreateDate=${ymd.replace(/-/g, ':')} ${hh}:${10 + k}:00`, out])
      used.add(p.title); total++
    })
  })
}
console.log(`${total} images in ${Object.values(years).reduce((a, b) => a + b, 0)} albums`)

// attribution for every photo actually used
const rows = files.filter(f => used.has(f.title)).sort((a, b) => a.title.localeCompare(b.title))
  .map(f => `| [${f.title.replace(/\|/g, '/')}](${f.page}) | ${f.artist.replace(/\|/g, '/').slice(0, 80) || 'unknown'} | ${f.license} |`)
writeFileSync(join(here, 'CREDITS.md'), `# Demo photo credits

The demo gallery uses photos from [Wikimedia Commons](https://commons.wikimedia.org/) that are released under CC0 or are in the public domain. Photos are resized and given fake dates; the album names and groupings are invented.

| Photo | Author | License |
|---|---|---|
${rows.join('\n')}
`)
