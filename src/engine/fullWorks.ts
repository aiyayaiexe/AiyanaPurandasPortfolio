// everything for the full works page (#full) that isn't layout:
// the project list, its background colours, the dotted banner and the old-style scrollbar.
// The layout itself is in App.tsx (FullWorks) and the styles are at the bottom of index.css.


// ---------- projects ----------
// The main page's "Selected work" still uses PROJECTS in App.tsx — the first three here match it.

export type Category = 'games' | 'web' | '3d' | 'design'

export type WorkProject = {
  id: string // used in the link: #full-atom
  title: string
  cats: Category[]
  date: string // yyyy-mm-dd, used for sorting and shown as 2026. 11. 13.
  tagline: string
  blurb: string
  tech: string[]
  image?: string // put photos in public/projects/ — leave out to show the photo placeholder
  play?: string // itch.io / live link
  source?: string // github link
}

export const CATEGORIES: [Category | 'all', string][] = [
  ['all', 'all works'], ['games', 'games'], ['web', 'web'], ['3d', '3d'], ['design', 'design'],
]

// blurbs and dates are placeholders — swap in your own
export const WORKS: WorkProject[] = [
  {
    id: 'atom', title: 'Atom Simulation', cats: ['web'], date: '2026-11-13',
    tagline: 'Electrons, shells and orbits in the browser',
    blurb: 'An interactive atom you can build and poke at, written from scratch in plain HTML, CSS and JavaScript, with a front screen that sets the scene.',
    tech: ['JavaScript', 'HTML', 'CSS'], image: 'projects/atom.jpg',
  },
  {
    id: 'nintendo', title: 'Mock Nintendo Campaign', cats: ['design', '3d'], date: '2026-10-20',
    tagline: 'A mock ad campaign, print to 3D',
    blurb: 'A practice ad campaign: posters, layouts and a few 3D renders, made to explore how one idea carries across print and screen.',
    tech: ['Illustrator', 'Blender', 'Photoshop'], image: 'projects/nint.jpg',
  },
  {
    id: 'perseverance', title: 'Perseverance', cats: ['games'], date: '2026-12-04',
    tagline: 'A small game about not giving up',
    blurb: 'A Unity game built for WebGL so it plays right in the browser. Short levels that get harder, with a focus on feel and controls.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/pers.jpg', play: 'https://aiyayaiexe.itch.io/',
  },
  {
    id: 'celestial', title: 'Celestial Planes', cats: ['games'], date: '2026-11-18',
    tagline: 'A shooter set across drifting sky planes',
    blurb: 'Unity space shooter, currently in graybox. The core loop, enemy waves and camera are in; the art pass is next.',
    tech: ['Unity', 'C#'], play: 'https://aiyayaiexe.itch.io/',
  },
  {
    id: 'gamejam', title: 'Shadow Chaser', cats: ['games'], date: '2026-12-01',
    tagline: 'Game jam entry with a pool level',
    blurb: 'Made in a weekend game jam: a chase through a pool level where your shadow is the threat. Exported to WebGL and posted on itch.io.',
    tech: ['Unity', 'C#', 'WebGL'], play: 'https://aiyayaiexe.itch.io/', source: 'https://github.com/aiyayaiexe/gameJam',
  },
  {
    id: 'memetracker', title: 'memeTracker', cats: ['web'], date: '2026-12-08',
    tagline: 'Hand gestures that summon memes',
    blurb: 'Point your webcam, make a gesture, and the matching meme pops up inside an MS Paint window. Hand tracking runs in the browser.',
    tech: ['JavaScript', 'MediaPipe', 'HTML/CSS'], source: 'https://github.com/aiyayaiexe/memeTracker',
  },
  {
    id: 'qianyi', title: 'Meet Qianyi', cats: ['web', '3d'], date: '2026-12-08',
    tagline: 'A video and a 3D cat you can place in AR',
    blurb: 'A one-page introduction with a video and a 3D cat model you can spin around, or drop into your room with AR on your phone.',
    tech: ['HTML/CSS', 'JavaScript', '3D', 'AR'], source: 'https://github.com/aiyayaiexe/qianyi',
  },
  {
    id: 'climb', title: 'Rock Mound', cats: ['games', '3d'], date: '2026-12-09',
    tagline: 'A climb in the spirit of Getting Over It',
    blurb: 'A one-view climbing game on a rock mound modeled in Blender, with props lodged into the rock to grab, slip on and swear at.',
    tech: ['Unity', 'Blender', 'C#'],
  },
]


