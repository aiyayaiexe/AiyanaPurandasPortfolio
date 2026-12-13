import * as THREE from 'three' //getting three.js and calling it 3

import { First, Second, Third, Fourth, Fifth} from './particles'
import { Cards } from './projects'
import type {CardProject} from './projects'
THREE.ColorManagement.enabled = false

//math stuff now on setup and not app

//to make sure it stops before going passed the start or end
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

//move part of the way toward a number
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

//move smoothly for fades
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

//fade in, stay, fade out
export const win = (p: number, from: number, to: number, edge = 0.45) =>
  smooth(from - edge, from, p) * (1 - smooth(to, to + edge, p))

//a point with x and y
export type Vec = { x: number; y: number }

//display

//makes a shader cover the whole screen
const fullScreenVertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

//runs for each pixel to decide the colors
const backgroundFragment = `
  varying vec2 vUv; 
  uniform float uTime, uAspect;
  uniform vec3 uBg, uC1, uC2, uC3;
  uniform vec2 uMouse;
  float blob(vec2 uv, vec2 c, float r) { vec2 d = uv - c; d.x *= uAspect; return exp(-dot(d, d) / (r * r)); }
  void main() {
    vec3 col = uBg;
    col = mix(col, uC1, 0.85 * blob(vUv, vec2(0.38 + 0.12 * sin(uTime * 0.07), 0.62 + 0.08 * cos(uTime * 0.09)), 0.42));
    col = mix(col, uC2, 0.75 * blob(vUv, vec2(0.22 + 0.10 * cos(uTime * 0.05), 0.25 + 0.10 * sin(uTime * 0.08)), 0.32));
    col = mix(col, uC3, 0.70 * blob(vUv, vec2(0.66 + 0.10 * sin(uTime * 0.06 + 2.0), 0.40 + 0.12 * cos(uTime * 0.05)), 0.30));
    col = mix(col, uC1, 0.45 * blob(vUv, uMouse, 0.22));
    gl_FragColor = vec4(col, 1.0);
  }
`
//the post effects like glitches or vinette on top
const postFragment = `
  varying vec2 vUv;
  uniform sampler2D tPicture;
  uniform float uVel, uTime, uFx;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    float v = clamp(abs(uVel) * 6.0, 0.0, 1.0) * uFx;              // how fast you're scrolling
    vec2 uv = vUv, c = uv - 0.5;
    uv = 0.5 + c * (1.0 - dot(c, c) * 0.12 * v);                     // lens bulge
    uv.x += sin(uv.y * 24.0 + uTime * 4.0) * 0.006 * v;              // wave
    // glitch rows: the screen is cut into 70 strips, and a few of them jump sideways.
    //   0.996 = how rare they are when still (closer to 1 = fewer; was 0.985)
    //   0.04  = how many more appear while you scroll (smaller = fewer; was 0.08)
    //   5.0   = how many times a second they change (smaller = slower; was 12.0)
    //   0.05  = how far a strip jumps (smaller = subtler; was 0.06)
    float row = floor(uv.y * 70.0);
    float tick = floor(uTime * 5.0);
    if (hash(vec2(row, tick)) > 0.996 - v * 0.04)
      uv.x += (hash(vec2(row, tick + 0.5)) - 0.5) * 0.05 * (0.2 + v);
    float s = 0.0004 + 0.007 * v;                                    // RGB split
    vec3 col = vec3(texture2D(tPicture, uv + vec2(s, 0.0)).r, texture2D(tPicture, uv).g, texture2D(tPicture, uv - vec2(s, 0.0)).b);
    col += (hash(vUv * 800.0 + uTime) - 0.5) * 0.07;                 // film grain
    col *= 1.0 - dot(c, c) * 0.55;                                   // darker edges
    gl_FragColor = vec4(col, 1.0);
  }
`

export type Colors = { bg: string; c1: string; c2: string; c3: string }

