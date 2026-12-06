/*
  Split a year album into cards of at most 10 sub-albums each:
    <= 10 albums -> 1 card  (label "2026")
    <= 20 albums -> 2 cards (H1, H2)
    <= 40 albums -> 4 cards (Q1..Q4)
    more         -> as many cards as needed, ~10 each ("Part N")
  Albums within a card are chronological (thumbsup sorts them newest first).
  Each card gets 4 random preview photos picked from its own albums.
  Usage: {{#each (yearChunks this)}} ... {{/each}}   (this = a year album)
*/
const MISSING = 'public/missing.png'

function sample (items, count) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, count)
}

module.exports = (year) => {
  const albums = (year.albums || []).slice().reverse()
  const n = albums.length
  let k
  if (n <= 10) k = 1
  else if (n <= 20) k = 2
  else if (n <= 40) k = 4
  else k = Math.ceil(n / 10)
  const size = Math.max(1, Math.ceil(n / k))
  const prefix = k === 2 ? 'H' : (k === 4 ? 'Q' : 'Part ')

  const chunks = []
  for (let i = 0; i < k; i++) {
    const part = albums.slice(i * size, (i + 1) * size)
    if (part.length === 0 && i > 0) continue
    const pool = []
    part.forEach(a => (a.previews || []).forEach(p => {
      if (p && p.urls && p.urls.small && p.urls.small !== MISSING) pool.push(p)
    }))
    const picked = sample(pool, 10)
    const previews = picked.slice(0, 4)
    while (previews.length < 4) previews.push({ urls: { small: MISSING } })
    chunks.push({
      label: k === 1 ? year.title : `${year.title} ${prefix}${i + 1}`,
      url: year.url,
      count: part.length,
      albums: part,
      previews,
      strip: picked
    })
  }
  return chunks
}
