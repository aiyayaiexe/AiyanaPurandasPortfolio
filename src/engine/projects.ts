import * as THREE from 'three'
import { clamp, smooth, win } from './setup'
import type { Stage } from './setup'
import { isVideo, blurOnLoop } from './fullWorks'
export type CardProject = { title: string; tags: string; year: string; image: string }
// what a card needs from each project in App

type Picture = HTMLImageElement | HTMLVideoElement

// loads a photo or a video, then hands it to done()
function loadPicture(file: string, done: (pic: Picture) => void) {
  if (!file) return // nothing yet, keep the placeholder
  if (!isVideo(file)) {
    const img = new Image() // an image that isn't on the page
    img.onload = () => done(img)
    img.src = file // setting src is what starts it loading
    return
  }
  const v = document.createElement('video') // a video that isn't on the page
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
  v.onloadeddata = () => done(v)
  v.src = file
}

// draws one card onto cv
function drawCard(cv: HTMLCanvasElement, pr: CardProject, _i: number, img: Picture | null) {
  // cv = the canvas to paint on, pr = the project, _i = its number (not shown on the card any more), img = the loaded photo or null (not loaded yet)
  // Picture | null means "a picture OR nothing"

  const w = cv.width, h = cv.height
  const x = cv.getContext('2d')! // the 2D paint tool, ! = "trust me, it exists"

  if (img) { // photo, cropped to fill the card
    const iw = img instanceof HTMLVideoElement ? img.videoWidth : img.width
    const ih = img instanceof HTMLVideoElement ? img.videoHeight : img.height
    const s = Math.max(w / iw, h / ih)
    // a quick blur as a video loops back to the start, so the jump doesn't look like a glitch
    if (img instanceof HTMLVideoElement && img.duration && blurOnLoop(img.src)) {
      const edge = Math.min(img.currentTime, img.duration - img.currentTime) // seconds from the start or end
      if (edge < 0.35) x.filter = `blur(${(1 - edge / 0.35) * 14}px)`
    }
    x.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s)
    x.filter = 'none'
    // draw it centred
  } else { // placeholder until the photo loads
    const g = x.createLinearGradient(0, 0, w * 0.4, h) // a diagonal gradient
    g.addColorStop(0, '#1b1f2e') 
    g.addColorStop(1, '#3a3f5c') 
    x.fillStyle = g
    x.fillRect(0, 0, w, h) // fill the whole card with it
  }

  // dark fades at the top and bottom so the white text is readable on any photo
  const top = x.createLinearGradient(0, 0, 0, h * 0.35) // top 35% of the card, going down
  top.addColorStop(0, 'rgba(0,0,0,.45)') // 45% black at the very top…
  top.addColorStop(1, 'rgba(0,0,0,0)') // fading to see-through
  x.fillStyle = top
  x.fillRect(0, 0, w, h * 0.35)
  const bottom = x.createLinearGradient(0, h * 0.7, 0, h) // bottom 30%
  bottom.addColorStop(0, 'rgba(0,0,0,0)') // see-through
  bottom.addColorStop(1, 'rgba(0,0,0,.5)') // to 50% black at the very bottom
  x.fillStyle = bottom
  x.fillRect(0, h * 0.7, w, h * 0.3)

  x.fillStyle = '#fff' // white text and on
  x.font = '600 88px "Inter Tight", sans-serif' // same as CSS font
  x.fillText(pr.title, 48, 128) // the title
  x.font = '22px "JetBrains Mono", monospace' // the techy font for the small labels
  x.globalAlpha = 0.85 // everything slightly transparent
  x.fillText(pr.tags.toUpperCase(), 48, h - 48)
  x.fillText(pr.year, w - 110, h - 48) // the year, bottom right
  x.globalAlpha = 1 // back to fully solid
}


//effects