export function createDisplay(canvas: HTMLCanvasElement) {
  //draws it
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
  //for sharpness without slowing it
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  //more no color convering
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    //clear by frame not canvas
  renderer.autoClear = false

  // the 3d section to put
  const scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200)
  camera.position.z = 10
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    // A flat 2×2 rectangle. With the flat camera, it covers the whole screen
  const quad = new THREE.PlaneGeometry(2, 2)

  const picture = new THREE.WebGLRenderTarget(4, 4) // the frame is drawn here first, then post-processed

  const bgMat = new THREE.ShaderMaterial({ //decides how it should look
    vertexShader: fullScreenVertex, fragmentShader: backgroundFragment, depthTest: false, depthWrite: false,
    // depthTest/depthWrite false → this layer is always behind, never hides anything.
    uniforms: {
      uTime: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uBg: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() },
    },
  })

  const bgScene = new THREE.Scene()
  bgScene.add(new THREE.Mesh(quad, bgMat))

  const postMat = new THREE.ShaderMaterial({
    vertexShader: fullScreenVertex, fragmentShader: postFragment,
    uniforms: { tPicture: { value: picture.texture }, uVel: { value: 0 }, uTime: { value: 0 }, uFx: { value: 1 } },
    // tPicture is the hidden image from above. uFx = 0 turns the moving effects off for reduced motion.
  })
  const postScene = new THREE.Scene()
  postScene.add(new THREE.Mesh(quad, postMat))

  const view = { W: 1, H: 1 }
  // The 3D world doesn't use pixels. This stores how wide (W) and tall (H) the screen is in 3D units
  // at the centre, so effects can size themselves to fit. Filled in by resize().

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight) 
    camera.aspect = innerWidth / innerHeight 
    camera.updateProjectionMatrix() 
    picture.setSize(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio())
    view.H = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    view.W = view.H * camera.aspect 
    bgMat.uniforms.uAspect.value = camera.aspect 
    }
  resize() 
  addEventListener('resize', resize)
  
  // screen pixels to position
  const toWorld = (x: number, y: number) => ({ x: (x / innerWidth - 0.5) * view.W, y: (0.5 - y / innerHeight) * view.H })
  // Turns a mouse position in pixels into 3D units

  function render(time: number, vel: number, colors: Colors, mouseX: number, mouseY: number) {

    const b = bgMat.uniforms // short name for the background's uniforms
    b.uTime.value = time
    b.uBg.value.set(colors.bg); b.uC1.value.set(colors.c1); b.uC2.value.set(colors.c2); b.uC3.value.set(colors.c3)
    //reads a colour from text into the shader's colour value
    b.uMouse.value.set(mouseX / innerWidth, 1 - mouseY / innerHeight)
    // mouse as 0–1 across and 0–1 up (the graphics card counts up from the bottom, so flip y)

    // camera drifts slightly with the mouse
    camera.position.x = lerp(camera.position.x, (mouseX / innerWidth - 0.5) * 0.5, 0.05)
    camera.position.y = lerp(camera.position.y, (0.5 - mouseY / innerHeight) * 0.3, 0.05)
    // the gentle 3D sway
    camera.lookAt(0, 0, 0) // keep it pointed at the centre

    postMat.uniforms.uVel.value = vel // scroll speed, post effects
    postMat.uniforms.uTime.value = time

    renderer.setRenderTarget(picture) // draw background
    renderer.clear() // wipe last frame
    renderer.render(bgScene, flatCamera) // background 
    renderer.render(scene, camera) //then the particles and cards on top
    renderer.setRenderTarget(null) // then picture to the screen through the post effects
    // null = "draw to the real canvas now"
    renderer.render(postScene, flatCamera)
  }

  function dispose() {
  // Cleanup: stop listening for resizes and free the graphics card memory.
    removeEventListener('resize', resize)
    picture.dispose()
    renderer.dispose()
  }

  return { scene, view, toWorld, render, dispose }
  // Hand back the pieces the effects need. Everything else stays private inside createDisplay.
}

export type Stage = ReturnType<typeof createDisplay>
// "Whatever createDisplay returns" as a type, so particles can say they need a Stage.


//dots now

// round soft dots, runs once per dot
const vertexShader = `
  attribute vec3 color;
  attribute float aSize;
  uniform float uSize, uPR, uUseColor;
  uniform vec3 uTint;
  varying vec3 vColor;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    vColor = mix(uTint, color, uUseColor);               // one colour for all, or each dot's own colour
    gl_PointSize = uSize * aSize * uPR * (10.0 / max(-mv.z, 0.1)); // further away = smaller
    gl_Position = projectionMatrix * mv;
  }
`
//runs for the pixels in the dot
const fragmentShader = `
  uniform float uOpacity, uFog, uSoft;
  varying vec3 vColor;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - 0.5);               // distance from the dot's centre
    if (d > 0.5) discard;                                // cut the square into a circle
    float a = smoothstep(0.5, 0.5 - uSoft, d) * uOpacity; // edge: small uSoft = crisp, big = blurry glow
    a *= mix(1.0, smoothstep(70.0, 6.0, vDepth) * smoothstep(0.8, 3.0, vDepth), uFog); // fade far/near dots (fourth)
    gl_FragColor = vec4(vColor, a);
  }
`

