import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { createEngine, clamp, win } from "./engine/setup"
import { bannerDots, BANNER_PAD, CATEGORIES, WORKS, FEATURED, isVideo, blurOnLoop, FULL_COLORS } from "./engine/fullWorks"
import type { Category, WorkProject } from "./engine/fullWorks"
import { cardBox } from "./engine/projects"

const pages = [0,1,2,3,4,5,6.5,8,9.5] // start, 5 selected projects, resume, skills, contact
const maxP = pages[pages.length -1]


//sets it for each page
type palette = { bg: string; c1: string; c2: string; c3: string; text: string }

// Record<string, Palette> = "an object whose keys are text and whose values are Palettes".
const PALETTE: Record<string, palette> = {
  front: { bg: '#EDEFFB', c1: '#6E8DEB', c2: '#B395EE', c3: '#93B6F6', text: '#222849' },
  works: { bg: '#F2E8F1', c1: '#E99BD0', c2: '#C8DFAE', c3: '#F0CDEB', text: '#3A2A42' },
  resume: { bg: '#4D69B6', c1: '#F1F3FA', c2: '#A497E0', c3: '#0F2A84', text: '#0A1336' },
  skills: { bg: '#0A0F18', c1: '#283A58', c2: '#05080E', c3: '#7088AE', text: '#E6EDF7' },
  contact: { bg: '#0A0714', c1: '#2A1F4C', c2: '#44306A', c3: '#150F26', text: '#EFE8F8' },
}

// [timeline position, palette name], colours blend
const PALETTE_KEYS: [number, string][] = [
  [0, 'front'], [0.75, 'works'], [5.55, 'works'], [6.05, 'resume'],
  [7.25, 'resume'], [7.6, 'skills'], [8.6, 'skills'], [9.1, 'contact'],
]

// the full address of a file in public/
const file = (path?: string) => (path ? import.meta.env.BASE_URL + path : '')

// the 3D cards on the main page, made from the featured projects in engine/fullWorks.ts
const CARDS = FEATURED.map((w) => ({
  title: w.title, tags: w.tech.join(' · '), year: w.date.slice(0, 4), image: file(w.image),
}))

//for resume, ** is bold
type Entry = { date: string; title: string; org: string; meta: string; points: string[]; tags?: string[] }

const EDUCATION: Entry[] = [
  {
    date: 'Expected May 2029', title: 'BFA, Design and Technology', org: 'Parsons School of Design, The New School',
    meta: 'New York, NY · GPA 4.0',
    points: ['**Relevant coursework:** Interactive Programming, Creative Coding, Web Development, Interactive Media Development, UI/UX Design, Interaction Design, Graphic Design, Digital Prototyping, 3D Modeling and Digital Fabrication.'],
  },
  {
    date: 'Completed Aug 2026', title: 'Visiting Student Program', org: 'Columbia University',
    meta: 'New York, NY · Engineering and Foundations of Pre-Medicine',
    points: ['Completed a selective summer program focused on **mathematical and scientific foundations**, strengthening quantitative reasoning and analytical problem-solving skills.'],
  },
]

const EXPERIENCE: Entry[] = [
  {
    date: 'May 2026 – Present', title: 'Development & Marketing Intern', org: 'Popped Up!', meta: 'Remote',
    points: [
      'Contribute to the **development and launch of a mobile app** connecting users with free events and pop-ups across New York City through app development, web development, and digital marketing.',
      'Created weekly **social media graphics and promotional content** to increase awareness of free city events; contributed to an account generating **774,139 content views and 1,397 net new followers** over a 90-day reporting period.',
      'Develop **web-based tools using HTML/CSS, and JavaScript** to automate repetitive workflows; implement app features, debug code, and test functionality to improve usability and product performance.',
      'Design **UI/UX wireframes, interfaces, and interaction flows in Figma**, translating product concepts into user-centered digital experiences.',
      'Create **branded graphics and promotional assets** using Figma, Adobe Photoshop, Illustrator, InDesign, and Canva to maintain visual consistency across platforms.',
    ],
    tags: ['html/css', 'javascript', 'figma', 'adobe cc'],
  },
  {
    date: 'August 2025 – Present', title: 'Departmental Technology & Design Assistant',
    org: 'The New School, College of Politics and Social Science', meta: 'New York, NY',
    points: [
      'Develop and maintain departmental web content using **HTML/CSS, JavaScript, and WordPress**, refining page layouts, navigation, and digital content to improve usability, accessibility, and user experience.',
      'Design **event posters, digital flyers, and promotional graphics** using Figma, Adobe Photoshop, Illustrator, InDesign, and Canva to communicate departmental information.',
      'Resolve **at least two technical support requests per week**, troubleshooting microphones, cameras, projectors, and video conferencing systems; support event recording and livestreaming while resolving issues in real time.',
      'Operate computer systems during live events, coordinating presentation software, screen sharing, **audiovisual equipment, and Zoom sessions** for in-person, virtual, and hybrid programming.',
      'Manage departmental documents, shared calendars, and event resources using **Google Workspace and Microsoft Word and Excel**.',
    ],
    tags: ['wordpress', 'html / css', 'javascript', 'figma', 'av / zoom'],
  },
  {
    date: 'October 2025 – May 2026', title: 'Technical Research Assistant',
    org: 'The New School, Social Science Research, Liberal Studies, and Lang', meta: 'New York, NY',
    points: [
      'Updated **200+ faculty profiles** on departmental websites using HTML/CSS, and content management systems, refining page content, formatting, links, and layouts to improve consistency, navigation, and accessibility.',
      'Published and maintained **event listings on the NSSR Events website**, managing descriptions, images, registration links, and embedded media.',
      'Designed **social media graphics using Figma and Adobe Creative Cloud**, wrote promotional copy, and scheduled content across multiple platforms to promote departmental events, research initiatives, and academic programming.',
      'Managed social media content calendars and coordinated **digital campaigns with website updates and event schedules**, using engagement analytics to evaluate outreach performance and inform content planning.',
    ],
    tags: ['cms', 'html / css', 'figma', 'analytics'],
  },
  {
    date: 'September 2024 – May 2025', title: 'Junior Paralegal Intern', org: 'Millennial Law', meta: 'Fort Lauderdale, FL',
    points: [
      'Conducted **legal research**, synthesized findings into case summaries, and prepared litigation documents and courtroom exhibits using Microsoft Word, Google Docs, and Adobe Acrobat, maintaining accuracy and professional presentation.',
      'Organized **confidential case files, evidence, and correspondence** using case-management software, electronic filing systems, Google Drive, and Microsoft Excel to maintain accurate, accessible records.',
      'Provided **real-time support to attorneys** during courtroom proceedings by retrieving case documents, coordinating exhibits, researching, and responding to time-sensitive requests.',
    ],
    tags: ['research', 'case management'],
  },
]

