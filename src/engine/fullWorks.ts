// everything for the full works page that isn't layout:
// the project list, its background colours and the dotted banner.
// The layout itself is in App.tsx (FullWorks).


// ---------- projects ----------
// This one list runs everything: "Selected work" on the main page shows the ones marked featured: true,
// and the full works page shows all of them. Change something here and it changes in both.

export type Category = 'games' | 'web' | '3d' | 'design'

export type WorkProject = {
  id: string // a short name for the project, no spaces
  title: string
  cats: Category[]
  date: string // yyyy-mm-dd, used for sorting and shown as 11. 13. 2026.
  tagline: string
  blurb: string
  tech: string[]
  image?: string // a photo OR a video, in public/projects/ — leave out to show the placeholder
  featured?: boolean // true = also in "Selected work" on the main page (it has room for three)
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
    id: 'atom', title: 'Atomic Game', cats: ['web', 'games'], date: '2026-11-20', featured: true,
    tagline: 'A study game about electron configuration',
    blurb: 'Look at an atom, then work out its electron configuration, valence electrons and element. Five rounds, three difficulty levels and one quick peek at the periodic table per round.',
    tech: ['JavaScript', 'HTML', 'CSS'], image: 'projects/atomv1.mp4',
    play: 'https://aiyayaiexe.github.io/atomicGame/',
    source: 'https://github.com/aiyayaiexe/atomicGame',
    made: 'Built with plain HTML, CSS and JavaScript. The start screen is an atom made of drifting particles. Easy mode covers the first 20 elements, medium covers half the table and hard covers all of it. Each round is worth three points, and the periodic table closes itself after ten seconds.',
  },
  {
    id: 'nintendo', title: 'Mock Nintendo Ad', cats: ['design', '3d'], date: '2026-10-28', featured: true,
    tagline: 'One short digital ad',
    blurb: 'A short mock digital ad for Nintendo, made for practice with Illustrator, Blender and Photoshop.',
    tech: ['Illustrator', 'Blender', 'Photoshop'], image: 'projects/3dsv1.mp4',
  },
  {
    id: 'perseverance', title: 'Perseverance', cats: ['games', '3d'], date: '2026-12-15', featured: true,
    tagline: 'A climbing game about getting over it',
    blurb: 'Climb a tower of rocks and objects from my own life with nothing but a pot and a hammer. It is hard, but it can be beaten.',
    tech: ['Unity', 'Blender', 'C#', 'WebGL'], image: 'projects/persv1.mp4',
    play: 'https://aiyayaiexe.itch.io/perseverance',
    about: 'Perseverance is inspired by Getting Over It. The things you climb are objects that are significant to my life, so finishing the game means literally getting over them. I made it as my final for Core Lab Objects at Parsons.',
    made: 'I built the rock mound in Blender and lodged the objects into it, then brought it into Unity. The whole climb is seen from one fixed angle, and the sky changes from day to sunset to space as you get higher.',
  },
  {
    id: 'snakefight', title: 'SnakeFight!', cats: ['games'], date: '2026-10-22',
    tagline: 'Snake, with a story',
    blurb: 'A three-level take on Snake with cutscenes between the levels, made with a team for the Parsons game jam.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/snakev2.mp4',
    play: 'https://aiyayaiexe.itch.io/snakefight',
    source: 'https://github.com/aiyayaiexe/snakeGame',
    made: 'The snake starts each level longer than the last, and the third level has no food at all. The head, body, corners and tail switch sprites as you turn. The music cuts to its own death song when you lose.',
    role: 'Gameplay programming and Unity development. Cutscenes by my teammates.',
  },
  {
    id: 'run', title: 'Run.', cats: ['games', '3d'], date: '2026-12-01',
    tagline: 'Something is in the pool rooms with you',
    blurb: 'A first-person chase through flooded, empty pool rooms. A shadow hunts you, and it gets faster the longer you last.',
    tech: ['Unity', 'C#', 'WebGL'],
    play: 'https://aiyayaiexe.itch.io/run',
    source: 'https://github.com/aiyayaiexe/githubJam',
    about: 'Made for Game Off 2026, the game jam hosted by GitHub.',
    made: 'The shadow finds its way to you with Unity\'s NavMesh and speeds up over time. The edges of the screen darken as it gets closer, so you can feel it before you see it. A timer tracks how long you survive. Water shader by IgniteCoders.',
  },
  {
    id: 'celestial', title: 'Celestial Planes', cats: ['games', '3d'], date: '2026-11-20',
    tagline: 'Ancient bows meet space-age pistols',
    blurb: 'A Unity game set in a green mountain valley, where an elven bow and a zero-gravity pistol each come with their own story and stats.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/planesv2.mp4',
    play: 'https://aiyayaiexe.itch.io/celestial-planes',
    source: 'https://github.com/aiyayaiexe/celestialPlanes',
    about: 'My midterm for Core Lab Objects at Parsons.',
  },
  {
    id: 'coincollect', title: 'Coin Collect', cats: ['games'], date: '2026-10-23',
    tagline: 'Grab every coin before time runs out',
    blurb: 'A small Unity game: roam the level, collect all the coins and beat the clock.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/coinv1.mp4',
    play: 'https://aiyayaiexe.itch.io/week-8-coin-game',
    source: 'https://github.com/aiyayaiexe/coinsCollect',
    about: 'A class exercise in the basics of a game loop: movement, pickups, a score, a timer, and a way to win or lose.',
  },
  {
    id: 'memetracker', title: 'memeTracker', cats: ['web'], date: '2026-09-25',
    tagline: 'Hand gestures that summon memes',
    blurb: 'Make a gesture at your webcam and the matching meme pops up, all inside an MS Paint window.',
    tech: ['JavaScript', 'MediaPipe', 'HTML', 'CSS'], 
    play: 'https://aiyayaiexe.github.io/memeTracker/',
    source: 'https://github.com/aiyayaiexe/memeTracker',
    made: 'MediaPipe finds the points of your hand in the webcam video. My code checks which fingertips are above the joints below them to work out which fingers are up, then matches that to one of six gestures: point, open hand, pinky, fist, peace and three fingers.',
  },
  {
    id: 'qianyi', title: 'Meet Qianyi', cats: ['web', '3d'], date: '2026-10-07',
    tagline: 'A 3D cat you can place in your room',
    blurb: 'A one-page introduction to Qianyi, a 3D cat. Watch the video, spin the model around, or place it in your room with AR on your phone.',
    tech: ['HTML', 'CSS', 'JavaScript', 'model-viewer', 'AR'], image: 'projects/qianyiv1.mp4',
    play: 'https://aiyayaiexe.github.io/qianyi/',
    source: 'https://github.com/aiyayaiexe/qianyi',
  },
  {
    id: 'youtubediary', title: 'My YouTube Diary', cats: ['web'], date: '2026-10-25',
    tagline: 'Pick a day, see what I watched',
    blurb: 'Choose a date and get a random video from my real watch history that day, in a glossy blue page straight out of the 2000s.',
    tech: ['JavaScript', 'HTML', 'CSS', 'JSON'], image: 'projects/youtubev1.mp4',
    play: 'https://aiyayaiexe.github.io/videos/',
    source: 'https://github.com/aiyayaiexe/videos',
    made: 'The page reads a file of my YouTube history from September and October, keeps the videos from the day you pick, and plays one at random.',
  },
  {
    id: 'shihan', title: 'Shihan', cats: ['web', 'design'], date: '2026-09-06',
    tagline: 'A dojo wall, drawn in code',
    blurb: 'A wall of wooden name plaques for aikido shihan, or master instructors, drawn entirely with code. It fills with more names as the window gets wider.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/shihanp1.png',
    play: 'https://aiyayaiexe.github.io/shihan/',
    source: 'https://github.com/aiyayaiexe/shihan',
    about: 'The assignment was to recreate a memory through code. I have trained in aikido for 12 years, so I chose the nafudakake, the rack of wooden name plaques that hangs in a dojo.',
    made: 'Every plaque, peg and shadow is a simple 2D shape. Loops repeat the plaques across the page, and the names come from a list and are rotated to run down the wood.',
    learned: 'How to draw with basic shapes, loops, arrays, and rotation. My first sketch did not account for window size, so I made the wall adjust to fit, and I liked that version better.',
  },
  {
    id: 'bullethell', title: 'Bullet Hell', cats: ['games', 'web'], date: '2026-10-25',
    tagline: 'Dodge, survive, get laughed at',
    blurb: 'A short browser game: steer the blue dot, dodge the falling red squares and last as long as you can.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/bulletv1.mp4',
    play: 'https://aiyayaiexe.github.io/bulletHell/',
    source: 'https://github.com/aiyayaiexe/bulletHell',
    made: 'The player and the bullets are each their own class. Every bullet gets a random size, speed and starting point, and your score is how long you survive.',
  },
  {
    id: 'binaryclock', title: 'Binary Clock', cats: ['web', 'design'], date: '2026-10-02',
    tagline: 'The time, hidden in ones and zeros',
    blurb: 'A screen of green ones and zeros that reshuffles every second. The time shows up as the dark gap in the middle.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/binaryv1.mp4',
    play: 'https://aiyayaiexe.github.io/binaryClock/',
    source: 'https://github.com/aiyayaiexe/binaryClock',
    made: 'The time is drawn on a hidden canvas. Each digit in the grid checks that canvas and turns black if it sits on top of a number.',
  },
  {
    id: 'barclock', title: 'Bar Clock', cats: ['web', 'design'], date: '2026-09-25',
    tagline: 'A clock with no numbers',
    blurb: 'Three bars stand for the hour, minute and second. Each one grows as time passes, then starts over.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/barv1.mp4',
    play: 'https://aiyayaiexe.github.io/barClock/',
    source: 'https://github.com/aiyayaiexe/barClock',
  },
  {
    id: 'cmy', title: 'CMY', cats: ['web', 'design'], date: '2026-10-15',
    tagline: 'Three colors, always mixing',
    blurb: 'See-through cyan, magenta and yellow circles spin in and out of each other, leaving soft trails and new colors where they overlap.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/cmyv1.mp4',
    play: 'https://aiyayaiexe.github.io/cmy/',
    source: 'https://github.com/aiyayaiexe/cmy',
  },
  {
    id: 'opticalillusion', title: 'Optical Illusion', cats: ['web', 'design'], date: '2026-10-09',
    tagline: 'Stare at the red dot',
    blurb: 'Black and white diamonds nested around one red square. The image is still, but it may not look that way.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/optp1.png',
    play: 'https://aiyayaiexe.github.io/opticalIllusion/',
    source: 'https://github.com/aiyayaiexe/opticalIllusion',
  },
  {
    id: '8ball', title: '8 Ball', cats: ['web', 'design'], date: '2026-10-02',
    tagline: 'Five pool balls, one function',
    blurb: 'A row of pool balls drawn in code. One reusable function draws every ball from a list of colors and numbers.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/8ballp1.png',
    play: 'https://aiyayaiexe.github.io/8Ball/',
    source: 'https://github.com/aiyayaiexe/8Ball',
  },
]

// the ones on the main page, in the same order as the list above
export const FEATURED = WORKS.filter((w) => w.featured).slice(0, 3)

// is this file a video? (goes by the end of its name)
export const isVideo = (file: string) => /\.(mp4|mov|webm)$/i.test(file)

// does this video get a quick blur as it loops back to the start? (only the Nintendo ad's)
export const blurOnLoop = (file: string) => /3dsv1\.mp4$/i.test(file)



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