// ---------- colours ----------
// the background blends to these while the full works page is open (same engine, no restart)

// the pink look of the Selected work section, with purple in place of the green
// and a deeper pink (c3) so highlighted text stays readable
export const FULL_COLORS = { bg: '#F2E8F1', c1: '#E99BD0', c2: '#B8A6EE', c3: '#D877BC', text: '#3A2A42' }


// ---------- banner ----------

// the banner: a dotted atom with sparkles around it, and the dotted "full works" title, drawn the same way the
// main page traces your name — draw shapes on a hidden canvas, then put a dot on every inked spot

const INK = '#222849' // dark dots (same as the text colour)
const BLUE = '#6E8DEB' // lighter dots on the soft edges

// a sparkle: four long thin rays, with four short ones between them
function sparkle(c: CanvasRenderingContext2D, x: number, y: number, R: number, diag = 0.42) {
  const rays = (len: number, w: number, off: number) => {
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = off + i * Math.PI / 4, r = i % 2 ? w : len
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r
      if (i) c.lineTo(px, py); else c.moveTo(px, py)
    }
    c.closePath(); c.fill()
  }
  rays(R, R * 0.1, -Math.PI / 2) // the four long rays
  if (diag) rays(R * diag, R * 0.06, -Math.PI / 4) // the four short diagonal ones
}

// one orbit: a tilted ellipse, thick on the front half and thin and broken on the back,
// so the rings look like they pass in front of and behind each other
function orbit(c: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, rot: number, w: number) {
  const n = 220, cr = Math.cos(rot), sr = Math.sin(rot)
  let px = 0, py = 0
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2
    const ex = Math.cos(t) * a, ey = Math.sin(t) * b
    const X = x + ex * cr - ey * sr, Y = y + ex * sr + ey * cr
    const front = (Math.sin(t) + 1) / 2 // 0 = back of the ring, 1 = front
    if (i && (front > 0.3 || i % 3)) { // the back half has small gaps in it
      c.lineWidth = w * (0.35 + 0.65 * front)
      c.beginPath(); c.moveTo(px, py); c.lineTo(X, Y); c.stroke()
    }
    px = X; py = Y
  }
}

// the atom with a star nucleus, plus sparkles spread across the space (x0 … x1)
function atom(c: CanvasRenderingContext2D, x0: number, x1: number, h: number) {
  const A = h * 0.47 // atom size (half its height)
  const s = 1 // (set above 1 to stretch the atom sideways)
  const half = A * 1.5 * s // about half the atom's width
  const cx = x1 - half, cy = h / 2
  for (const [a, b, rot, w] of [
    [1.0, 0.38, -1.15, 4.4],  // big, nearly upright
    [0.6, 0.24, -1.45, 3.2],  // small, upright, inside it
    [1.55, 0.4, -0.32, 4],    // wide, tilted up
    [1.4, 0.34, 0.34, 3.4],   // wide, tilted the other way
  ]) {
    c.save(); c.translate(cx, cy); c.scale(s, 1)
    orbit(c, 0, 0, a * A, b * A, rot, w / s)
    c.restore()
  }
  sparkle(c, cx, cy, A * 0.3, 0) // the nucleus: a plain four-point star
  // sparkles of different sizes scattered between the title and the atom
  const span = cx - half - x0
  for (const [fx, fy, r] of [[0.08, 0.36, 0.3], [0.3, 0.72, 0.18], [0.52, 0.3, 0.42], [0.8, 0.66, 0.22]])
    if (span > h * 0.3) sparkle(c, x0 + span * fx, h * fy, h * r)
  // and a few small ones around the atom itself
  sparkle(c, cx + half * 0.92, h * 0.82, h * 0.16)
  sparkle(c, cx - half * 0.55, h * 0.14, h * 0.12, 0)
  sparkle(c, cx + half * 0.45, h * 0.12, h * 0.1, 0)
}