const LEADERSHIP: Entry[] = [
  {
    date: 'November 2026 – Present', title: 'Girls Who Code (Syntax Studio Club · Professional Development)', org: 'The New School', meta: 'New York, NY',
    points: [
      'Co-organized a creative coding and resume workshop with **Adobe (Next at The New School)**. Coordinated logistics, scheduling, and promotion so students could get hands-on coding practice and one-on-one resume feedback.',
      'Designed **promotional materials and outreach content** to recruit members and advertise club events across the DT community.',
      'Support the club’s growth by **planning programming that connects students** with industry partners, technical skill-building, and career development resources.',
    ],
  },
  {
    date: 'August 2026 – Present', title: 'Resident Assistant (RA)', org: 'The New School', meta: 'New York, NY',
    points: [
      'Coordinate **three residence hall events per semester**, managing programming, logistics, schedules, and promotional materials to encourage resident engagement.',
      'Provide ongoing resident support through weekly assistance, scheduled office hours, and **24-hour on-duty availability**, responding to concerns and connecting residents with campus resources.',
      'Help resolve roommate conflicts and resident concerns while collaborating with residence life staff to support a welcoming and well-managed residential community.',
    ],
  },
]

const SKILLS: [string, string][] = [
  ['programming languages', 'JavaScript, TypeScript, Python, C#'],
  ['web development', 'HTML/CSS, React, Tailwind CSS, three.js, WordPress'],
  ['software & tools', 'Unity, GitHub, Fork, SourceTree, Figma, Blender, SketchUp'],
  ['design', 'UI/UX Design, Typography, Adobe Suite, Canva'],
  ['creative technology', 'p5.js, WebGL, MediaPipe'],
]

const ACTIVITIES: [string, string][] = [
  ['Game Club', 'Member'],
  ['Animation Student Group', 'Member'],
  ['Creative Technology Club', 'Member'],
  ['Aikido Practitioner', '2nd Kyu · 12 Years of Training'],
  ['Concert/Jazz/Pep Band', '10 Years of Training'],
  ['Refugee Assistance Alliance', 'Volunteer · 300+ Hours of Service'],
]

const RESUME_SECTIONS = [
  { id: 'rs-edu', label: 'education' },
  { id: 'rs-exp', label: 'experience' },
  { id: 'rs-lead', label: 'leadership' },
  { id: 'rs-act', label: 'activities' },
]

const CARD_SECTIONS: [string, Entry[]][] = [
  ['rs-edu', EDUCATION],
  ['rs-exp', EXPERIENCE],
  ['rs-lead', LEADERSHIP],
]

const LINKS = {
  email: 'mailto:ysanne007@gmail.com',
  fullResume: `${import.meta.env.BASE_URL}Aiyana_Puranda's_Resume.pdf`,
  linkedin: 'https://www.linkedin.com/in/aiyana-puranda/',
  github: 'https://github.com/aiyayaiexe',
  itch: 'https://aiyayaiexe.itch.io/', 
}


//math stuff

//turns colors to numbers (#hex or rgb(...))
const hexToRgb = (c: string) => c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.slice(0, 3).map(Number)