// bends the card like a page while it moves
const vertexShader = `
  uniform float uBend, uOff, uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;                                           // pass this point's spot on the card (0–1) to the next shader
    vec3 p = position;                                  // this point's position, so we can change it
    p.z -= uBend * (p.x * p.x) * 0.18;                  // curved like a barrel: the further from the middle, the further back
    p.z += sin(p.y * 1.4 + uOff * 2.0) * uOff * 0.35;   // flag-like bend as it leaves (0 for the current card)
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); // place it in 3D with perspective
  }
`
// uBend = how curved (more while scrolling fast)
// uOff  = how far this card is from the current one (0 = current, 1 = next, -1 = previous)
// uTime = seconds, so the ripple moves
// The card is a grid of 48 × 30 little squares (see PlaneGeometry below), so it can bend smoothly.

// breaks the card apart into squares as it moves away (the picture itself stays sharp)
const fragmentShader = `
  uniform sampler2D uTex;
  uniform float uOff, uOpacity;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    float o = abs(uOff);                                // distance from current, ignoring direction
    vec4 c = texture2D(uTex, vUv);                      // the card picture, always sharp (so the words never stutter)
    float n = hash(floor(vUv * vec2(64.0, 40.0)));      // a random number for each little square (64 × 40 grid)
    float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)); // distance to the nearest edge of the card
    if (n < smoothstep(0.45, 1.5, o) - edge * 0.6) discard; // dissolve: drop random squares, edges first
    gl_FragColor = vec4(c.rgb, uOpacity);               // final colour + fade
  }
`
// hash = a fake-random number for each little square, so they break away in a scattered order
// The current card (o = 0) is whole. As it moves away it breaks apart, edges first.
// "discard" = don't draw this pixel at all, so you see through the gaps.


//the cards itself

export class Cards {
  stage: Stage // the renderer/camera from setup.ts
  projects: CardProject[] // from App.tsx
  group = new THREE.Group() // holds all the cards so they can be shown/hidden together
  textures: THREE.CanvasTexture[] = [] // each card's picture, as something the graphics card can use
  images: (Picture | null)[] = [] // each project's photo or video once it loads (null until then)
  shownAt: number[] = [] // the moment of the video each card is showing, so it only repaints for a new frame
  cards: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[] = []
  // each card's 3D shape (mesh) and its shader settings (mat). = [] means they all start empty.

  // runs once, when setup.ts does `new Cards(stage, projects)`
  constructor(stage: Stage, projects: CardProject[]) {
    this.stage = stage // save them so update() can use them
    this.projects = projects
    stage.scene.add(this.group) // put the group in the 3D world

    projects.forEach((pr, i) => { // for every project:
      const cv = document.createElement('canvas') // a hidden canvas to paint on
      cv.width = 1024; cv.height = 640 // the card picture's size in pixels (16:10 shape, same as the 3D card)
      drawCard(cv, pr, i, null) // paint the card (placeholder for now, no photo yet)…
      const tex = new THREE.CanvasTexture(cv) // …and turn the canvas into a texture
      tex.generateMipmaps = true
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.anisotropy = 8
      // how to shrink the picture when the card is small: from ready-made smaller copies of it (mipmaps),
      // so the words stay steady instead of shimmering/jittering as the card and camera move

      const mat = new THREE.ShaderMaterial({
        vertexShader, fragmentShader, transparent: true, side: THREE.DoubleSide,
        // transparent so it can fade, DoubleSide so you still see it when it tilts away
        uniforms: { uTex: { value: tex }, uBend: { value: 1 }, uOff: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 1 } },
        // starting values for the shader. update() changes them every frame.
      })
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1, 48, 30), mat)
      
      this.group.add(mesh) // add it to the group
      this.textures.push(tex) // remember the texture…   push = add to the end of a list
      this.images.push(null) // …no photo yet…
      this.cards.push({ mesh, mat }) // …and the mesh + material

