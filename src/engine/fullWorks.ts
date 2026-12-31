// everything for the full works page that isn't layout:
// the project list, its background colours and the dotted banner.
// The layout itself is in App.tsx (FullWorks).


// ---------- projects ----------
// This one list runs everything: "Selected work" on the main page shows the ones named in FEATURED (below),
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
  play?: string // itch.io / live link
  source?: string // github link

  // the project's own case study page ("case study ↗"), only for projects with caseStudy: true.
  // Each part only shows once you fill it in
  caseStudy?: boolean
  about?: string // why you made it, what it's for
  made?: string // how it's made
  role?: string // e.g. 'solo — design, modeling and code'
  process?: { image: string; caption: string }[] // pictures in public/projects/ with a caption each
  learned?: string // what you learned / would do differently
}

export const CATEGORIES: [Category | 'all', string][] = [
  ['all', 'all works'], ['games', 'games'], ['web', 'web'], ['3d', '3d'], ['design', 'design'],
]

export const WORKS: WorkProject[] = [
  {
    id: 'atom', title: 'Atomic Game', cats: ['web', 'games'], date: '2026-11-20', caseStudy: true,
    tagline: 'A chemistry study game based on helping my mother study',
    blurb: 'A browser game that tests electron configuration. Players look at an atom and enter its electron configuration, number of valence electrons and element name. It has five rounds, three difficulty levels and a periodic table players can check once per round.',
    tech: ['JavaScript', 'HTML', 'CSS'], image: 'projects/atomv1.mp4',
    play: 'https://aiyayaiexe.github.io/atomicGame/',
    source: 'https://github.com/aiyayaiexe/atomicGame',
    about: 'My mother studied for medical school while I was growing up, and I helped her study. It taught me chemistry and biology at an early age and was time we spent together. I made this study game to represent that.',
    made: 'Built with HTML, CSS and JavaScript. The start screen shows an atom made of moving particles. Easy mode covers the first 20 elements, medium covers half of the periodic table and hard covers all of it. Each round is worth three points, one for each correct answer. The periodic table can be opened once per round and closes after ten seconds.',
    role: 'Solo: concept, design and code.',
    learned: 'How to structure a multi-round game in plain JavaScript, with game state, scoring and difficulty settings, and how to turn a personal story into a game concept.',
  },
  {
    id: 'nintendo', title: 'Mock Nintendo Ad', cats: ['design', '3d'], date: '2026-10-28', caseStudy: true,
    tagline: 'A short animated ad for the Nintendo 3DS',
    blurb: 'A short digital ad for the Nintendo 3DS, animated in Blender. It is the first piece of a planned campaign in different color schemes.',
    tech: ['Illustrator', 'Blender', 'Photoshop'], image: 'projects/3dsv1.mp4',
    about: 'A mock advertisement for the Nintendo 3DS. I plan to turn it into a full campaign, with more ads in other color combinations.',
    made: 'I edited the 3DS and the other objects in Photoshop before importing them, animated the ad in Blender, and used Illustrator for editing.',
    role: 'Solo: design, animation and editing.',
    learned: 'How to move assets between Photoshop, Illustrator and Blender, and how to animate a product so it reads clearly in a short ad.',
  },
  {
    id: 'perseverance', title: 'Perseverance', cats: ['games', '3d'], date: '2026-12-15', caseStudy: true,
    tagline: 'A 3D climbing game built from objects from my life',
    blurb: 'A climbing game made in Unity, in the style of Getting Over It. The player uses a hammer to climb a tower of rocks and personal objects. It is difficult, but it can be completed.',
    tech: ['Unity', 'Blender', 'C#', 'WebGL'], image: 'projects/persv1.mp4',
    play: 'https://aiyayaiexe.itch.io/perseverance',
    about: 'Every object in the tower comes from my life. The paper cranes come from folding 1,000 cranes with my mother in elementary school, after the legend. The stuffed elephant is my childhood stuffed animal, which I still have. The Ramune bottles come from when my friends and I broke them open to get the marbles out as "friendship marbles." Climbing the tower means getting over these objects.',
    made: 'I modeled the rock mound and every object in Blender, placed the objects into the mound, and built the game in Unity. The whole climb is seen from one fixed camera angle, and the sky changes from day to sunset to space as the player gets higher.',
    role: 'Solo: concept, 3D modeling, level design and programming.',
    learned: 'How to model and place a large set of 3D assets in Blender, bring them into Unity, and tune physics-based controls so a hard game still feels fair.',
  },
  {
    id: 'snakefight', title: 'SnakeFight!', cats: ['games'], date: '2026-10-22', caseStudy: true,
    tagline: 'A story-driven Snake game made by a team of seven at a game jam',
    blurb: 'A three-level Snake game with animated cutscenes between levels. It follows a famous snake who lets his popularity go to his head and, in the end, eats himself.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/snakev2.mp4',
    play: 'https://aiyayaiexe.itch.io/snakefight',
    source: 'https://github.com/aiyayaiexe/snakeGame',
    about: 'Made by a team of seven at the Games Club + ASG Game Jam (Fall 2026) at Parsons. The theme was reinvention, so we reinvented the classic Snake game with a story.',
    made: 'The snake starts each level longer than the last, and the third level has no food. The head, body, corners and tail switch sprites as the snake turns. The music switches to a separate song when the player dies.',
    role: 'Lead programmer and Unity developer: I wrote the gameplay code and built the game in Unity, and helped with the 3D assets and design. Team: Mayura Zhong (cinematic animation, Blender), Evelynn Chen Yijia (storyboards, character design, title art, 2D assets), Parker Santiago (narrative, writing), Samuel Rodriguez (music, director), Ace Castrillo (ground and death illustrations), Emma Leung (rigging assistance).',
    learned: 'How to work as the lead programmer on a team: turning other people\'s art, animation and music into one working game on a deadline.',
  },
  {
    id: 'run', title: 'Run.', cats: ['games', '3d'], date: '2026-12-01',
    tagline: 'A first-person survival game made for GitHub\'s Game Off 2026',
    blurb: 'Made for GitHub\'s Game Off 2026 game jam. The player moves through flooded pool rooms while a shadow chases them and gets faster over time. The goal is to survive as long as possible. Water shader by IgniteCoders.',
    tech: ['Unity', 'C#', 'WebGL'],
    play: 'https://aiyayaiexe.itch.io/run',
    source: 'https://github.com/aiyayaiexe/githubJam',
  },
  {
    id: 'celestial', title: 'Celestial Planes', cats: ['games', '3d'], date: '2026-11-20', caseStudy: true,
    tagline: 'A Unity gallery of 3D game weapons I modeled',
    blurb: 'A Unity scene set in a mountain valley that displays game weapons I modeled, including an elven bow and a zero-gravity pistol. Each weapon has its own backstory and stats.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/planesv2.mp4',
    play: 'https://aiyayaiexe.itch.io/celestial-planes',
    source: 'https://github.com/aiyayaiexe/celestialPlanes',
    about: 'This project combined game design and 3D asset creation. It works as a museum of game weapons, with each weapon presented alongside its story and stats.',
    made: 'I modeled every weapon myself, then built the valley scene in Unity and set up how each weapon is displayed with its information.',
    role: 'Solo: 3D modeling, scene design and Unity development.',
    learned: 'How to make game-ready 3D assets and present them in an interactive Unity scene.',
  },
  {
    id: 'coincollect', title: 'Coin Collect', cats: ['games'], date: '2026-10-23',
    tagline: 'A small Unity game about collecting coins against a timer',
    blurb: 'The player moves around a level to collect every coin before time runs out. It covers the basics of a game: movement, pickups, a score, a timer, and win and lose conditions.',
    tech: ['Unity', 'C#', 'WebGL'], image: 'projects/coinv1.mp4',
    play: 'https://aiyayaiexe.itch.io/week-8-coin-game',
    source: 'https://github.com/aiyayaiexe/coinsCollect',
  },
  {
    id: 'memetracker', title: 'memeTracker', cats: ['web'], date: '2026-09-25', caseStudy: true,
    tagline: 'A webcam site that shows a meme based on your hand gesture',
    blurb: 'The site tracks your hand through the webcam and shows a matching meme for six different gestures. It is styled as an MS Paint window.',
    tech: ['JavaScript', 'MediaPipe', 'HTML', 'CSS'],
    play: 'https://aiyayaiexe.github.io/memeTracker/',
    source: 'https://github.com/aiyayaiexe/memeTracker',
    made: 'MediaPipe finds the points of the hand in the webcam video. My code checks which fingertips are above the joints below them to work out which fingers are up, then matches that to one of six gestures: point, open hand, pinky, fist, peace and three fingers.',
    role: 'Solo: design and code.',
    learned: 'How to use hand tracking in the browser with MediaPipe, and how to turn tracked points into simple, reliable gesture rules.',
  },
  {
    id: 'qianyi', title: 'Meet Qianyi', cats: ['web', '3d'], date: '2026-10-07', caseStudy: true,
    tagline: 'A website for a 3D cat character, with AR',
    blurb: 'A one-page website introducing Qianyi, a 3D cat character. Visitors can watch an animation, rotate the 3D model, or place the cat in their room with AR on a phone.',
    tech: ['HTML', 'CSS', 'JavaScript', 'model-viewer', 'AR'], image: 'projects/qianyiv1.mp4',
    play: 'https://aiyayaiexe.github.io/qianyi/',
    source: 'https://github.com/aiyayaiexe/qianyi',
    about: 'I made a 3D animation of Qianyi first, then built a website around the character.',
    made: 'The site shows the animation and uses Google\'s model-viewer to display the 3D model, which visitors can rotate or open in AR on supported phones.',
    role: 'Solo: 3D animation, design and code.',
    learned: 'How to put a 3D model on a website and how AR viewing works on phones.',
  },
  {
    id: 'youtubediary', title: 'My YouTube Diary', cats: ['web'], date: '2026-10-25', caseStudy: true,
    tagline: 'A website that plays a random video from my own YouTube history by date',
    blurb: 'Pick a date and the site plays a random video I watched that day, using my real YouTube watch history. It is designed like a website from the 2000s.',
    tech: ['JavaScript', 'HTML', 'CSS', 'JSON'], image: 'projects/youtubev1.mp4',
    play: 'https://aiyayaiexe.github.io/videos/',
    source: 'https://github.com/aiyayaiexe/videos',
    about: 'A personal data project that turns my YouTube watch history into a diary. I chose the early-2000s design to feel like the internet I grew up with.',
    made: 'I downloaded my watch history data from YouTube and imported it into the site as a JSON file. The page keeps the videos from the date the visitor picks and plays one at random.',
    role: 'Solo: data, design and code.',
    learned: 'How to work with exported personal data in JSON, filter it by date in JavaScript, and recreate an older web style with CSS.',
  },
  {
    id: 'shihan', title: 'Shihan', cats: ['web', 'design'], date: '2026-09-06',
    tagline: 'A dojo name plaque wall drawn in code',
    blurb: 'A recreation of a nafudakake, the wall of wooden name plaques in an aikido dojo, drawn with p5.js. I have trained in aikido for 12 years. The wall adds more plaques as the browser window gets wider.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/shihanp1.png',
    play: 'https://aiyayaiexe.github.io/shihan/',
    source: 'https://github.com/aiyayaiexe/shihan',
  },
  {
    id: 'bullethell', title: 'Bullet Hell', cats: ['games', 'web'], date: '2026-10-25',
    tagline: 'A dodging game made in p5.js',
    blurb: 'The player moves a dot with the arrow keys to avoid falling red squares. The score is how long they survive. The player and the bullets are each written as their own class.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/bulletv1.mp4',
    play: 'https://aiyayaiexe.github.io/bulletHell/',
    source: 'https://github.com/aiyayaiexe/bulletHell',
  },
  {
    id: 'binaryclock', title: 'Binary Clock', cats: ['web', 'design'], date: '2026-10-02',
    tagline: 'A clock that shows the time inside a field of ones and zeros',
    blurb: 'A screen of green ones and zeros that changes every second. The current time shows up as dark numbers where the digits are left out. The time is drawn on a hidden layer, and each digit checks that layer to decide whether to show.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/binaryv1.mp4',
    play: 'https://aiyayaiexe.github.io/binaryClock/',
    source: 'https://github.com/aiyayaiexe/binaryClock',
  },
  {
    id: 'barclock', title: 'Bar Clock', cats: ['web', 'design'], date: '2026-09-25',
    tagline: 'A clock that shows the time as three growing bars',
    blurb: 'Three bars stand for the hour, minute and second. Each bar grows as time passes and resets when it reaches the end.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/barv1.mp4',
    play: 'https://aiyayaiexe.github.io/barClock/',
    source: 'https://github.com/aiyayaiexe/barClock',
  },
  {
    id: 'cmy', title: 'CMY', cats: ['web', 'design'], date: '2026-10-15',
    tagline: 'An animation of overlapping cyan, magenta and yellow circles',
    blurb: 'Three transparent circles in cyan, magenta and yellow rotate and move in and out from the center. Where they overlap, they mix into new colors and leave soft trails.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/cmyv1.mp4',
    play: 'https://aiyayaiexe.github.io/cmy/',
    source: 'https://github.com/aiyayaiexe/cmy',
  },
  {
    id: 'opticalillusion', title: 'Optical Illusion', cats: ['web', 'design'], date: '2026-10-09',
    tagline: 'A still image that appears to move',
    blurb: 'Black and white squares nested around a red center square, drawn in p5.js. Staring at the red square makes the still image appear to move.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/optp1.png',
    play: 'https://aiyayaiexe.github.io/opticalIllusion/',
    source: 'https://github.com/aiyayaiexe/opticalIllusion',
  },
  {
    id: '8ball', title: '8 Ball', cats: ['web', 'design'], date: '2026-10-02',
    tagline: 'Pool balls drawn with one reusable function',
    blurb: 'A row of five pool balls drawn in p5.js. One function draws every ball from a list of colors and numbers.',
    tech: ['p5.js', 'JavaScript'], image: 'projects/8ballp1.png',
    play: 'https://aiyayaiexe.github.io/8Ball/',
    source: 'https://github.com/aiyayaiexe/8Ball',
  },
]

// the projects in "Selected work" on the main page, in this order (by id)
const FEATURED_IDS = ['atom', 'binaryclock', 'celestial', 'nintendo', 'memetracker']
export const FEATURED = FEATURED_IDS.map((id) => WORKS.find((w) => w.id === id)!)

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