//blends colors
const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a), B = hexToRgb(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(', ')})`
}

//blends the colors by where you are
function paletteAt(p: number): palette {
  let i = 0
  while (i < PALETTE_KEYS.length - 1 && p > PALETTE_KEYS[i + 1][0]) i++
  const [p0, nameA] = PALETTE_KEYS[i]
  const [p1, nameB] = PALETTE_KEYS[Math.min(i + 1, PALETTE_KEYS.length - 1)]
  const t = p1 > p0 ? clamp((p - p0) / (p1 - p0), 0, 1) : 0
  const A = PALETTE[nameA], B = PALETTE[nameB]
  return { bg: mix(A.bg, B.bg, t), c1: mix(A.c1, B.c1, t), c2: mix(A.c2, B.c2, t), c3: mix(A.c3, B.c3, t), text: mix(A.text, B.text, t) }
}

//blends a whole palette toward another (used to fade into the full works colours)
const mixPalette = (a: palette, b: palette, t: number): palette =>
  ({ bg: mix(a.bg, b.bg, t), c1: mix(a.c1, b.c1, t), c2: mix(a.c2, b.c2, t), c3: mix(a.c3, b.c3, t), text: mix(a.text, b.text, t) })

// a colour that stands out on top of rgb: a darker shade of it on light colours, a lighter shade on dark ones
const standOut = ([r, g, b]: number[]) => {
  const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5
  return light ? [r * 0.3, g * 0.3, b * 0.3] : [r + (255 - r) * 0.8, g + (255 - g) * 0.8, b + (255 - b) * 0.8]
}
// the opposite of standOut: a lighter shade on light colours, a darker one on dark ones (for the header's glow)
const glow = ([r, g, b]: number[]) => {
  const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5
  return light ? [r + (255 - r) * 0.7, g + (255 - g) * 0.7, b + (255 - b) * 0.7] : [r * 0.25, g * 0.25, b * 0.25]
}
const rgb = (c: number[]) => `rgb(${c.map(Math.round).join(', ')})`

//run on each element that matches
const each = (selector: string, fn: (el: HTMLElement, i: number) => void) => document.querySelectorAll<HTMLElement>(selector).forEach(fn)

//the timeline for the page

//use creates a react hook
function useTimeline(){
  useEffect(() => {
    let p = 0 // where you are
    let target = 0 // where you're going
    let last = performance.now() // time of the last frame
    let snapTimer = 0
    let frameId = 0
    let panelScrolledAt = 0
    let vel = 0
    const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
    // full works page: on or off (nothing in the address bar), and how far it has faded in (0–1)
    let fullOn = false
    let fullAmt = 0
    // the crosshair's and header's colours, eased toward a shade of what's under them
    let frameCount = 0
    const hintInk = [34, 40, 73]
    // each header word (data-ink) and each arm of the crosshair keeps its own colour, so every part
    // is readable over whatever is right behind it, even when the background changes partway across
    const inks = new Map<string | Element, number[]>()
    const inkOf = (key: string | Element, start: number[]) => inks.get(key) ?? inks.set(key, [...start]).get(key)!


    //movement
    const nearestPage = () => pages.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a))
    //jump somewhere
    const goTo = (v: number) => { clearTimeout(snapTimer); target = clamp(v, 0, maxP) }
    // scroll a little, then snap to the nearest page when you stop
    const nudge = (amount: number) => {
      goTo(target + amount)
      snapTimer = setTimeout(() => (target = nearestPage()), 280)
    }

    //resume part
    const panel = (el: EventTarget | null, dy: number) => {
      //finds if youre over the resume panel or not
      const box = (el as Element | null)?.closest?.<HTMLElement>('[data-scroll]')
      //move the page if youre on it or its there
      if (!box || !box.closest('[data-live="true"]')) return false
      //can it still scroll
      const room = dy > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 1
      //if there is room use it
      if (room) { panelScrolledAt = performance.now(); return 'scroll' }
      //stops the momentum from the bottom of the resume page into about
      return performance.now() - panelScrolledAt < 450 ? 'wait' : false
    }

    // inputs

    //everytime you scroll
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) { e.preventDefault(); return } // a trackpad pinch arrives as ctrl + wheel: never zoom the page
      if (fullOn) return // full works page scrolls on its own
      //how far you scrolll
      const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY 
      //wether resume or normal
      const inside = panel(e.target, dy)
      //if not resume scroll
      if (inside === 'scroll') return
      e.preventDefault()
      //moves you through unless you finished on the resume panel
      if (!inside) nudge(dy * 0.0011)
    }

    //phone scrolls

    //where was finger
    let touchY: number | null = null
    //records how far down it is
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY }
    //finger off, forget
    const onTouchEnd = () => { touchY = null }
    //as finger moves
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || fullOn) return
      //distance
      const dy = touchY - e.touches[0].clientY
      //saves position
      touchY = e.touches[0].clientY
      //moves timeline if not on resume part
      if (!panel(e.target, dy)) nudge(dy * 0.006)
    }

    // if you clicked something with a data go, then go
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLElement>('[data-go]')
      if (!link) return
      e.preventDefault()
      if (link.dataset.go === 'full') { fullOn = true; return } // fade the full works page in
      fullOn = false // anything else fades it out…
      goTo(Number(link.dataset.go)) // …and glides to that section
    }

    //saves the mouse cordinates for the thingy at the bottom
    const onMouse = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }

    const engine = createEngine(document.getElementById('stage') as HTMLCanvasElement, CARDS)

    // links like #resume (from the full works page) open that section
    const START: Record<string, number> = { '#work': 1, '#resume': 6.5, '#skills': 8, '#contact': 9.5 }
    if (location.hash in START) {
      p = target = START[location.hash] // jump straight there, no glide
      // tidy the address bar a moment later, so React's double start-up in dev still sees the #
      setTimeout(() => history.replaceState(null, '', location.pathname))
    }

    //to turn off or on
    const stop = new AbortController()
    const signal = stop.signal
    //when someone scrolls, run on wheel, then off. the not block keeps phones smooth
    addEventListener('wheel', onWheel, { passive: false, signal })
    addEventListener('touchstart', onTouchStart, { passive: true, signal })
    addEventListener('touchmove', onTouchMove, { passive: true, signal })
    addEventListener('touchend', onTouchEnd, { signal })
    addEventListener('click', onClick, { signal })
    addEventListener('pointermove', onMouse, { signal })
    // Safari's pinch-to-zoom (it ignores the CSS that turns zooming off)
    const noZoom = (e: Event) => e.preventDefault()
    addEventListener('gesturestart', noZoom, { signal })
    addEventListener('gesturechange', noZoom, { signal })

    //frame stuff

    //each time it refreshes
    const frame = (now: number) => {
      const dt = Math.min(64, now - last) // ms since the last frame, so it doesnt jump too
      last = now
      const before = p
      p += (target - p) * (1 - Math.exp(-dt * 0.0042)) //screen glide
      //stops the glide and snaps if youre almost there
      if (Math.abs(p - target) < 0.0001) p = target
      vel += ((p - before) / Math.max(dt, 1) * 16 - vel) * 0.25       
      fullAmt += ((fullOn ? 1 : 0) - fullAmt) * (1 - Math.exp(-dt * 0.004)) // full works fades in/out (bigger number = faster)
      if (Math.abs((fullOn ? 1 : 0) - fullAmt) < 0.001) fullAmt = fullOn ? 1 : 0

      
      // colours to css

      //blended for position
      const pal = fullAmt > 0 ? mixPalette(paletteAt(p), FULL_COLORS, fullAmt) : paletteAt(p)
      //makes the css list for the new values of where you are
      const vars = {
        '--bg': pal.bg, '--ink': pal.text, '--c1': pal.c1, '--c2': pal.c2, '--c3': pal.c3,
        '--mx': `${(mouse.x / innerWidth) * 100}%`, '--my': `${(mouse.y / innerHeight) * 100}%`,
      }
      //takes the list and puts it onto the page itself
      Object.entries(vars).forEach(([name, value]) => document.documentElement.style.setProperty(name, value))
      //from engine
      engine.update({ p, vel, time: now / 1000, dt, colors: pal, full: fullAmt, mouseX: mouse.x, mouseY: mouse.y })

      // the crosshair and the header take a darker or lighter shade of whatever colour is under them,
      // so they're always easy to see. Checked every 6th frame (reading the screen is a little slow), and eased so it doesn't flicker
      if (++frameCount % 6 === 0) {
        // the average colour along part of a row: from x0 to x1, checking every 12px
        const across = (r: ReturnType<typeof engine.sampleRow>, x0: number, x1: number) => {
          const sum = [0, 0, 0]; let count = 0
          for (let x = Math.max(0, x0); x <= Math.min(innerWidth - 1, x1); x += 12) {
            const i = r.rowIndex(x); sum[0] += r.row[i]; sum[1] += r.row[i + 1]; sum[2] += r.row[i + 2]; count++
          }
          return sum.map((v) => v / Math.max(count, 1))
        }
        const bottom = engine.sampleRow(innerHeight - 24) // the bottom text's row
        const hintBg = across(bottom, innerWidth / 2 - 50, innerWidth / 2 + 50) // behind "scroll ↓"
        const ease = (from: number[], to: number[]) => from.forEach((v, c) => { from[c] = v + (to[c] - v) * 0.5 })
        ease(hintInk, standOut(hintBg))
        const root = document.documentElement.style
        // header: every word is checked on its own, against the colour right behind it
        const rows = new Map<number, ReturnType<typeof engine.sampleRow>>() // one screen read per row
        each('[data-ink]', (el) => {
          const r = el.getBoundingClientRect()
          if (!r.width) return // hidden (like the closed Work menu)
          const y = Math.round(r.top + r.height / 2)
          const row = rows.get(y) ?? rows.set(y, engine.sampleRow(y)).get(y)!
          const bg = across(row, r.left, r.right)
          const ink = inkOf(el, [34, 40, 73]), halo = inkOf(el.dataset.go + 'halo' + el.textContent, [255, 255, 255])
          ease(ink, standOut(bg)); ease(halo, glow(bg))
          el.style.color = rgb(ink)
          // a soft glow behind the letters in the opposite shade, so it still reads where the
          // background is mixed (like over the breaking-up cards)
          el.style.textShadow = `0 0 1px ${rgb(halo)}, 0 0 3px ${rgb(halo)}, 0 0 7px ${rgb(halo)}`
        })
        // crosshair: each of its four arms takes a shade of what's under that arm
        for (const [arm, dx, dy] of [['l', -4, 0], ['r', 4, 0], ['u', 0, -4], ['d', 0, 4]] as const) {
          const under = engine.sample(mouse.x + dx, mouse.y + dy)
          const ink = inkOf(arm, [255, 255, 255]), halo = inkOf(arm + 'halo', [0, 0, 0])
          ease(ink, standOut(under)); ease(halo, under)
          root.setProperty(`--arm-${arm}`, rgb(ink))
          root.setProperty(`--halo-${arm}`, rgb(halo))
        }
        root.setProperty('--hint-ink', rgb(hintInk))
      }      // sections

      //for everywhere
      each('[data-scene]', (el) => {
        //the from to
        const from = Number(el.dataset.from), to = Number(el.dataset.to)
        //how much it should be shown
        const o = win(p, from, to) * (1 - fullAmt) // sections fade out while full works is open
        //sets the areas visability
        el.style.opacity = String(o)
        //if it is almost gone, hide so you can't click it
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
        //slides smoothly as you pass
        el.style.transform = `translateY(${(p - clamp(p, from, to)) * -60}px)`
        //blurs as you go
        el.style.filter = o < 0.99 ? `blur(${(1 - o) * 10}px)` : 'none'
        const live = String(o > 0.5) // makes it clickable if half is visable
        if (el.dataset.live !== live) el.dataset.live = live // only when it changes (the videos listen for it)
      })

      // works

      //starts project 1
      const q = p - 1
      //rounds to pick the current project
      const active = clamp(Math.round(q), 0, FEATURED.length - 1)
      //shows one and not the rest
      each('[data-work-item]', (li, i) => { li.dataset.active = String(i === active) })

      //rounds pads to 4 digets
      //writes the data for the display parts 
      each('[data-hint]', (el) => { el.style.opacity = p < 0.2 && !fullOn ? '1' : '0' })

      // the full works page fades in like a section (opacity + blur + a small slide)
      each('[data-full]', (el) => {
        el.style.opacity = String(fullAmt)
        el.style.visibility = fullAmt < 0.01 ? 'hidden' : 'visible'
        el.style.filter = fullAmt < 0.99 ? `blur(${(1 - fullAmt) * 10}px)` : 'none'
        el.style.transform = fullAmt < 0.999 ? `translateY(${(1 - fullAmt) * 40}px)` : 'none'
        const live = String(fullAmt > 0.5)
        if (el.dataset.live !== live) el.dataset.live = live // only when it changes (the videos listen for it)
      })
      each('[data-cursor]', (el) => { el.style.transform = `translate(${mouse.x}px, ${mouse.y}px)` })

      //moves the crosshair to the mouse icon after its been invisable
      frameId = requestAnimationFrame(frame)
    }

    //keeps the stuff updating
    frameId = requestAnimationFrame(frame)

    //for react to stop multiple loops and listeners
    return () => {
      cancelAnimationFrame(frameId)
      clearTimeout(snapTimer)
      stop.abort() // removes every listener above
      engine.dispose()
    }
  }, [])
}

//shortcuts

// "plain **bold** plain" into bold text
function Bold({ text }: { text: string }) {
  return <>{text.split('**').map((part, i) => (i % 2 ? <b key={i} className="font-medium">{part}</b> : part))}</>
}

// used for each part so it knows when to show
function Scene({ from, to, className, children }: { from: number; to: number; className: string; children: ReactNode }) {
  return (
    <section
      data-scene
      data-from={from}
      data-to={to}
      className={`absolute inset-0 px-pad pt-[120px] pb-[70px] opacity-0 will-change-[transform,opacity,filter] data-[live=true]:pointer-events-auto ${className}`}
    >
      {children}
    </section>
  )
}

const navLink = 'opacity-75 transition-opacity hover:opacity-100'
const underline = 'border-b border-transparent pb-0.5 hover:border-current'
const line = 'border-t border-[rgba(10,19,54,.25)]'

//the actual pagesakdhfkjdahflkjdashf

function Background() {
  return (
    <>
      <canvas id="stage" aria-hidden className="fixed inset-0 block size-full" />
    </>
  )
}

function Header() {
  return (
    // every word marked data-ink gets its own colour from what's right behind it (set every few frames in useTimeline)
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-pad py-[18px] text-[rgb(34,40,73)]">
    <a href="#" data-go="0" data-ink className="font-mono text-[12px] font-medium uppercase tracking-[.2em]">
      Aiyana Puranda
    </a>
      <nav aria-label="Sections" className="caps flex gap-[22px] text-[11px] max-md:gap-3">
        <WorkMenu />
        <a href="#" data-go="6.5" data-ink className={navLink}>Resume</a>
        <a href="#" data-go="8" data-ink className={`${navLink} max-md:hidden`}>Skills</a>
        <a href="#" data-go="9.5" data-ink className={navLink}>Contact</a>
      </nav>
    </header>
  )
}


function Techy() {
  return (
    <div aria-hidden className="caps pointer-events-none fixed inset-0 z-[15] text-[11px]">
      <span data-hint className="absolute bottom-[22px] left-1/2 -translate-x-1/2 text-[var(--hint-ink)] transition-opacity duration-700">
        scroll ↓
      </span>
    </div>
  )
}

function Front() {
  return (
    <Scene from={-1} to={0.15} className="flex flex-col justify-end">
      <div className="absolute left-[8vw] top-[20vh]">
        <p className="mono-label mb-4">// hello world, I'm</p>
        <h1 data-particles className="font-display italic text-[11vw] leading-[.95] tracking-[-.02em] text-transparent select-none">
          <span className="font-medium">Aiyana</span><br />
          <span className="font-extrabold">Puranda</span>
        </h1>
      </div>
      <p className="ml-[8vw] max-w-[430px] text-[17px] leading-[1.55] max-md:ml-0">
        Designer · Engineer · Software Developer <br />
        Interactions & interfaces,  built particle by particle.
      </p>
      <div className="mono-label absolute right-[calc(var(--spacing-pad)+40px)] top-[46%] flex flex-col gap-1 text-right max-lg:hidden">
        <span>design engineer</span>
        <span>building systematic</span>
        <span>experiences</span>
      </div>
    </Scene>
  )
}

function Works() {
  // laid out the same way as the resume page's left column: big title, a short line, a menu with lines, then a button.
  // On wide screens the title starts level with the top of the card (cardBox in engine/projects.ts)
  const [drop, setDrop] = useState(0)
  useEffect(() => {
    const fit = () => setDrop(innerWidth >= 768 ? cardBox(innerWidth, innerHeight).top - 96 : 0)
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  return (
    <Scene from={0.75} to={5.25} className="flex flex-col pb-[60px] pt-24 max-md:justify-end max-md:pb-[90px]">
      <div style={{ marginTop: drop }} className="flex w-[max(300px,32%)] flex-col gap-3.5 max-md:w-auto max-md:gap-1.5">
        <h2 className="text-[clamp(36px,3.6vw,56px)] font-light leading-none tracking-[-.035em] whitespace-nowrap max-md:text-[34px]">Selected work</h2>
        <p className="max-w-[340px] text-[15px] leading-[1.6] opacity-85 max-md:hidden">Games, web, 3D and design</p>
        <ol className="mt-[18px] flex flex-col gap-0.5">
          {FEATURED.map((pr, i) => (
            <li key={pr.id} data-work-item className="group">
              {/* the selected one gets the longer line, like the resume menu */}
              <button type="button" data-go={i + 1} className="caps flex items-center gap-3.5 py-1.5 text-left text-[11px] opacity-55 transition-opacity hover:opacity-100 group-data-[active=true]:opacity-100">
                <i className="block h-px w-8 bg-current transition-[width] duration-300 group-data-[active=true]:w-16" />
                {pr.title}
              </button>
              <div className="ml-[78px] max-h-0 overflow-hidden text-[15px] leading-[1.6] opacity-85 transition-[max-height,margin] duration-500 group-data-[active=true]:mb-2 group-data-[active=true]:max-h-[120px] max-md:hidden max-md:group-data-[active=true]:block">
                {pr.tagline}
                {/* data-go opens the full works page, data-open picks the project */}
                <span className="mt-1 flex gap-[18px]">
                  {pr.caseStudy && <a href="#" data-go="full" data-open={pr.id} className="caps border-b border-current pb-0.5 text-[11px]">case study</a>}
                  {pr.play && <a href={pr.play} target="_blank" rel="noopener" className="caps border-b border-current pb-0.5 text-[11px]">play</a>}
                </span>
              </div>
            </li>
          ))}
        </ol>
        <a href="#" data-go="full" data-open="list" className="mono-label mt-[18px] inline-block self-start rounded-full border border-current px-4 py-2 transition-colors hover:bg-white/15">
          Full works →
        </a>
      </div>
    </Scene>
  )
}

function Card({ entry }: { entry: Entry }) {
  return (
    <li className="grid grid-cols-[112px_1fr] gap-[18px] rounded-lg border border-transparent px-3.5 py-4 transition-all duration-300 group-hover/list:opacity-55 hover:border-white/50 hover:bg-white/35 hover:opacity-100! hover:shadow-[0_10px_30px_-18px_rgba(10,19,54,.5)] max-md:grid-cols-1 max-md:gap-1">
      <span className="caps pt-[3px] text-[10px] leading-normal opacity-70">{entry.date}</span>
      <div>
        <h4 className="text-base font-medium leading-[1.35]">{entry.title} · {entry.org}</h4>
        <p className="mb-2 mt-0.5 text-[13px] opacity-70">{entry.meta}</p>
        <ul className="flex list-disc flex-col gap-[5px] pl-4">
          {entry.points.map((pt) => <li key={pt} className="text-sm leading-[1.55] opacity-90"><Bold text={pt} /></li>)}
        </ul>
        {entry.tags && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {entry.tags.map((tag) => (
              <li key={tag} className="caps rounded-full bg-[rgba(15,42,132,.14)] px-2.5 py-1 text-[10px] tracking-[.1em] text-cobalt">{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

function Resume() {
  const panel = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(RESUME_SECTIONS[0].id)

  // how far a heading is from the top of the panel's content
  const topOf = (id: string) => (document.getElementById(id)?.offsetTop ?? 0) - (panel.current?.offsetTop ?? 0)

  // highlight the menu item for the section at the top of the panel
  const onScroll = () => {
    const box = panel.current!
    const atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 2
    const passed = RESUME_SECTIONS.filter((s) => topOf(s.id) <= box.scrollTop + 40)
    setActiveId(atBottom ? RESUME_SECTIONS[RESUME_SECTIONS.length - 1].id : passed[passed.length - 1].id)
  }
  const jumpTo = (id: string) => panel.current?.scrollTo({ top: topOf(id) - 4, behavior: 'smooth' })
  const heading = (id: string) => (
    <h3 id={id} className="caps mx-3.5 mb-2.5 mt-[30px] text-[11px] opacity-70 first:mt-0">
      {RESUME_SECTIONS.find((s) => s.id === id)?.label}
    </h3>
  )

  return (
    <Scene from={6.25} to={6.75} className="grid grid-cols-[max(300px,32%)_minmax(0,1fr)] gap-x-[4%] pb-[60px] pt-24 max-md:grid-cols-1 max-md:grid-rows-[auto_1fr] max-md:gap-2.5 max-md:pt-20">
      {/* left column */}
      <div className="flex flex-col gap-3.5 self-center max-md:gap-1.5">
        <h2 className="text-[clamp(36px,3.6vw,56px)] font-light leading-none tracking-[-.035em] max-md:text-[34px]">Resume</h2>
        <p className="max-w-[340px] text-[15px] leading-[1.6] opacity-85 max-md:hidden"> Majoring in: Design & Technology · Mechanical Engineering · Pre-Med </p>
        <nav aria-label="Resume sections" className="mt-[18px] flex flex-col gap-0.5 max-md:hidden">
          {RESUME_SECTIONS.map((s) => {
            const on = s.id === activeId
            return (
              <button key={s.id} type="button" onClick={() => jumpTo(s.id)} className={`caps group flex items-center gap-3.5 py-1.5 text-left text-[11px] transition-opacity hover:opacity-100 ${on ? 'opacity-100' : 'opacity-55'}`}>
                <i className={`block h-px bg-current transition-[width] duration-300 group-hover:w-16 ${on ? 'w-16' : 'w-8'}`} />
                {s.label}
              </button>
            )
          })}
        </nav>
        <ul className="mono-label mt-[18px] flex gap-[18px] max-md:hidden">
        <li>
          <a href={LINKS.fullResume} target="_blank" rel="noopener" className="inline-block rounded-full border border-current px-4 py-2 transition-colors hover:bg-white/15">
            Full Resume PDF
          </a>
        </li>        </ul>
        <ul className="caps mt-[18px] flex gap-[18px] text-[11px] max-md:hidden">
          <li><a href={LINKS.linkedin} target="_blank" rel="noopener" className={underline}>linkedin</a></li>
          <li><a href={LINKS.github} target="_blank" rel="noopener" className={underline}>github</a></li>
          <li><a href={LINKS.itch} target="_blank" rel="noopener" className={underline}>itch</a></li>

        </ul>
      </div>

      {/* right column: panel that scrolls on its own */}
      <div
        ref={panel}
        data-scroll
        onScroll={onScroll}
        className="no-scrollbar max-h-[calc(100vh-156px)] touch-pan-y overflow-y-auto overscroll-contain rounded-[14px] border border-white/40 bg-[rgba(241,243,250,.3)] px-3 pb-10 pt-[22px] backdrop-blur-[16px] backdrop-saturate-110 max-md:max-h-none max-md:min-h-0"
      >
        {CARD_SECTIONS.map(([id, entries]) => (
          <div key={id}>
            {heading(id)}
            <ol className="group/list flex flex-col gap-1">{entries.map((e) => <Card key={e.title} entry={e} />)}</ol>
          </div>
        ))}

        {heading('rs-act')}
        <ul className="mx-3.5 flex flex-col">
          {ACTIVITIES.map(([name, detail]) => (
            <li key={name} className={`flex justify-between gap-4 py-[9px] text-sm ${line}`}>
              <span>{name}</span>
              <span className="caps pt-0.5 text-right text-[11px] opacity-70">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </Scene>
  )
}

function Skills() {
  return (
    <Scene from={7.75} to={8.25} className="flex flex-col justify-center gap-[18px]">
      <span className="mono-label">What I build with</span>
      <h2 className="font-mono text-[clamp(36px,4.5vw,64px)] font-normal leading-none tracking-[-.03em]">
  <span className="opacity-40">./</span>skills
</h2>

      {/* one box per skill group: 5 across on big screens, 3 on medium, 2 on phones */}
        <div className="mt-6 grid w-full grid-cols-[repeat(5,auto)] justify-between gap-y-8 max-lg:grid-cols-[repeat(3,auto)] max-md:grid-cols-[repeat(2,auto)]">
          {SKILLS.map(([group, items]) => (
          <div key={group} className="">
            <h3 className="mono-label mb-3 opacity-60">{group}</h3>
            <ul className="flex flex-col gap-1 text-sm leading-[1.6]">
              {items.split(', ').map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Scene>
  )
}

function Contact() {
  const link = 'border-b border-transparent hover:border-current'
  return (
    <Scene from={9.25} to={10} className="flex flex-col items-center justify-center gap-3.5 text-center">
      <h2 className="text-[clamp(48px,7vw,110px)] font-normal uppercase leading-[.95] tracking-[-.03em] [text-shadow:0_0_30px_rgba(0,0,0,.5)]">
        Contact
      </h2>
      <p className="mono-label">can't wait to meet you!</p>
      <a href={LINKS.email} className="border-b border-current text-[clamp(24px,3vw,40px)] font-extralight">ysanne007@gmail.com</a>
      <ul className="mono-label mt-2.5 flex gap-3.5">
        <li><a href={LINKS.github} target="_blank" rel="noopener" className={link}>github</a></li>
        <li>×</li>
        <li><a href={LINKS.linkedin} target="_blank" rel="noopener" className={link}>linkedin</a></li>
        <li>×</li>
        <li><a href={LINKS.itch} target="_blank" rel="noopener" className={link}>itch.io</a></li>
     </ul>
    </Scene>
  )
}

function Cursor() {
  // four arms, each its own shade of what's under it (--arm-l/r/u/d), with a soft edge in that colour (--halo-…)
  const arm = 'absolute block'
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 [@media(hover:none)]:hidden">
      <i data-cursor className="absolute left-0 top-0">
        <b className={`${arm} -left-[7px] top-0 h-px w-[7px] bg-[var(--arm-l)] [filter:drop-shadow(0_0_1px_var(--halo-l))]`} />
        <b className={`${arm} left-0 top-0 h-px w-[7px] bg-[var(--arm-r)] [filter:drop-shadow(0_0_1px_var(--halo-r))]`} />
        <b className={`${arm} -top-[7px] left-0 h-[7px] w-px bg-[var(--arm-u)] [filter:drop-shadow(0_0_1px_var(--halo-u))]`} />
        <b className={`${arm} left-0 top-0 h-[7px] w-px bg-[var(--arm-d)] [filter:drop-shadow(0_0_1px_var(--halo-d))]`} />
      </i>
    </div>
  )
}

//full works page — the project list and banner drawing live in engine/fullWorks.ts

const showDate = (d: string) => d.replace(/(\d+)-(\d+)-(\d+)/, '$2. $3. $1.') // 2026-11-13 → 11. 13. 2026.
// the "Work" dropdown. "Work" itself only opens the menu.
function WorkMenu() {
  const item = `${navLink} block whitespace-nowrap`
  return (
    <div className="group relative">
      <button type="button" data-ink className={`${navLink} inline-flex items-center gap-1.5 uppercase`}>
        Work
        {/* points right, turns to point down when you hover or tab into the menu */}
        <span aria-hidden className="inline-block -rotate-90 text-[15px] leading-none transition-transform duration-300 group-focus-within:rotate-0 group-hover:rotate-0">▾</span>
      </button>
      <div className="absolute left-0 top-full hidden flex-col gap-1.5 pt-2 group-focus-within:flex group-hover:flex">
        <a href="#" data-go="1" data-ink className={item}>selected</a>
        <a href="#" data-go="full" data-open="list" data-ink className={item}>full</a>
      </div>
    </div>
  )
}

// which project is open on the full works page (nothing in the address bar).
// any link with data-open="atom" opens that one. data-open="" goes back to the list, at the
// project you were just on. data-open="list" goes to the top of the list
function useOpenProject() {
  // open = the project showing (null = the list), from = the one to land on when the list comes back
  const [state, setState] = useState<{ open: WorkProject | null; from: string }>({ open: null, from: '' })
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLElement>('[data-open]')
      if (!link) return
      e.preventDefault()
      const id = link.dataset.open
      setState((was) => ({
        open: WORKS.find((w) => w.id === id) ?? null,
        from: id === '' ? was.open?.id ?? '' : '',
      }))
      document.querySelector('[data-full]')?.scrollTo({ top: 0 }) // start the new view at the top
    }
    addEventListener('click', onClick)
    return () => removeEventListener('click', onClick)
  }, [])
  return state
}

// shared looks for the full works page
const fwMono = 'font-mono tracking-[.04em]'
const pillBtn = 'min-h-11 rounded-full border border-[rgba(58,42,66,.3)] px-5 font-mono text-[14px] uppercase tracking-[.08em] transition-colors'

// the dotted "full works" title with dotted sparkles (all their dots move away from the mouse)
function Banner({ title }: { title: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const dots = bannerDots(ref.current!, title) // the dots move away from the mouse
    document.fonts.ready.then(dots.layout) // redo once Playfair has loaded
    const ro = new ResizeObserver(dots.layout)
    ro.observe(ref.current!)
    return () => { ro.disconnect(); dots.dispose() }
  }, [title])
  return (
    <div className="relative h-[clamp(120px,14vw,190px)]">
      {/* the canvas reaches BANNER_PAD past the banner on every side, so pushed dots aren't cut off at its edges */}
      <canvas ref={ref} aria-hidden className="pointer-events-none absolute block" style={{ inset: -BANNER_PAD, width: `calc(100% + ${BANNER_PAD * 2}px)`, height: `calc(100% + ${BANNER_PAD * 2}px)` }} />
      <h1 className="sr-only">{title}</h1>
    </div>
  )
}

// the first frame of each video, copied the first time it loads (nothing is saved to a file).
// it sits behind the video so there's never an empty moment before it starts
const stills = new Map<string, string>()
function copyFrame(v: HTMLVideoElement) {
  const cv = document.createElement('canvas')
  cv.width = 960; cv.height = Math.round((960 * v.videoHeight) / v.videoWidth)
  const x = cv.getContext('2d')!
  x.drawImage(v, 0, 0, cv.width, cv.height)
  if (x.getImageData(0, 0, 1, 1).data[3] === 0) return '' // still see-through = the frame isn't ready yet
  return cv.toDataURL('image/jpeg', 0.8)
}

// a video that loops with no sound. It fades in once it has loaded,
// and only plays while it's on the screen, or just about to be
// natural = show it at its own shape (case study pages) instead of filling a box
function Clip({ src, label, onError, className = '', natural = false }: { src: string; label: string; onError: () => void; className?: string; natural?: boolean }) {
  const [still, setStill] = useState(stills.get(src) ?? '')
  // keeps the frame the first time there is one, then lets the video show
  const grab = (v: HTMLVideoElement) => {
    if (still) return
    const pic = stills.get(src) || copyFrame(v)
    if (!pic) return
    stills.set(src, pic)
    setStill(pic)
  }
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!, layer = v.closest<HTMLElement>('[data-full], [data-scene]')!
    let seen = false // is it on the screen?
    const sync = () => {
      if (seen && layer.dataset.live === 'true') v.play().catch(() => {}) // catch = fine if the browser says no
      else v.pause()
    }
    const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; sync() },
      { root: layer, rootMargin: '-40% 0px -40% 0px' })
      // only counts as "on screen" while it crosses the middle 20% of the screen, so just the one
      // you're looking at plays (or the middle row in grid view) and the rest pause
    const mo = new MutationObserver(sync) // that page or section opened or closed
    io.observe(v)
    mo.observe(layer, { attributeFilter: ['data-live'] })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
  return (
    <video ref={ref} src={src} aria-label={label || undefined} aria-hidden={!label} onError={onError}
      // a tiny skip makes the browser get the first frame ready, even before you scroll to it
      onLoadedData={(e) => { if (!still) e.currentTarget.currentTime = 0.01 }}
      onSeeked={(e) => grab(e.currentTarget)}
      onTimeUpdate={(e) => {
        const v = e.currentTarget
        grab(v)
        // a quick blur as it loops back to the start, so the jump doesn't look like a glitch (Nintendo ad only)
        if (!blurOnLoop(src)) return
        const edge = Math.min(v.currentTime, v.duration - v.currentTime)
        v.style.filter = edge < 0.35 ? 'blur(8px)' : ''
      }}
      muted loop playsInline preload="metadata"
      style={{ opacity: still ? 1 : 0, backgroundImage: still ? `url("${still}")` : undefined }}
      className={`${natural ? 'block h-auto max-h-[85vh] w-auto max-w-full' : 'size-full object-cover'} bg-cover bg-center transition-[opacity,filter] duration-400 ${className}`} />
  )
}

// the project's photo or video, or a soft placeholder if there isn't one (or it doesn't load).
// natural = at its own shape, nothing cut off but the rounded corners (the top of a case study)
function Photo({ project, className = '', natural = false }: { project: WorkProject; className?: string; natural?: boolean }) {
  const [broken, setBroken] = useState(false)
  const src = file(project.image)
  if (natural && src && !broken) return (
    <span className={`flex justify-center ${className}`}>
      <span className="overflow-hidden rounded-[14px] shadow-[0_30px_60px_-40px_rgba(58,42,66,.55)]">
        {isVideo(src)
          ? <Clip src={src} label={project.title} onError={() => setBroken(true)} natural />
          : <img src={src} alt={project.title} onError={() => setBroken(true)} className="block h-auto max-h-[85vh] w-auto max-w-full" />}
      </span>
    </span>
  )
  if (natural) className = 'aspect-video' // no picture yet: a 16:9 placeholder
  return (
    <span className={`block overflow-hidden rounded-[14px] bg-[#E4D5F1] shadow-[0_30px_60px_-40px_rgba(58,42,66,.55)] ${className}`}>
      {!src || broken
        ? <span className="mono-label flex size-full items-center justify-center text-[var(--fw-soft)]">photo</span>
        : isVideo(src)
          ? <Clip src={src} label={project.title} onError={() => setBroken(true)} />
          : <img src={src} alt={project.title} onError={() => setBroken(true)} className="size-full object-cover" />}
    </span>
  )
}

