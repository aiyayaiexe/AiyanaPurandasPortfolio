import * as THREE from 'three'
import { createDisplay } from './setup'
import { Second } from './particles'

// everything for the full works page (#full) that isn't layout:
// the project list, the background, the dotted banner and the old-style scrollbar.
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


// ---------- background ----------

// the full works page's background: the same shader background and drifting specks
// (Second) as the main page, held still on the start screen's blue/purple palette

// lighter than the start screen: mostly purple and soft blue with a lilac blush, like the template
const COLORS = { bg: '#E6DEFB', c1: '#A98BEF', c2: '#8FB0F7', c3: '#D9BEF3', text: '#222849' }

export function createWorksBackground(canvas: HTMLCanvasElement) {
  const stage = createDisplay(canvas) // background blobs, grain, vignette
  const specks = new Second(stage) // the floating dust from the works section
  const ink = new THREE.Color(COLORS.text) // specks use the text colour, like the main page

  return {
    update(time: number, mouseX: number, mouseY: number) {
      // p = 1 is "on the works section" for Second, so it shows at its normal strength
      specks.update(1, ink, stage.toWorld(mouseX, mouseY), time)
      stage.render(time, 0, COLORS, mouseX, mouseY) // vel 0 = no scroll glitch on this page
    },
    dispose() {
      stage.dispose()
    },
  }
}


// ---------- banner ----------

// the banner: a dotted spiral and the dotted "full works" title, drawn the same way the
// main page traces your name — draw shapes on a hidden canvas, then put a dot on every inked spot

const INK = '#222849' // dark dots (same as the text colour)
const BLUE = '#6E8DEB' // lighter dots on the spiral's soft edges

// a repeatable "random" number from a position, so the stray dots never jump around
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n)
}

// two arms winding out from a centre, thick in the middle of each arm, thin at the ends
function spiral(c: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.8, cy = h * 0.5, R = h * 0.47, T = 2.35 * Math.PI
  for (const off of [0, Math.PI]) {
    let px: number | null = null, py = 0
    for (let t = 0.5; t <= T; t += 0.03) {
      const r = R * Math.pow(t / T, 1.05)
      const x = cx + Math.cos(t + off) * r * 1.15, y = cy + Math.sin(t + off) * r
      if (px !== null) {
        c.lineWidth = Math.max(3, h * 0.075 * Math.sin(Math.PI * Math.min(1, (t / T) * 1.15)) + 3)
        c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke()
      }
      px = x; py = y
    }
  }
  c.beginPath(); c.ellipse(cx, cy, h * 0.07, h * 0.05, 0.4, 0, 7); c.fill() // the core
  for (let i = 0; i < 26; i++) { // a few stray dots around it
    const a = hash(i, 7) * 6.28, r = R * (0.35 + hash(i, 3) * 0.75)
    c.beginPath(); c.arc(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r, 1.8, 0, 7); c.fill()
  }
}

export function paintBanner(canvas: HTMLCanvasElement, title: string) {
  const w = canvas.clientWidth, h = canvas.clientHeight, pr = devicePixelRatio
  if (!w || !h) return
  canvas.width = w * pr; canvas.height = h * pr
  const c = canvas.getContext('2d')!
  c.scale(pr, pr)
  c.clearRect(0, 0, w, h)

  // 1. the spiral, drawn soft on a hidden canvas, then turned into dots
  const m = document.createElement('canvas'); m.width = w; m.height = h
  const mc = m.getContext('2d', { willReadFrequently: true })!
  mc.fillStyle = '#fff'; mc.fillRect(0, 0, w, h)
  mc.filter = 'blur(1px)'
  mc.strokeStyle = '#000'; mc.fillStyle = '#000'; mc.lineCap = 'round'
  spiral(mc, w, h)
  const d = mc.getImageData(0, 0, w, h).data
  const s = 6 // gap between dots
  for (let y = s / 2; y < h; y += s) {
    for (let x = s / 2; x < w; x += s) {
      const v = 1 - d[((y | 0) * w + (x | 0)) * 4] / 255 // how inked this spot is, 0–1
      if (v < 0.1) continue
      c.fillStyle = v > 0.5 ? INK : BLUE
      c.beginPath(); c.arc(x, y, Math.min(s * 0.48, s * 0.14 + v * s * 0.36), 0, 7); c.fill()
    }
  }

  // 2. the title in Playfair italic, traced into dots like the name on the start screen
  const fs = Math.min(h * 0.42, w * 0.085)
  const t = document.createElement('canvas'); t.width = w; t.height = h
  const tc = t.getContext('2d', { willReadFrequently: true })!
  tc.font = `italic 800 ${fs}px "Playfair Display", serif`
  tc.fillText(title, Math.max(16, w * 0.03), h - 46)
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