// everything for the full works page that isn't layout:
// the project list, its background colours and the dotted banner.
// The layout itself is in App.tsx (FullWorks).


// ---------- projects ----------
// The main page's "Selected work" still uses PROJECTS in App.tsx — the first three here match it.

export type Category = 'games' | 'web' | '3d' | 'design'

export type WorkProject = {
  id: string // a short name for the project, no spaces
  title: string
  cats: Category[]
  date: string // yyyy-mm-dd, used for sorting and shown as 2026. 11. 13.
  tagline: string
  blurb: string
  tech: string[]
  image?: string // put photos in public/projects/ — leave out to show the photo placeholder
  play?: string // itch.io / live link
  source?: string // github link

  // the project's own page ("open ↗"). Each part only shows once you fill it in
  about?: string // why you made it, what it's for
  made?: string // how it's made
  role?: string // e.g. 'solo — design, modeling and code'
  process?: { image: string; caption: string }[] // pictures in public/projects/ with a caption each
  learned?: string // what you learned / would do differently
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

// the banner: the dotted "full works" title with dotted sparkles beside it, drawn the same way the
// main page traces your name — draw shapes on a hidden canvas, then put a dot on every inked spot

const INK = '#3A2A42' // dark dots (same as the full works text colour)
const SOFT = '#9B7BC8' // lighter lilac dots on the soft edges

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

// sparkles across the space between the title and the right edge (x0 … x1).
// Each is [across 0–1, down 0–1, size, short diagonal rays?] and is kept clear of the edges
const STARS: [number, number, number, boolean][] = [
  [0.02, 0.3, 0.2, true], [0.16, 0.7, 0.13, false], [0.3, 0.36, 0.36, true], [0.46, 0.74, 0.18, true],
  [0.58, 0.24, 0.12, false], [0.7, 0.56, 0.3, true], [0.84, 0.26, 0.16, true], [0.95, 0.7, 0.22, true],
]

function stars(c: CanvasRenderingContext2D, x0: number, x1: number, h: number) {
  const m = h * 0.08 // gap kept from the edges
  for (const [f, y, r, diag] of STARS) {
    const R = h * r
    const x = Math.min(Math.max(x0 + (x1 - x0) * f, x0 + R), x1 - R)
    sparkle(c, x, Math.min(Math.max(h * y, R + m), h - R - m), R, diag ? 0.42 : 0)
  }
}

// the banner's dots. The title's dots get pushed away by the mouse and spring back,
// like your name on the start screen. Call layout() again when the size or fonts change.
export function bannerDots(canvas: HTMLCanvasElement, title: string) {
  // every dot: where it belongs (hx, hy), how far it's been pushed (ox, oy), its speed (vx, vy),
  // size (r), colour (0 = INK, 1 = SOFT) and whether the mouse can push it (title dots only)
  let hx = new Float32Array(0), hy = hx, ox = hx, oy = hx, vx = hx, vy = hx, r = hx
  let soft = new Uint8Array(0), push = soft
  let n = 0, w = 0, h = 0, moving = false
  const mouse = { x: -9999, y: -9999 } // in the canvas's own pixels; far away until the mouse moves
  const c = canvas.getContext('2d')!

  function layout() {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    const pr = devicePixelRatio
    canvas.width = w * pr; canvas.height = h * pr
    c.setTransform(pr, 0, 0, pr, 0, 0)
    const dots: number[][] = [] // [x, y, size, soft?, pushable?]

    // 1. the sparkles, drawn soft on a hidden canvas to the right of the title, then turned into dots
    const m = document.createElement('canvas'); m.width = w; m.height = h
    const mc = m.getContext('2d', { willReadFrequently: true })!
    mc.fillStyle = '#fff'; mc.fillRect(0, 0, w, h)
    mc.filter = 'blur(0.7px)' // soft edges → smaller dots at the edges, bigger in the middle
    mc.fillStyle = '#000'
    const fs = Math.min(h * 0.5, w * 0.1) // title size
    const tx = 2 // title's left edge, lined up with the rest of the page
    mc.font = `italic 800 ${fs}px "Playfair Display", serif`
    stars(mc, tx + mc.measureText(title).width + w * 0.04, w - 8, h) // from just after the title to the right edge
    const d = mc.getImageData(0, 0, w, h).data
    const s = 3 // gap between dots
    for (let y = s / 2; y < h; y += s) for (let x = s / 2; x < w; x += s) {
      const v = 1 - d[((y | 0) * w + (x | 0)) * 4] / 255 // how inked this spot is, 0–1
      if (v >= 0.18) dots.push([x, y, s * 0.12 + v * s * 0.3, v > 0.5 ? 0 : 1, 0]) // more ink = bigger dot
    }

    // 2. the title in Playfair italic, traced into dots like the name on the start screen
    const t = document.createElement('canvas'); t.width = w; t.height = h
    const tc = t.getContext('2d', { willReadFrequently: true })!
    tc.font = `italic 800 ${fs}px "Playfair Display", serif`
    const tm = tc.measureText(title) // centre the letters themselves (not the font's empty space) up and down
    tc.fillText(title, tx, (h + tm.actualBoundingBoxAscent - tm.actualBoundingBoxDescent) / 2)
    const td = tc.getImageData(0, 0, w, h).data
    const st = Math.max(3, Math.round(fs / 22))
    for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st)
      if (td[(y * w + x) * 4 + 3] > 110) dots.push([x, y, st * 0.38, 0, 1])

    n = dots.length
    hx = new Float32Array(n); hy = new Float32Array(n); r = new Float32Array(n)
    ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n)
    soft = new Uint8Array(n); push = new Uint8Array(n)
    dots.forEach(([x, y, size, sf, pu], i) => { hx[i] = x; hy[i] = y; r[i] = size; soft[i] = sf; push[i] = pu })
    draw()
  }

  function draw() {
    c.clearRect(0, 0, w, h)
    for (const [colour, which] of [[INK, 0], [SOFT, 1]] as const) {
      c.fillStyle = colour
      c.beginPath()
      for (let i = 0; i < n; i++) {
        if (soft[i] !== which) continue
        const x = hx[i] + ox[i], y = hy[i] + oy[i]
        c.moveTo(x + r[i], y); c.arc(x, y, r[i], 0, 7)
      }
      c.fill()
    }
  }

  // each frame: push title dots near the mouse, spring every pushed dot back home
  const reach = 70 // how close the mouse has to be, in pixels
  let raf = 0
  function frame() {
    raf = requestAnimationFrame(frame)
    const near = mouse.x > -reach && mouse.x < w + reach && mouse.y > -reach && mouse.y < h + reach
    if (!near && !moving) return // nothing to do: skip drawing
    moving = false
    for (let i = 0; i < n; i++) {
      if (push[i] && near) {
        const dx = hx[i] + ox[i] - mouse.x, dy = hy[i] + oy[i] - mouse.y, dd = Math.hypot(dx, dy) + 1e-4
        if (dd < reach) { const f = (1 - dd / reach) * 2.2; vx[i] += (dx / dd) * f; vy[i] += (dy / dd) * f }
      }
      vx[i] = (vx[i] - ox[i] * 0.06) * 0.82 // pulled back home, and slowed down
      vy[i] = (vy[i] - oy[i] * 0.06) * 0.82
      ox[i] += vx[i]; oy[i] += vy[i]
      if (Math.abs(ox[i]) + Math.abs(oy[i]) > 0.05) moving = true
    }
    draw()
  }
  const onMove = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top
  }
  addEventListener('pointermove', onMove)
  layout()
  raf = requestAnimationFrame(frame)

  return {
    layout,
    dispose() { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove) },
  }
}