// ✦ date —— category
function Meta({ project, size = 'text-[15px]' }: { project: WorkProject; size?: string }) {
  return (
    <p className={`${fwMono} ${size} flex flex-wrap items-center gap-3`}>
      <span className="text-[var(--fw-pink)]">✦ {showDate(project.date)}</span>
      <span aria-hidden className="h-px w-7 bg-[rgba(58,42,66,.35)]" />
      <span className="text-[var(--fw-soft)]">{project.cats.join(' / ')}</span>
    </p>
  )
}

const Tags = ({ tech, size = 'text-[14px]' }: { tech: string[]; size?: string }) => (
  <ul className="flex flex-wrap gap-2.5">
    {tech.map((t) => <li key={t} className={`${fwMono} ${size} rounded-full border border-[rgba(58,42,66,.3)] bg-white/25 px-4 py-2 lowercase`}>{t}</li>)}
  </ul>
)

function WorkLinks({ project, withOpen = true, size = 'text-[16px]' }: { project: WorkProject; withOpen?: boolean; size?: string }) {
  return (
    <p className={`${fwMono} ${size} flex flex-wrap gap-7`}>
      {withOpen && project.caseStudy && <a href="#" data-open={project.id} className="py-1 text-[var(--fw-pink)] hover:underline">case study</a>}
      {project.play && <a href={project.play} target="_blank" rel="noopener" className="py-1 hover:underline">play</a>}
      {project.source && <a href={project.source} target="_blank" rel="noopener" className="py-1 hover:underline">{project.source.includes('github.com') ? 'github' : 'source'}</a>}
    </p>
  )
}

