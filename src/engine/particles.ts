import * as THREE from 'three'
import { makePoints, clamp, smooth, win } from './setup'
// the dot maker and maths helpers from setup.ts
import type { PointCloud, Stage, Vec } from './setup'
// only the types (shapes) from setup.ts

//name particles

const MAX = 40000

export class First {
  stage: Stage // the renderer/camera from setup.ts
  P: PointCloud // the dots themselves (from makePoints)
  count = 0 // how many dots the name actually uses (set in layout)
  home = new Float32Array(MAX * 3) // where each dot belongs (x, y, z), its spot in a letter
  push = new Float32Array(MAX * 3) // how far the mouse is pushing each dot right now   
  src = new Float32Array(MAX * 2) // each dot's spot inside its word, as 0–1 across and 0–1 down
  word = new Uint8Array(MAX) // which word each dot belongs to (0 = Aiyana, 1 = Puranda)
  dotRatio = 0.01 // dot size compared to the word's height
  rnd = new Float32Array(MAX * 3).map(() => Math.random() * 2 - 1)
  // a random direction for each dot, between -1 and 1. Used when the name scatters.
  // Made once so each dot always flies the same way (no jittering).

    //runs once
  constructor(stage: Stage) {
    this.stage = stage 
    this.P = makePoints(MAX, { size: 3 }) // make 40,000 dots, base size 3
    for (let i = 0; i < MAX; i++) this.P.sz[i] = 0.85 + Math.random() * 0.2
    // give every dot a random size so look grainy, not flat
    stage.scene.add(this.P.pts) 
  }