export function paintBanner(canvas: HTMLCanvasElement, title: string) {
  const w = canvas.clientWidth, h = canvas.clientHeight, pr = devicePixelRatio
  if (!w || !h) return
  canvas.width = w * pr; canvas.height = h * pr
  const c = canvas.getContext('2d')!
  c.scale(pr, pr)
  c.clearRect(0, 0, w, h)

  // 1. the atom and sparkles, drawn soft on a hidden canvas to the right of the title, then turned into dots
  const m = document.createElement('canvas'); m.width = w; m.height = h
  const mc = m.getContext('2d', { willReadFrequently: true })!
  mc.fillStyle = '#fff'; mc.fillRect(0, 0, w, h)
  mc.filter = 'blur(0.7px)' // soft edges → smaller dots at the edges, bigger in the middle
  mc.strokeStyle = '#000'; mc.fillStyle = '#000'; mc.lineCap = 'round'
  // it starts just after the title and runs to the right edge
  const fs = Math.min(h * 0.5, w * 0.1) // title size
  const tx = Math.max(16, w * 0.03) // title's left edge
  mc.font = `italic 800 ${fs}px "Playfair Display", serif`
  const startX = tx + mc.measureText(title).width + w * 0.04
  atom(mc, startX, w - Math.max(8, h * 0.06), h)
  const d = mc.getImageData(0, 0, w, h).data
  const s = 3 // gap between dots
  for (let y = s / 2; y < h; y += s) {
    for (let x = s / 2; x < w; x += s) {
      const v = 1 - d[((y | 0) * w + (x | 0)) * 4] / 255 // how inked this spot is, 0–1
      if (v < 0.18) continue
      c.fillStyle = v > 0.5 ? INK : BLUE
      c.beginPath(); c.arc(x, y, s * 0.12 + v * s * 0.3, 0, 7); c.fill() // more ink = bigger dot
    }
  }

  // 2. the title in Playfair italic, traced into dots like the name on the start screen
  const t = document.createElement('canvas'); t.width = w; t.height = h
  const tc = t.getContext('2d', { willReadFrequently: true })!
  tc.font = `italic 800 ${fs}px "Playfair Display", serif`
  const m2 = tc.measureText(title) // centre the letters themselves (not the font's empty space) up and down
  tc.fillText(title, tx, (h + m2.actualBoundingBoxAscent - m2.actualBoundingBoxDescent) / 2)
  const td = tc.getImageData(0, 0, w, h).data
  const st = Math.max(3, Math.round(fs / 22))
  c.fillStyle = INK
  for (let y = 0; y < h; y += st) {
    for (let x = 0; x < w; x += st) {
      if (td[(y * w + x) * 4 + 3] > 110) { c.beginPath(); c.arc(x, y, st * 0.38, 0, 7); c.fill() }
    }
  }
}


// ---------- the works list's scrollbar ----------
// keeps the thumb in step with the list, and lets you drag it or click the track.
// Returns a cleanup function for React's useEffect.

export function attachScrollbar(list: HTMLElement, track: HTMLElement, thumb: HTMLElement) {
  const sync = () => {
    const view = list.clientHeight, all = list.scrollHeight, room = track.clientHeight
    const size = Math.max(28, room * Math.min(1, view / all)) // thumb shows how much fits
    thumb.style.height = `${size}px`
    thumb.style.top = `${all > view ? (list.scrollTop / (all - view)) * (room - size) : 0}px`
    thumb.style.visibility = all > view + 1 ? 'visible' : 'hidden' // nothing to scroll, no thumb
  }
  // drag the thumb
  const onDown = (e: PointerEvent) => {
    e.preventDefault()
    thumb.setPointerCapture(e.pointerId)
    const y0 = e.clientY, s0 = list.scrollTop
    const ratio = (list.scrollHeight - list.clientHeight) / (track.clientHeight - thumb.offsetHeight || 1)
    const move = (ev: PointerEvent) => { list.scrollTop = s0 + (ev.clientY - y0) * ratio }
    const up = () => { thumb.removeEventListener('pointermove', move); thumb.removeEventListener('pointerup', up) }
    thumb.addEventListener('pointermove', move)
    thumb.addEventListener('pointerup', up)
  }
  // click the track to jump a page
  const onTrack = (e: PointerEvent) => {
    if (e.target !== track) return
    const r = thumb.getBoundingClientRect()
    list.scrollBy({ top: (e.clientY < r.top ? -1 : 1) * list.clientHeight * 0.9, behavior: 'smooth' })
  }
  list.addEventListener('scroll', sync, { passive: true })
  const ro = new ResizeObserver(sync); ro.observe(list) // list resized
  const mo = new MutationObserver(() => requestAnimationFrame(sync)); mo.observe(list, { childList: true, subtree: true }) // content changed
  thumb.addEventListener('pointerdown', onDown)
  track.addEventListener('pointerdown', onTrack)
  sync()
  return () => {
    list.removeEventListener('scroll', sync); ro.disconnect(); mo.disconnect()
    thumb.removeEventListener('pointerdown', onDown); track.removeEventListener('pointerdown', onTrack)
  }
}