// one project in the rows view: big photo on one side, words on the other (sides swap every row)
function Row({ project, flip }: { project: WorkProject; flip: boolean }) {
  return (
    <article data-work={project.id} className={`flex flex-wrap items-center gap-16 border-t border-[rgba(58,42,66,.15)] py-12 max-md:gap-8 ${flip ? 'flex-row-reverse' : ''}`}>
      {project.caseStudy // the photo opens the case study, if the project has one
        ? <a href="#" data-open={project.id} tabIndex={-1} className="min-w-0 flex-[1.35_1_480px] max-md:basis-full"><Photo project={project} className="aspect-[16/10]" /></a>
        : <div className="min-w-0 flex-[1.35_1_480px] max-md:basis-full"><Photo project={project} className="aspect-[16/10]" /></div>}
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-[18px]">
        <Meta project={project} />
        <h2 className="text-[clamp(34px,3.4vw,48px)] font-medium leading-[1.05] tracking-[-.02em]">{project.title}</h2>
        <p className={`${fwMono} text-[17px] text-[var(--fw-soft)]`}>{project.tagline}</p>
        <p className="text-[19px] leading-[1.6]">{project.blurb}</p>
        <Tags tech={project.tech} />
        <WorkLinks project={project} />
      </div>
    </article>
  )
}