      // load the photo or video, then redraw the card with it
      loadPicture(pr.image, (pic) => { this.images[i] = pic; this.redraw(i) })
    })
  }

  // repaint card i (with its photo if loaded) and send the new picture to the graphics card
  redraw(i: number) {
    drawCard(this.textures[i].image as HTMLCanvasElement, this.projects[i], i, this.images[i])
    this.textures[i].needsUpdate = true // tells three.js the picture changed
  }

  // repaint every card 
  redrawAll() { this.projects.forEach((_, i) => this.redraw(i)) }
  // _ = "I don't need this value" (the project itself). Only i is used.

  // plays card i's video while you're on it (on = true) and paints each new frame onto the card
  playVideo(i: number, on: boolean) {
    const v = this.images[i]
    if (!(v instanceof HTMLVideoElement)) return // it's a photo, or not loaded yet
    if (!on) { if (!v.paused) v.pause(); return }
    if (v.paused) v.play().catch(() => {}) // catch = fine if the browser says no
    if (v.readyState < 2 || v.currentTime === this.shownAt[i]) return // no new frame yet
    this.shownAt[i] = v.currentTime
    this.redraw(i)
  }

  // runs every frame. full = how much the full works page is covering this one (0 to 1)
  update(p: number, vel: number, time: number, full: number) {
    const vis = win(p, 0.85, 5.15, 0.6) // the works page (5 projects)
    this.group.visible = vis > 0.001 // hide all cards when not on it
    const watching = this.group.visible && full < 0.5
    this.cards.forEach((_, i) => this.playVideo(i, watching && Math.abs(i - (p - 1)) < 0.8)) // only the card you're on plays
    if (!this.group.visible) return // and skip the rest

    const { view } = this.stage // screen size in 3D units
    const q = p - 1 // 0 = first project
    // works starts at p = 1, so q counts projects: 0 = first, 1 = second, 1.5 = between them
    // the card sits in the same box as the resume page's panel: from the end of the left column
    // to the page's right edge (the same gap as on the left), centred top to bottom
    const iw = innerWidth, ih = innerHeight
    const box = cardBox(iw, ih)
    const wide = iw >= 768 // phones keep the old size and spot
    const s = wide ? box.cardH * view.W / iw : Math.min(view.W * 0.5, view.H * 0.95, 6.2) // card size
    const cx = wide ? ((box.left + box.right) / 2 / iw - 0.5) * view.W : view.W * 0.14 // middle of the box
    const cy = wide ? (0.5 - (box.top + box.cardH / 2) / ih) * view.H : 0

    this.cards.forEach(({ mesh, mat }, i) => { // for each card:
      const off = i - q // 0 = current card, 1 = next, -1 = previous
      mesh.scale.set(s, s, s) // make it card size

      mesh.position.set(cx + off * 0.25, cy - off * s * 0.95, -Math.abs(off) * 1.4)
      // the next/previous cards sit further away, so they don't cover the one you're on
     
      mesh.rotation.set(off * 0.42, -0.08 + off * 0.05, off * 0.07 - vel * 2)
      // tilt cards that aren't current, and twist slightly with scroll speed (vel)
      // (rotation is in radians: 0.42 ≈ 24 degrees)

      mat.uniforms.uOff.value = off // tell the shaders how far away it is (bend + pixelate + dissolve)
      mat.uniforms.uTime.value = time // for the ripple
      mat.uniforms.uBend.value = 1 + clamp(Math.abs(vel) * 30, 0, 3) // bends more the faster you scroll
      mat.uniforms.uOpacity.value = vis * (1 - smooth(1.4, 2.2, Math.abs(off)))
      // fade with the page, and fade out cards more than ~1.5 away
      mesh.visible = Math.abs(off) < 2.4 // don't draw cards far away at all
    })
  }
}
// where the main card goes on a wide screen, in pixels. Matches the Resume grid in App.tsx
// (page padding, a 32% left column, a 4% gap, 96px top and 60px bottom), so both pages line up.
// App.tsx also uses this to put the "Selected work" text level with the top of the card.
export function cardBox(iw: number, ih: number) {
  const pad = Math.min(Math.max(19, iw * 0.026), 40) // --spacing-pad
  const inner = iw - pad * 2
  const left = pad + Math.max(300, inner * 0.32) + inner * 0.04
  const right = iw - pad
  const boxH = ih - 96 - 60
  const cardH = Math.min((right - left) / 1.6, boxH) // the card is 1.6 wide × 1 tall
  const top = 96 + (boxH - cardH) / 2
  return { left, right, top, cardH }
}