   // trace each word once: put a dot on every inked pixel and remember where it sits inside its word
  layout() {
    const words = document.querySelectorAll<HTMLElement>('[data-particles] span')
    if (!words.length) return // none found, stop
    const first = this.count === 0
    let n = 0 // dots placed so far

    words.forEach((word, wi) => { // for each word (wi = 0 for Aiyana, 1 for Puranda):
      const r = word.getBoundingClientRect() // where the word sits on screen and how big it is
      const cs = getComputedStyle(word) // its actual CSS (font, size, weight…)
      const s = 300 / r.height // always trace the word 300px tall, so it gets the same dots on any screen
      const fontSize = parseFloat(cs.fontSize) * s // the font size, scaled up to match
    
      const pad = 120 // extra room around the word so slanted letters and swashes don't get cut off
      const cv = document.createElement('canvas') // a hidden canvas, never added to the page
      cv.width = Math.ceil(r.width * s) + pad * 2
      cv.height = 300 + pad * 2
      const ctx = cv.getContext('2d', { willReadFrequently: true })!
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}` // italic, weight, size, font
      const ls = parseFloat(cs.letterSpacing) // letter spacing in px (NaN if it's "normal")
      if ('letterSpacing' in ctx && !isNaN(ls)) ctx.letterSpacing = `${ls * s}px` // scaled up too
      const m = ctx.measureText(word.textContent ?? '')
      ctx.fillText(word.textContent ?? '', pad, pad + m.fontBoundingBoxAscent) // draw the word inside the padding

      const step = Math.max(2, Math.round(fontSize / 30)) // gap between dots
      const data = ctx.getImageData(0, 0, cv.width, cv.height).data
      // every pixel of the canvas as one long list: r, g, b, a, r, g, b, a, …
      for (let y = 0; y < cv.height && n < MAX; y += step) { // go down the rows…
        for (let x = 0; x < cv.width && n < MAX; x += step) { // go across each row
          if (data[(y * cv.width + x) * 4 + 3] < 120) continue
          this.src[n * 2] = (x - pad) / (r.width * s) // how far across the word this dot is (0–1, a bit outside is fine)
          this.src[n * 2 + 1] = (y - pad) / 300 // how far down
          this.word[n] = wi // which word it's in
          n++ // one more dot placed
        }
      }
      this.dotRatio = (step * 0.95) / 300 // dot size, just under the gap, as a fraction of the word's height
    })

    this.count = n // remember how many we used
    this.P.geo.setDrawRange(0, n) // only draw the first n dots, not all 40,000
    this.place(false)

    if (first) { // if first time start scattered so the name assembles
      for (let i = 0; i < n * 3; i++) this.P.pos[i] = this.home[i] + this.rnd[i] * 6
    }
  }

  // put every dot's home where its word is right now. Runs after tracing, and on every resize.
  // follow = true moves the dots along with their homes, so the name stays locked in place
  place(follow: boolean) {
    const words = document.querySelectorAll<HTMLElement>('[data-particles] span')
    if (!words.length) return
    const boxes = Array.from(words, (w) => w.getBoundingClientRect()) // each word's spot on screen right now
    for (let i = 0; i < this.count; i++) {
      const j = i * 3
      const r = boxes[this.word[i]] // the box of this dot's word
      const w = this.stage.toWorld(r.left + this.src[i * 2] * r.width, r.top + this.src[i * 2 + 1] * r.height)
      // the same spot inside the word, at the word's new size, turned into 3D units
      if (follow) { // shift the dot by however much its home moved
        this.P.pos[j] += w.x - this.home[j]
        this.P.pos[j + 1] += w.y - this.home[j + 1]
      }
      this.home[j] = w.x
      this.home[j + 1] = w.y
      this.home[j + 2] = 0 // flat, facing you
    }
    this.P.mat.uniforms.uSize.value = this.dotRatio * boxes[0].height // dots grow/shrink with the words
  }

  // runs every frame
  update(p: number, ink: THREE.Color, mouse: Vec, dt: number) {
    const vis = win(p, -1, 0.05, 0.9) // fully visible on the front page, fades as you leave
    this.P.pts.visible = vis > 0.001 // hide completely when faded out
    if (!this.P.pts.visible) return // and skip the work below (saves speed)
    this.P.mat.uniforms.uOpacity.value = vis // fade
    this.P.mat.uniforms.uTint.value.copy(ink) // dots use your current text colour

    const scatter = smooth(0.05, 0.9, p) * 9 // dots fly apart as you leave the page 
    const R = 0.9 // mouse reach: how close before dots get pushed
    const ease = 1 - Math.exp(-dt / 120) // how fast dots glide home 
    const pushEase = 1 - Math.exp(-dt / 55) // how fast the push reacts 
    const { pos } = this.P // short name for the dot positions

    for (let i = 0; i < this.count; i++) { // for every dot:
      const j = i * 3 // where its x is in the lists (y is j+1, z is j+2)

      // where itshould be
      const hx = this.home[j] + this.rnd[j] * scatter
      const hy = this.home[j + 1] + this.rnd[j + 1] * scatter
      const hz = this.rnd[j + 2] * scatter * 0.8

      const dx = hx - mouse.x, dy = hy - mouse.y, d2 = dx * dx + dy * dy
      // distance from the mouse 
      let px = 0, py = 0, pz = 0 // the push, 0 unless the mouse is close
      if (d2 < R * R) { // push away from the mouse, with a slight swirl
        const d = Math.sqrt(d2) + 1e-4 // real distance 
        const f = (1 - d / R) ** 1.6 * .7 // push strength
        const swirl = f * 0.35 // a bit of sideways push so it spins, not just pops
        px = (dx / d) * f - (dy / d) * swirl // away + sideways
        py = (dy / d) * f + (dx / d) * swirl
        // (no push towards you: with the camera's perspective that made the name lean to one side)
      }

      // move the push part of the way toward the new push
      this.push[j] += (px - this.push[j]) * pushEase
      this.push[j + 1] += (py - this.push[j + 1]) * pushEase
      this.push[j + 2] += (pz - this.push[j + 2]) * pushEase

      // move the dot part of the way toward 
      pos[j] += (hx + this.push[j] - pos[j]) * ease // glide, no bounce
      pos[j + 1] += (hy + this.push[j + 1] - pos[j + 1]) * ease
      pos[j + 2] += (hz + this.push[j + 2] - pos[j + 2]) * ease
    }
    this.P.geo.attributes.position.needsUpdate = true
    // tell three.js the positions changed so it sends them to the graphics card
  }
}


//floating specks
export class Second {
  stage: Stage
  P: PointCloud
  n: number // how many specks
  v: Float32Array // each speck's speed (x, y), so it drifts instead of teleporting
  base: Float32Array // each speck's normal size
  life: Float32Array // 0 → 1 while a speck fades in after appearing

  constructor(stage: Stage, n = 500) { // the most specks any page shows
    this.stage = stage
    this.n = n
    this.P = makePoints(n, { size: 2.4 })
    this.v = new Float32Array(n * 2) // all speeds start at 0
    this.base = new Float32Array(n)
    this.life = new Float32Array(n).fill(1) // the first batch starts fully visible
    for (let i = 0; i < n; i++) {
      this.base[i] = 0.3 + Math.random() * 1.2 // random sizes
      this.place(i) // put it somewhere random on screen
    }
    stage.scene.add(this.P.pts)
  }

  // put speck i at a random spot on screen, standing still
  place(i: number) {
    const { W, H } = this.stage.view
    this.P.pos[i * 3] = (Math.random() - 0.5) * W * 1.1 // anywhere across the screen
    this.P.pos[i * 3 + 1] = (Math.random() - 0.5) * H * 1.1 // anywhere top to bottom
    this.P.pos[i * 3 + 2] = (Math.random() - 0.5) * 8 // depth -4 to 4, so some look further away
    this.v[i * 2] = 0
    this.v[i * 2 + 1] = 0
  }

  update(p: number, ink: THREE.Color, mouse: Vec, time: number, full = 0) {
    // how many specks show on each page — they fade in and out one by one between pages.
    // Only on the start screen and contact; none on selected work, resume, skills or full works
    const start = 1 - smooth(0.3, 0.75, p) // the start screen
    const contact = smooth(8.9, 9.3, p) // the contact page (9.5)
    const count = (500 * start + 500 * contact) * (1 - full)
    this.P.mat.uniforms.uOpacity.value = .7
    this.P.mat.uniforms.uTint.value.copy(ink)
    this.P.pts.visible = count > 1
    // no early return: they keep drifting even while hidden, so they never freeze or jump

    const { pos, sz } = this.P
    const hw = this.stage.view.W * 0.6, hh = this.stage.view.H * 0.6 // just past the screen edges

    for (let i = 0; i < this.n; i++) {
      const j = i * 3, k = i * 2
      const s = (10 - pos[j + 2]) / 10 // specks further back look closer to the middle, so match things to their depth
      const depth = 0.7 + (pos[j + 2] + 4) * 0.075 // 0.7 far away → 1.3 close: closer specks drift faster

      // air currents: a slow wavy wind that depends on where the speck is and the time,
      // so nearby specks drift together in soft swirls instead of all going straight up
      const wx = Math.sin(pos[j + 1] * 0.6 + time * 0.25) + Math.sin(pos[j + 1] * 1.7 - time * 0.4) * 0.5
      const wy = Math.cos(pos[j] * 0.5 - time * 0.2) + Math.sin(pos[j] * 1.3 + time * 0.35) * 0.5 + 0.3 // + 0.3 = leans slightly upward
      this.v[k] += (wx * 0.002 * depth - this.v[k]) * 0.03 // ease toward the wind (small number = floatier)
      this.v[k + 1] += (wy * 0.002 * depth - this.v[k + 1]) * 0.03

      // the mouse nudges them off course
      const dx = pos[j] - mouse.x * s, dy = pos[j + 1] - mouse.y * s, d2 = dx * dx + dy * dy
      if (d2 < 0.25 * s * s) { const d = Math.sqrt(d2) + 1e-4; this.v[k] += (dx / d) * 0.003; this.v[k + 1] += (dy / d) * 0.003 }

      pos[j] += this.v[k] // move by its speed
      pos[j + 1] += this.v[k + 1]

      // drifted off screen → come back in on the opposite edge (no popping in and out)
      if (Math.abs(pos[j]) > hw * s) pos[j] = -Math.sign(pos[j]) * hw * s
      if (Math.abs(pos[j + 1]) > hh * s) pos[j + 1] = -Math.sign(pos[j + 1]) * hh * s
      
      this.life[i] = Math.min(1, this.life[i] + 0.01) // fade in over about 1.5 seconds
      const on = clamp((count - i) / 25, 0, 1) // speck i only shows while the page wants more than i specks
      sz[i] = this.base[i] * smooth(0, 1, this.life[i]) * on // size grows from 0, so it softly appears
    }
    this.P.geo.attributes.position.needsUpdate = true
    this.P.geo.attributes.aSize.needsUpdate = true // sizes changed too
  }
}


//falling ✦ diamonds (selected work and full works)

// the diamonds are drawn by their own little shader: each point is cut into a ✦ shape
// (four points with curved sides, like the one next to the dates) in one flat colour
const diamondVertex = `
  attribute vec3 color;
  uniform float uSize, uPR;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vColor = color;
    gl_PointSize = uSize * uPR;
    gl_Position = projectionMatrix * mv;
  }
`
const diamondFragment = `
  uniform float uOpacity;
  varying vec3 vColor;
  void main() {
    vec2 p = abs(gl_PointCoord * 2.0 - 1.0);           // -1…1 across the point, folded into one corner
    float d = pow(p.x, 0.6) + pow(p.y, 0.6);             // 1 on the curved edge of the ✦, less inside (0.6 = how plump: smaller = thinner)
    if (d > 1.0) discard;                                // outside the shape: draw nothing
    gl_FragColor = vec4(vColor, uOpacity);               // inside: one flat colour, no outline
  }
`

// the colours they come in (from the full works palette)
const SPARKLE_COLORS = ['#D877BC', '#E99BD0', '#8E6FD8', '#7A5BC0', '#8FB0F7']

export class Sparkles {
  stage: Stage
  layers: { pts: THREE.Points; mat: THREE.ShaderMaterial; pos: Float32Array; speed: Float32Array; phase: Float32Array; size: number }[] = []
  lastScroll = 0 // the full works page's scroll position last frame, in pixels

  // 44 diamonds in three sizes (size compared to the window's height)
  constructor(stage: Stage, counts: [number, number][] = [[25, 0.022], [14, 0.03], [5, 0.042]]) {
    this.stage = stage
    const { W, H } = stage.view
    for (const [n, size] of counts) {
      const pos = new Float32Array(n * 3), speed = new Float32Array(n), phase = new Float32Array(n)
      const col = new Float32Array(n * 3), tint = new THREE.Color()
      for (let i = 0; i < n; i++) {
        tint.set(SPARKLE_COLORS[i % SPARKLE_COLORS.length]).toArray(col, i * 3) // each one a colour from the list
        pos[i * 3] = (Math.random() - 0.5) * W * 1.1
        pos[i * 3 + 1] = (Math.random() - 0.5) * H * 1.2 // start spread over the whole screen
        speed[i] = 0.6 + Math.random() * 0.8 // some fall faster than others
        phase[i] = Math.random() * 6.28 // where each one is in its side-to-side sway
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
      const mat = new THREE.ShaderMaterial({
        vertexShader: diamondVertex, fragmentShader: diamondFragment, transparent: true, depthWrite: false,
        uniforms: { uSize: { value: 10 }, uPR: { value: Math.min(devicePixelRatio, 2) }, uOpacity: { value: 0 } },
      })
      const pts = new THREE.Points(geo, mat)
      pts.renderOrder = -1 // drawn first, so the project cards cover them
      pts.frustumCulled = false
      stage.scene.add(pts)
      this.layers.push({ pts, mat, pos, speed, phase, size })
    }
  }

  // is this one of the diamond layers? (so the full works fade leaves them alone)
  has(o: THREE.Object3D) { return this.layers.some((L) => L.pts === o) }

  // scroll = how far down the full works page is scrolled (pixels)
  update(p: number, time: number, full = 0, scroll = 0) {
    const vis = Math.max(win(p, 0.85, 5.15, 0.6), full) // the selected work pages, or the full works page
    const { W, H } = this.stage.view
    // scrolling the full works page carries the diamonds up/down with the page, so they don't slide against it
    const scrolled = ((scroll - this.lastScroll) / innerHeight) * H
    this.lastScroll = scroll

    for (const L of this.layers) {
      L.mat.uniforms.uOpacity.value = 0.9 * vis
      L.mat.uniforms.uSize.value = L.size * innerHeight * 0.41 // in pixels; follows the window's height
      L.pts.visible = vis > 0.01
      const n = L.speed.length
      for (let i = 0; i < n; i++) {
        const j = i * 3
        L.pos[j + 1] += -H * 0.0004 * L.speed[i] + scrolled // fall (smaller number = slower)
        L.pos[j] += Math.sin(time * 0.8 + L.phase[i]) * W * 0.0002 // sway a little side to side

        // off the bottom → back in at the top, and the other way round when scrolling up
        if (L.pos[j + 1] < -H * 0.6) { L.pos[j + 1] += H * 1.2; L.pos[j] = (Math.random() - 0.5) * W * 1.1 }
        else if (L.pos[j + 1] > H * 0.6) { L.pos[j + 1] -= H * 1.2; L.pos[j] = (Math.random() - 0.5) * W * 1.1 }
      }
      L.pts.geometry.attributes.position.needsUpdate = true
    }
  }
}


//resume background
export class Third {
  stage: Stage
  P: PointCloud
  cols: number // dots across
  rows: number // rows going back into the distance

  constructor(stage: Stage, cols = 150, rows = 36) {
    this.stage = stage
    this.cols = cols
    this.rows = rows
    this.P = makePoints(cols * rows, { size: 2.6 }) // 5400 dots
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) this.P.sz[r * cols + c] = 0.6 + (r / rows) * 0.9
    // rows further forward get bigger dots
    stage.scene.add(this.P.pts)
  }

  update(p: number, ink: THREE.Color, time: number, mouse: Vec) {
    const vis = win(p, 6.1, 6.95, 0.55) // only around the resume page
    this.P.pts.visible = vis > 0.001
    if (!this.P.pts.visible) return
    this.P.mat.uniforms.uOpacity.value = vis * 0.5 // half see-through so it stays in the background
    this.P.mat.uniforms.uTint.value.copy(ink)

    const { pos } = this.P
    const w = this.stage.view.W * 1.3 // a bit wider than the screen, so no edges show
    const drift = (p - 6.5) * 3 // rolls as you scroll past

    for (let r = 0; r < this.rows; r++) { // each row, back to front:
      const d = r / (this.rows - 1) // 0 = back row, 1 = front row
      const z = -16 + d * 15 // back rows far away (-16), front rows close (-1)
      const base = -3.5 + d * 0.3 // sits low on the screen
      for (let c = 0; c < this.cols; c++) { // each dot in the row:
        const i = (r * this.cols + c) * 3 // its place in the list
        const x = (c / (this.cols - 1) - 0.5) * w * (1.6 - d * 0.6)
        // spread across the width
        let y = base + Math.sin(x * 0.5 + r * 0.45 + time * 0.6 + drift) * Math.cos(x * 0.21 - time * 0.4) * (1.1 - d * 0.6)
        //2 waves multiplied together, moving with time and scroll.
        const dx = x - mouse.x * (1.6 - d * 0.6), dy = y - mouse.y // distance from the mouse
        y += Math.exp(-(dx * dx + dy * dy) / 0.5) * d * 0.4 // small ripple under the mouse
        pos[i] = x
        pos[i + 1] = y
        pos[i + 2] = z
      }
    }
    this.P.geo.attributes.position.needsUpdate = true
  }
}


//space thing
export class Fourth {
  group = new THREE.Group()
  // dots + glow
  P: PointCloud // the tunnel dots

  constructor(stage: Stage, n = 9000) {
    stage.scene.add(this.group)
    this.P = makePoints(n, { size: 3.2, fog: 1, blending: THREE.AdditiveBlending })
    // fog: 1 = fade far and near dots. Additive = overlapping dots add up to glow.

    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2 // a random angle around the circle
      const ring = Math.random() < 0.7 // 70% dots form rings, the rest float inside 
      const r = ring ? 3 + Math.random() * 0.25 : 1 + Math.random() * 4.5
      const z = -Math.random() * 90 // anywhere along the 90-unit tunnel
      this.P.pos[i * 3] = Math.cos(a) * r * 1.4 // cos/sin of the angle = a point on a circle
      this.P.pos[i * 3 + 1] = Math.sin(a) * r // × 1.4 on x makes it a wide oval, fits the screen
      this.P.pos[i * 3 + 2] = ring ? Math.round(z / 2.2) * 2.2 + (Math.random() - 0.5) * 0.15 : z
      // ring dots snap to every 2.2 units, so they line up into separate rings
      this.P.sz[i] = ring ? 0.6 : 0.3 + Math.random()
    }
    this.group.add(this.P.pts)

  }

  update(p: number, ink: THREE.Color, time: number) {
    const vis = win(p, 7.65, 8.35, 0.55) // only around the skills page
    this.group.visible = vis > 0.001
    if (!this.group.visible) return
    const a = smooth(6.9, 9.1, p) // how far through the tunnel you are
    this.group.position.z = a * 70 - 10 // move the tunnel toward you = you fly forward
    this.group.rotation.z = time * 0.05 + a * 0.6 // slowly spin it
    this.P.mat.uniforms.uOpacity.value = vis
    this.P.mat.uniforms.uTint.value.copy(ink)
  }
}


//contact mouse part
export class Fifth {
  stage: Stage
  P: PointCloud
  gw = 150 // grid width 
  gh = 84 // grid height 
  n: number // total dots
  push: Float32Array // mouse push per dot, like First
  home: Float32Array // where each dot lands

  constructor(stage: Stage) {
    this.stage = stage
    this.n = this.gw * this.gh // 12,600 dots

    const cv = document.createElement('canvas') // hidden canvas, one pixel per dot
    cv.width = this.gw
    cv.height = this.gh
    const x = cv.getContext('2d')!
    const lg = x.createLinearGradient(0, 0, this.gw * 0.4, this.gh) // a diagonal gradient…
    lg.addColorStop(0, '#22183F'); lg.addColorStop(0.5, '#160F2B'); lg.addColorStop(1, '#0B0717')
    x.fillStyle = lg
    x.fillRect(0, 0, this.gw, this.gh) // fill the canvas with it

    const soft = (cx: number, cy: number, r: number, c: string) => {
      //paint a soft glowing circle at (cx, cy), radius r, colour c
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r) // circle gradient
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)') // colour in the middle, see-through at the edge
      x.fillStyle = g
      x.fillRect(0, 0, this.gw, this.gh)
    }
    soft(this.gw * 0.72, this.gh * 0.3, this.gw * 0.5, 'rgba(105,68,170,.5)') // top right
    soft(this.gw * 0.2, this.gh * 0.75, this.gw * 0.45, 'rgba(70,42,125,.45)') // bottom left
    soft(this.gw * 0.5, this.gh * 0.95, this.gw * 0.5, 'rgba(42,42,115,.4)') // blue-ish, bottom
    const d = x.getImageData(0, 0, this.gw, this.gh).data // read every pixel's colour

    this.P = makePoints(this.n, { size: 1, useColor: 1 }) // useColor: 1 = each dot gets its own colour
    this.push = new Float32Array(this.n * 3)
    this.home = new Float32Array(this.n * 3)
    for (let i = 0; i < this.n; i++) {
      this.P.col[i * 3] = d[i * 4] / 255 // pixel red (0–255), dot red (0–1)
      this.P.col[i * 3 + 1] = d[i * 4 + 1] / 255 // green
      this.P.col[i * 3 + 2] = d[i * 4 + 2] / 255 // blue
      this.P.sz[i] = 0.9
    }
    this.layout() // work out each dot's home on screen
    this.P.pos.set(this.home.map((v, i) => (i % 3 === 1 ? v + stage.view.H * 1.6 : v))) // start above the screen
    // copy home into the positions, but add extra height to every y (every 3rd value, starting at 1)
    stage.scene.add(this.P.pts)
  }

  // spread the grid across the whole screen, runs again on resize
  layout() {
    const w = this.stage.view.W * 1.08, h = this.stage.view.H * 1.08 //no gaps at edges
    for (let y = 0; y < this.gh; y++) for (let x = 0; x < this.gw; x++) {
      const i = (y * this.gw + x) * 3
      this.home[i] = (x / (this.gw - 1) - 0.5) * w // spread across
      this.home[i + 1] = -(y / (this.gh - 1) - 0.5) * h // spread down (minus because 3D y goes up)
      this.home[i + 2] = -0.5 // slightly behind the text
    }
    this.P.mat.uniforms.uSize.value = ((w / this.gw) * innerHeight) / this.stage.view.H * 1.3
    // dot size = the gap between dots, in pixels, × 1.3 so they slightly overlap into a solid picture
  }

  update(p: number, mouse: Vec, dt: number) {
    const vis = win(p, 9.4, 10, 0.7) // only on the contact page
    this.P.pts.visible = vis > 0.001
    if (!this.P.pts.visible) return
    this.P.mat.uniforms.uOpacity.value = vis

    const arrive = smooth(8.5, 9.45, p) // 0 = still above the screen, 1 = landed
    const drop = this.stage.view.H * 1.3 // how high above they start
    const ease = 1 - Math.exp(-dt / 130), fallEase = 1 - Math.exp(-dt / 70), pushEase = 1 - Math.exp(-dt / 55)
    // settling, falling , and mouse push 
    const { pos } = this.P

    for (let i = 0; i < this.n; i++) {
      const j = i * 3
      const k = ((i * 7919) % 1000) / 1000 - 0.5 // a steady random number per dot
      const delay = ((i % this.gw) / this.gw) * 0.25 + (k + 0.5) * 0.35 // each dot lands at a slightly different time
      // left-to-right sweep + a bit of randomness
      const f = clamp((arrive - delay) / 0.4, 0, 1) // this dot's own progress
      const fall = (1 - f) * (1 - f) // how much it's still falling 

      // where it should be right now: home, plus however much it's still above
      const hx = this.home[j] + k * fall * 1.5 // slight side drift while falling
      const hy = this.home[j + 1] + fall * drop * (1 + (k + 0.5) * 0.6) // higher while falling
      const hz = this.home[j + 2] + fall * 2 // a bit closer while falling

      // mouse push, same idea as First
      const R = 3// bubble size (bigger = wider dome)
      const dx = hx - mouse.x, dy = hy - mouse.y, d2 = dx * dx + dy * dy
      let px = 0, py = 0, pz = 0
      if (d2 < R * R) {
        const d = Math.sqrt(d2) + 1e-4, g = (1 - d / R) ** 1.2 * 0.95, swirl = g * 0.15
        px = (dx / d) * g * 0.4 - (dy / d) * swirl // only a little sideways push, so it stays a dome
        py = (dy / d) * g * 0.4 + (dx / d) * swirl
        pz = g * 2 // how far the dome pops toward you
      }
      this.push[j] += (px - this.push[j]) * pushEase
      this.push[j + 1] += (py - this.push[j + 1]) * pushEase
      this.push[j + 2] += (pz - this.push[j + 2]) * pushEase

      const e = f < 1 ? fallEase : ease // falling dots move faster than landed ones
      pos[j] += (hx + this.push[j] - pos[j]) * e
      pos[j + 1] += (hy + this.push[j + 1] - pos[j + 1]) * e
      pos[j + 2] += (hz + this.push[j + 2] - pos[j + 2]) * e
    }
    this.P.geo.attributes.position.needsUpdate = true
  }
}