// one project in the grid view (three across)
function Tile({ project }: { project: WorkProject }) {
  return (
    <article data-work={project.id} className="flex flex-col gap-3.5">
      {project.caseStudy
        ? <a href="#" data-open={project.id} tabIndex={-1}><Photo project={project} className="aspect-[16/10] rounded-xl" /></a>
        : <Photo project={project} className="aspect-[16/10] rounded-xl" />}
      <Meta project={project} size="text-[14px]" />
      <h2 className="text-[28px] font-medium leading-[1.1] tracking-[-.02em]">{project.title}</h2>
      <p className={`${fwMono} text-[15px] text-[var(--fw-soft)]`}>{project.tagline}</p>
      <Tags tech={project.tech} size="text-[13px]" />
      <WorkLinks project={project} size="text-[14px]" />
    </article>
  )
}

const csHeading = 'mono-label mb-3.5 text-[13px] text-[var(--fw-soft)]'

// a project's case study page ("case study"). Sections only show once you fill them in in fullWorks.ts
function CaseStudy({ project }: { project: WorkProject }) {
  // previous / next go through the other case studies only
  const studies = WORKS.filter((w) => w.caseStudy), j = studies.indexOf(project)
  const prev = studies[(j - 1 + studies.length) % studies.length], next = studies[(j + 1) % studies.length]
  return (
    <article className="flex flex-col gap-7">
      <div className="flex flex-col gap-4">
        <Meta project={project} size="text-[16px]" />
        <h1 className="text-[clamp(44px,5.4vw,76px)] font-medium leading-none tracking-[-.03em]">{project.title}</h1>
        <p className={`${fwMono} text-[20px] text-[var(--fw-soft)]`}>{project.tagline}</p>
      </div>
      <Photo project={project} natural />
      <div className="flex flex-wrap gap-14 pt-5">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-9">
          <section>
            <h2 className={csHeading}>overview</h2>
            <p className="text-[21px] leading-[1.65]">{project.blurb}</p>
            {project.about && <p className="mt-4 text-[19px] leading-[1.65]">{project.about}</p>}
          </section>
          {project.made && (
            <section>
              <h2 className={csHeading}>how it's made</h2>
              <p className="text-[19px] leading-[1.65]">{project.made}</p>
            </section>
          )}
        </div>
        <aside className="flex max-w-[320px] flex-[1_1_260px] flex-col gap-7 self-start rounded-2xl border border-white/70 bg-white/30 p-6">
          {project.role && <div><h2 className={csHeading}>role</h2><p className="text-[17px]">{project.role}</p></div>}
          <div><h2 className={csHeading}>built with</h2><Tags tech={project.tech} /></div>
          <div><h2 className={csHeading}>year</h2><p className="text-[17px]">{project.date.slice(0, 4)}</p></div>
          <WorkLinks project={project} withOpen={false} />
        </aside>
      </div>
      {project.process && project.process.length > 0 && (
        <section className="pt-5">
          <h2 className={csHeading}>process</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-6">
            {project.process.map((pic) => (
              <figure key={pic.image} className="flex flex-col gap-2.5">
                <img src={import.meta.env.BASE_URL + pic.image} alt={pic.caption} className="aspect-[4/3] w-full rounded-[14px] object-cover" />
                <figcaption className={`${fwMono} text-[14px] text-[var(--fw-soft)]`}>{pic.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {project.learned && (
        <section>
          <h2 className={csHeading}>what I learned</h2>
          <p className="text-[19px] leading-[1.65]">{project.learned}</p>
        </section>
      )}
      <nav aria-label="More projects" className={`${fwMono} flex justify-between gap-6 border-t border-[rgba(58,42,66,.15)] pt-8 text-[16px]`}>
        <a href="#" data-open={prev.id} className="py-2.5 hover:underline">← {prev.title}</a>
        <a href="#" data-open={next.id} className="py-2.5 hover:underline">{next.title} →</a>
      </nav>
    </article>
  )
}

const ROWS_SVG = <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="3" width="14" height="5" rx="1" /><rect x="2" y="10" width="14" height="5" rx="1" /></svg>
const GRID_SVG = <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4">{[1.5, 7, 12.5].flatMap((x) => [2, 10].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="6" rx="1" />))}</svg>

// the list: category pills, the rows / grid switch, then the projects
type Filter = Category | 'all'
type View = 'rows' | 'grid'
type ListProps = { cat: Filter; setCat: (c: Filter) => void; view: View; setView: (v: View) => void; from: string }

function WorksList({ cat, setCat, view, setView, from }: ListProps) {
  // when you come back from a project, put that project in the middle of the screen
  // (LayoutEffect = before the screen is drawn, so you never see it jump)
  useLayoutEffect(() => {
    const el = from && document.querySelector<HTMLElement>(`[data-work="${from}"]`)
    const page = document.querySelector<HTMLElement>('[data-full]')
    if (!el || !page) return
    const box = el.getBoundingClientRect(), view = page.getBoundingClientRect()
    page.scrollTop += box.top - view.top - Math.max(70, (view.height - box.height) / 2) // 70 keeps it clear of the header
  }, [from])

  const shown = WORKS
    .filter((w) => cat === 'all' || w.cats.includes(cat))
    .sort((a, b) => b.date.localeCompare(a.date)) // newest first

  return (
    <>
      <div className="mb-6 mt-1 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Categories" className="flex flex-wrap gap-2.5">
          {CATEGORIES.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={key === cat} onClick={() => setCat(key)}
              className={`${pillBtn} ${key === cat ? 'bg-white/55' : 'opacity-70 hover:opacity-100'}`}>{label}</button>
          ))}
        </div>
        <div role="group" aria-label="Layout" className="flex gap-1 rounded-full border border-[rgba(58,42,66,.3)] p-1">
          {([['rows', 'rows', ROWS_SVG], ['grid', 'grid', GRID_SVG]] as const).map(([v, label, icon]) => (
            <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}
              className={`flex min-h-10 items-center gap-2 rounded-full px-4 font-mono text-[13px] uppercase tracking-[.08em] ${v === view ? 'bg-white/60' : 'opacity-70 hover:opacity-100'}`}>
              {icon}{label}
            </button>
          ))}
        </div>
      </div>
      {!shown.length && <p className="py-16 text-center text-[var(--fw-soft)]">nothing here yet ✦</p>}
      {view === 'rows'
        ? <div>{shown.map((w, i) => <Row key={w.id} project={w} flip={i % 2 === 1} />)}</div>
        : <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-x-7 gap-y-10 pt-2">{shown.map((w) => <Tile key={w.id} project={w} />)}</div>}
    </>
  )
}

// the full works page: a layer over the timeline that fades in and out (see useTimeline)
function FullWorks() {
  const { open, from } = useOpenProject()
  // kept here and not in WorksList, because the list goes away while a project is open and would forget them
  const [cat, setCat] = useState<Filter>('all')
  const [view, setView] = useState<View>('rows') // starts on rows
  // if you used ← → to reach a project the category is hiding, show all so it's there when you go back
  const hidden = open && cat !== 'all' && !open.cats.includes(cat)
  if (hidden) setCat('all')
  const back = `mono-label self-start py-3 text-[13px] hover:underline`

  // pt-[54px]: the header text is 18px from the top and 18px tall, so the page starts 18px below it — the same gap
  return (
    <section data-full aria-label="Full works" className="no-scrollbar invisible pointer-events-none fixed inset-0 z-[12] overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y pt-[54px] text-[#3A2A42] opacity-0 will-change-[transform,opacity,filter] data-[live=true]:pointer-events-auto">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-pad pb-24 pt-2">
        {open ? (
          <>
            {/* different keys so React never reuses one link as the other mid-click */}
            <a key="to-list" href="#" data-open="" className={back}>← all works</a>
            <CaseStudy key={open.id} project={open} />
          </>
        ) : (
          <>
            <a key="to-home" href="#" data-go="0" className={back}>← back to home</a>
            <Banner title="full works" />
            <WorksList cat={cat} setCat={setCat} view={view} setView={setView} from={from} />
          </>
        )}
      </div>
    </section>
  )
}

//puts it together

export default function App() {
  useTimeline()
  return (
    <>
      <Background />
      <Header />
      <Techy />
      <main className="pointer-events-none fixed inset-0 z-10">
        <Front />
        <Works />
        <Resume />
        <Skills />
        <Contact />
      </main>
      <FullWorks />
      <Cursor />
    </>
  )
}