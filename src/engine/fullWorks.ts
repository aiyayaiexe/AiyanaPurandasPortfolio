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

// sparkles across the space between the title and the right edge.
// Each is [across 0–1, down 0–1, size compared to the banner's height]
const STARS: [number, number, number][] = [
  [0.02, 0.3, 0.2], [0.16, 0.7, 0.13], [0.3, 0.36, 0.36], [0.46, 0.74, 0.18],
  [0.58, 0.24, 0.12], [0.7, 0.56, 0.3], [0.84, 0.26, 0.16], [0.95, 0.7, 0.22],
]

// a repeatable random number generator, so the sparkles come out the same every time
function seeded(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
}

// one sparkle made of dots, on the same grid and with the same dots as the title (and your name):
// a four-point star with curved sides, solid in the middle and thinning out to a few dots along
// each ray. Adds [x, y] to dots
function sparkleDots(dots: number[][], cx: number, cy: number, R: number, gap: number, rnd: () => number, o: number) {
  const q = 0.5 // how curved the sides are (smaller = thinner, pointier rays)
  const sx = o + Math.round((cx - o) / gap) * gap, sy = o + Math.round((cy - o) / gap) * gap // snap the middle onto the title's grid
  for (let y = -R; y <= R; y += gap) for (let x = -R; x <= R; x += gap) {
    const gx = Math.round(x / gap) * gap, gy = Math.round(y / gap) * gap
    const d = (Math.abs(gx) ** q + Math.abs(gy) ** q) ** (1 / q) / R // 0 in the middle → 1 at the star's edge
    if (d > 1) continue
    const onRay = gx === 0 || gy === 0 // the centre lines always keep their dots, so the rays read
    const keep = d < 0.4 || onRay ? 1 : ((1 - d) / 0.6) ** 0.8 // solid in the middle, fewer towards the tips
    if (rnd() > keep) continue
    dots.push([sx + gx, sy + gy])
  }
}

// the banner's dots: the dotted "full works" title and dotted sparkles. They react to the mouse the
// same way your name does on the start screen: pushed away with a little swirl, swelling up, then
// gliding home. The canvas is bigger than the banner by PAD on every side, so pushed dots can
// move past the banner's edges instead of being cut off. Call layout() again when the size or fonts change.
export const BANNER_PAD = 80

export function bannerDots(canvas: HTMLCanvasElement, title: string) {
  // every dot: where it belongs (hx, hy), its size (r), the mouse's push on it (px, py, pz)
  // and how far it currently is from home (ox, oy)
  let hx = new Float32Array(0), hy = hx, r = hx, px = hx, py = hx, pz = hx, ox = hx, oy = hx
  let n = 0, w = 0, h = 0, moving = false
  const mouse = { x: -9999, y: -9999 } // in the canvas's own pixels; far away until the mouse moves
  const c = canvas.getContext('2d')!
  const P = BANNER_PAD

  function layout() {
    w = canvas.clientWidth; h = canvas.clientHeight
    const bw = w - P * 2, bh = h - P * 2 // the banner's own size, inside the padding
    if (bw <= 0 || bh <= 0) return
    const pr = devicePixelRatio
    canvas.width = w * pr; canvas.height = h * pr
    c.setTransform(pr, 0, 0, pr, 0, 0)
    const dots: number[][] = [] // [x, y]

    // 1. the title in Playfair italic, traced into dots like the name on the start screen
    const t = document.createElement('canvas'); t.width = w; t.height = h
    const tc = t.getContext('2d', { willReadFrequently: true })!
    const fs = Math.min(bh * 0.5, bw * 0.1) // title size
    const st = Math.max(3, Math.round(fs / 22)) // gap between dots
    tc.font = `italic 800 ${fs}px "Playfair Display", serif`
    const tm = tc.measureText(title) // centre the letters themselves (not the font's empty space) up and down
    tc.fillText(title, P + 2, P + (bh + tm.actualBoundingBoxAscent - tm.actualBoundingBoxDescent) / 2)
    const td = tc.getImageData(0, 0, w, h).data
    for (let y = P % st; y < h; y += st) for (let x = P % st; x < w; x += st)
      if (td[(y * w + x) * 4 + 3] > 110) dots.push([x, y])

    // 2. the sparkles, from just after the title to the right edge, kept clear of the banner's edges
    const rnd = seeded(7)
    const x0 = P + 2 + tm.width + bw * 0.04, x1 = P + bw - 8, m = bh * 0.06
    for (const [f, y, size] of STARS) {
      const R = bh * size * 1.3
      const x = Math.min(Math.max(x0 + (x1 - x0) * f, x0 + R), x1 - R)
      sparkleDots(dots, x, P + Math.min(Math.max(bh * y, R + m), bh - R - m), R, st, rnd, P % st)
    }

    n = dots.length
    hx = new Float32Array(n); hy = new Float32Array(n); r = new Float32Array(n)
    px = new Float32Array(n); py = new Float32Array(n); pz = new Float32Array(n)
    ox = new Float32Array(n); oy = new Float32Array(n)
    dots.forEach(([x, y], i) => { hx[i] = x; hy[i] = y; r[i] = st * 0.38 }) // every dot the same size, like the title
    draw()
  }

  function draw() {
    c.clearRect(0, 0, w, h)
    c.fillStyle = INK
    c.beginPath()
    for (let i = 0; i < n; i++) {
      const x = hx[i] + ox[i], y = hy[i] + oy[i], rr = r[i] * (1 + pz[i] * 0.5) // pushed dots swell, like coming towards you
      c.moveTo(x + rr, y); c.arc(x, y, rr, 0, 7)
    }
    c.fill()
  }

  // each frame, the same maths as the name on the start screen (First in particles.ts):
  // work out a push away from the mouse (with a little swirl), ease the push towards it,
  // then ease each dot towards home + push. No bouncing, just gliding
  let raf = 0, last = performance.now()
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(now - last, 50); last = now
    const unit = innerHeight / 8.28 // pixels per 3D unit, so the reach and push match the start screen
    const R = 0.9 * unit // mouse reach
    const near = mouse.x > -R && mouse.x < w + R && mouse.y > -R && mouse.y < h + R
    if (!near && !moving) return // nothing to do: skip drawing
    const ease = 1 - Math.exp(-dt / 120), pushEase = 1 - Math.exp(-dt / 55)
    moving = false
    for (let i = 0; i < n; i++) {
      let tx = 0, ty = 0, tz = 0 // the push this dot should have, 0 unless the mouse is close
      if (near) {
        const dx = hx[i] - mouse.x, dy = hy[i] - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < R * R) {
          const d = Math.sqrt(d2) + 1e-4
          const f = (1 - d / R) ** 1.6 * 0.7 // push strength
          const swirl = f * 0.35 // a bit sideways, so it spins instead of just popping
          tx = ((dx / d) * f - (dy / d) * swirl) * unit
          ty = ((dy / d) * f + (dx / d) * swirl) * unit
          tz = f * 1.4
        }
      }
      px[i] += (tx - px[i]) * pushEase; py[i] += (ty - py[i]) * pushEase; pz[i] += (tz - pz[i]) * pushEase
      ox[i] += (px[i] - ox[i]) * ease; oy[i] += (py[i] - oy[i]) * ease
      if (Math.abs(ox[i]) + Math.abs(oy[i]) + pz[i] > 0.05) moving = true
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