export type PointCloud = {
// What makePoints gives back
  geo: THREE.BufferGeometry // the list of dots' data, stored on the graphics card
  mat: THREE.ShaderMaterial // the dot shader + its settings
  pts: THREE.Points // the thing added to the scene
  pos: Float32Array // x, y, z for every dot
  col: Float32Array // r, g, b for every dot
  sz: Float32Array // size multiplier for every dot
}

type Options = { size?: number; useColor?: number; fog?: number; soft?: number; blending?: THREE.Blending }
// defualt or something

export function makePoints(n: number, { size = 1, useColor = 0, fog = 0, soft = 0.06, blending = THREE.NormalBlending }: Options = {}): PointCloud {
// Makes a cloud of n dots. The { size = 1, … } part pulls the options out and gives each a default.
// blending: Normal = dots cover what's behind them; Additive = they add light (the glowing fourth).

  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(n * 3) // 3 numbers per dot (x, y, z). Float32Array = a fast list of numbers.
  const col = new Float32Array(n * 3) // 3 per dot (r, g, b)
  const sz = new Float32Array(n).fill(1) // 1 per dot, all starting at 1
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1))
  // Connect each list to the shader's attribute of that name. The number = how many values per dot

  const mat = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false, blending,
    // transparent: true, soft edges can be see-through. depthWrite: false, dots don't block each other.
    uniforms: {
      uSize: { value: size }, uPR: { value: Math.min(devicePixelRatio, 2) }, uTint: { value: new THREE.Color() },
      uUseColor: { value: useColor }, uOpacity: { value: 1 }, uFog: { value: fog }, uSoft: { value: soft },
    },
  })
  const pts = new THREE.Points(geo, mat) // Points = draw each entry as a dot (not triangles)
  pts.frustumCulled = false
  // three.js normally skips things it thinks are off-screen. Our dots move a lot, so always draw them.
  return { geo, mat, pts, pos, col, sz }
}


//brain i think

export type Frame = {
// Everything App.tsx sends to the engine each frame.
  p: number // where you are on the timeline
  vel: number // how fast you're moving through it
  time: number // seconds since the page loaded
  dt: number // milliseconds since the last frame
  colors: { bg: string; c1: string; c2: string; c3: string; text: string }
  full?: number // 0 = the timeline, 1 = the full works page is open on top
  mouseX: number // pixels
  mouseY: number
}

export function createEngine(canvas: HTMLCanvasElement, projects: CardProject[]) {
// The one function App.tsx calls, builds the stage and every effect, then hands back

  const stage = createDisplay(canvas) // renderer, camera, background, post effects
  const first = new First(stage) // "new" makes an object from a class (see particles.ts)
  const second = new Second(stage)
  second.P.pts.renderOrder = -1 // the specks are drawn first, so the project cards always cover them
  const cards = new Cards(stage, projects) // the cards from project list
  const third = new Third(stage)
  const fourth = new Fourth(stage) // the fourth reuses the card images for its walls
  const fifth = new Fifth(stage)
  const ink = new THREE.Color() // one reusable colour for the text colour

  // things that depend on screen size or fonts need redoing when those change

  first.layout() // trace the name once at the start
  fifth.layout()
    const relayout = () => { first.place(true); fifth.layout() }
  // on resize: move the name with the h1 (same dots, nothing re-traced), and re-spread the contact field
  addEventListener('resize', relayout)
  document.fonts.ready.then(() => { first.layout(); cards.redrawAll() })
  // Fonts load a moment after the page. When they're ready, redo the particle name 

  return {
    update(f: Frame) {
    // Called every frame from App.tsx with the current timeline position, speed, colours and mouse.
      ink.set(f.colors.text) // this frame's text colour (the particles use it)
      const mouse = stage.toWorld(f.mouseX, f.mouseY) // mouse in 3D units
      first.update(f.p, ink, mouse, f.dt) // move every effect for this frame
      second.update(f.p, ink, mouse, f.time, f.full ?? 0)
      cards.update(f.p, f.vel, f.time)
      third.update(f.p, ink, f.time, mouse)
      fourth.update(f.p, ink, f.time)
      fifth.update(f.p, mouse, f.dt)
      // full works page open: fade every effect except the floating specks (second)
      const k = 1 - (f.full ?? 0)
      if (k < 1) stage.scene.traverse((o) => {
        const mat = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined
        if (o !== second.P.pts && mat?.uniforms?.uOpacity) mat.uniforms.uOpacity.value *= k
      })
      stage.render(f.time, f.vel, f.colors, f.mouseX, f.mouseY) // …then draw it all
    },
    dispose() {
    // Cleanup, called from App.tsx's cleanup.
      removeEventListener('resize', relayout)
      stage.dispose()
    },
  }
}