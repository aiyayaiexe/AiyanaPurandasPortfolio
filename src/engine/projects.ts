import * as THREE from 'three'
import { clamp, smooth, win } from './setup'
import type { Stage } from './setup'
export type CardProject = { title: string; tags: string; year: string; image: string }
// what a card needs from each project in App

// draws one card
function drawCard(pr: CardProject, i: number, img: HTMLImageElement | null) {
  // pr = the project, i = its number (0, 1, 2), img = the loaded photo or null (not loaded yet)
  // HTMLImageElement | null means "a picture OR nothing"

  const w = 1024, h = 640 // the card picture's size in pixels (16:10 shape, same as the 3D card)
  const cv = document.createElement('canvas') // a hidden canvas to paint on
  cv.width = w
  cv.height = h
  const x = cv.getContext('2d')! // the 2D paint tool, ! = "trust me, it exists"

  if (img) { // photo, cropped to fill the card
    const s = Math.max(w / img.width, h / img.height)
    x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s)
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
  x.fillText(`[0${i + 1}] ${pr.tags.toUpperCase()}`, 48, h - 48)
  x.fillText(pr.year, w - 110, h - 48) // the year, bottom right
  x.globalAlpha = 1 // back to fully solid

  x.strokeStyle = '#fff' // white lines
  x.lineWidth = 2
  const corners: [number, number, number, number][] = [[24, 24, 1, 1], [w - 24, 24, -1, 1], [24, h - 24, 1, -1], [w - 24, h - 24, -1, -1]]
  
  corners.forEach(([cx, cy, sx, sy]) => { x.beginPath(); x.moveTo(cx, cy + sy * 30); x.lineTo(cx, cy); x.lineTo(cx + sx * 30, cy); x.stroke() })
  
  return cv // hand back the finished canvas (three.js turns it into a texture)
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
    p.x += sin(p.y * 3.0 + uTime * 2.0) * 0.02 * abs(uOff); // a small ripple on cards that aren't current
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); // place it in 3D with perspective
  }
`
// uBend = how curved (more while scrolling fast)
// uOff  = how far this card is from the current one (0 = current, 1 = next, -1 = previous)
// uTime = seconds, so the ripple moves
// The card is a grid of 48 × 30 little squares (see PlaneGeometry below), so it can bend smoothly.

// pixelates and dissolves the card as it moves away
const fragmentShader = `
  uniform sampler2D uTex;
  uniform float uOff, uOpacity;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    float o = abs(uOff);                                // distance from current, ignoring direction
    float px = mix(400.0, 44.0, smoothstep(0.35, 1.2, o)); // how many "big pixels" across: 400 (sharp) down to 44 (chunky)
    vec2 blocky = floor(vUv * vec2(px * 1.6, px)) / vec2(px * 1.6, px); // snap this spot to the corner of its big pixel
    vec4 c = texture2D(uTex, mix(vUv, blocky, smoothstep(0.3, 0.9, o))); // read the card picture, more blocky the further away
    float n = hash(floor(vUv * vec2(64.0, 40.0)));      // a random number for each little square (64 × 40 grid)
    float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)); // distance to the nearest edge of the card
    if (n < smoothstep(0.45, 1.5, o) - edge * 0.6) discard; // dissolve: drop random squares, edges first
    gl_FragColor = vec4(c.rgb, uOpacity);               // final colour + fade
  }
`
// hash = the same fake-random function from the post effects in setup.ts
// The current card (o = 0) is sharp and whole. As it moves away it turns blocky, then breaks apart.
// "discard" = don't draw this pixel at all, so you see through the gaps.


//the cards itself

export class Cards {
  stage: Stage // the renderer/camera from setup.ts
  projects: CardProject[] // from App.tsx
  group = new THREE.Group() // holds all the cards so they can be shown/hidden together
  textures: THREE.CanvasTexture[] = [] // each card's picture, as something the graphics card can use
  images: (HTMLImageElement | null)[] = [] // each project's photo once it loads (null until then)
  cards: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[] = []
  // each card's 3D shape (mesh) and its shader settings (mat). = [] means they all start empty.

  // runs once, when setup.ts does `new Cards(stage, projects)`
  constructor(stage: Stage, projects: CardProject[]) {
    this.stage = stage // save them so update() can use them
    this.projects = projects
    stage.scene.add(this.group) // put the group in the 3D world

    projects.forEach((pr, i) => { // for every project:
      const tex = new THREE.CanvasTexture(drawCard(pr, i, null))
      // paint the card (placeholder for now, no photo yet) and turn the canvas into a texture
      tex.minFilter = THREE.LinearFilter
      // how to shrink the picture when the card is small. Linear = simple smooth blend
      // (the default needs extra smaller copies of the image, which isn't worth it here)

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

      // load the photo, then redraw the card with it
      const img = new Image() // an image that isn't on the page
      img.onload = () => { this.images[i] = img; this.redraw(i) }
      // onload = "when it finishes loading, run this": save the photo and repaint the card with it
      img.src = pr.image // start loading (e.g. /projects/atom.jpg). Setting src is what starts it.
    })
  }

  // repaint card i (with its photo if loaded) and send the new picture to the graphics card
  redraw(i: number) {
    this.textures[i].image = drawCard(this.projects[i], i, this.images[i])
    this.textures[i].needsUpdate = true // tells three.js the picture changed
  }

  // repaint every card 
  redrawAll() { this.projects.forEach((_, i) => this.redraw(i)) }
  // _ = "I don't need this value" (the project itself). Only i is used.

  // runs every frame
  update(p: number, vel: number, time: number) {
    const vis = win(p, 0.85, 3.15, 0.6) // the works page
    this.group.visible = vis > 0.001 // hide all cards when not on it
    if (!this.group.visible) return // and skip the rest

    const { view } = this.stage // screen size in 3D units
    const q = p - 1 // 0 = first project
    // works starts at p = 1, so q counts projects: 0 = first, 1 = second, 1.5 = between them
    const s = Math.min(view.W * 0.5, view.H * 0.95, 6.2) // card size
    // half the screen width, but never taller than the screen and never bigger than 6.2

    this.cards.forEach(({ mesh, mat }, i) => { // for each card:
      const off = i - q // 0 = current card, 1 = next, -1 = previous
      mesh.scale.set(s, s, s) // make it card size

      mesh.position.set(view.W * 0.14 + off * 0.25, -off * s * 0.82, -Math.abs(off) * 1.2)
     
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