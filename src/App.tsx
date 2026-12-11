import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { createEngine, clamp, win } from "./engine/setup"

const pages = [0,1,2,3,4.5,6,7.5]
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
  [0, 'front'], [0.75, 'works'], [3.55, 'works'], [4.05, 'resume'],
  [5.25, 'resume'], [5.6, 'skills'], [6.6, 'skills'], [7.1, 'contact'],
]

type project = {
  title: string
  tags: string
  year: string
  blurb: string 
  link: string 
  image: string
}

const PROJECTS: project[] = [
  {
    title: 'Atom Simulation', tags: 'JavaScript · HTML · CSS', year: '2026',
    blurb: 'xyz',
    link: '#', image: '/projects/atom.jpg',
  },
  {
    title: 'Mock Nintendo Campaign', tags: 'Illustrator · Blender · Photoshop', year: '2026',
    blurb: 'xyz',
    link: '#', image: '/projects/nint.jpg',
  },
  {
    title: 'Perseverance', tags: 'unity · webgl · c#', year: '2026',
    blurb: 'xyz',
    link: '#', image: '/projects/pers.jpg',
  },
  //to add more add another page
]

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
      'Develop **web-based tools using HTML, CSS, and JavaScript** to automate repetitive workflows; implement app features, debug code, and test functionality to improve usability and product performance.',
      'Design **UI/UX wireframes, interfaces, and interaction flows in Figma**, translating product concepts into user-centered digital experiences.',
      'Create **branded graphics and promotional assets** using Figma, Adobe Photoshop, Illustrator, InDesign, and Canva to maintain visual consistency across platforms.',
    ],
    tags: ['html', 'css', 'javascript', 'figma', 'adobe cc'],
  },
  {
    date: 'August 2025 – Present', title: 'Departmental Technology & Design Assistant',
    org: 'The New School, College of Politics and Social Science', meta: 'New York, NY',
    points: [
      'Develop and maintain departmental web content using **HTML, CSS, JavaScript, and WordPress**, refining page layouts, navigation, and digital content to improve usability, accessibility, and user experience.',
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
      'Updated **200+ faculty profiles** on departmental websites using HTML, CSS, and content management systems, refining page content, formatting, links, and layouts to improve consistency, navigation, and accessibility.',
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
  ['web development', 'HTML, CSS, React, Tailwind CSS, three.js, Responsive Web Design & Animations, WordPress, API Integration, External Libraries'],
  ['software & tools', 'Unity, Git, GitHub, Fork, Vite, NPM, VS Code, SourceTree, Figma, Blender, SketchUp'],
  ['design', 'UI/UX Design, Wireframing, Interactive Prototyping, Typography, Visual Design, Adobe Photoshop, Adobe Illustrator, Adobe InDesign, Canva'],
  ['creative technology', 'p5.js, WebGL, MediaPipe, Webcam-Based Interaction, Generative Graphics, Interactive Visualization, 2D/3D Graphics, 3D Modeling, Digital Fabrication, Motion and Interaction Design'],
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

//turns colors to numbers
const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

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
      if (touchY === null) return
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
      goTo(Number(link.dataset.go))
    }

    //saves the mouse cordinates for the thingy at the bottom
    const onMouse = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }

    const engine = createEngine(document.getElementById('stage') as HTMLCanvasElement, PROJECTS)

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

      
      // colours to css

      //blended for position
      const pal = paletteAt(p)
      //makes the css list for the new values of where you are
      const vars = {
        '--bg': pal.bg, '--ink': pal.text, '--c1': pal.c1, '--c2': pal.c2, '--c3': pal.c3,
        '--mx': `${(mouse.x / innerWidth) * 100}%`, '--my': `${(mouse.y / innerHeight) * 100}%`,
      }
      //takes the list and puts it onto the page itself
      Object.entries(vars).forEach(([name, value]) => document.documentElement.style.setProperty(name, value))
      //from engine
      engine.update({ p, vel, time: now / 1000, dt, colors: pal, mouseX: mouse.x, mouseY: mouse.y })      // sections

      //for everywhere
      each('[data-scene]', (el) => {
        //the from to
        const from = Number(el.dataset.from), to = Number(el.dataset.to)
        //how much it should be shown
        const o = win(p, from, to)
        //sets the areas visability
        el.style.opacity = String(o)
        //if it is almost gone, hide so you can't click it
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
        //slides smoothly as you pass
        el.style.transform = `translateY(${(p - clamp(p, from, to)) * -60}px)`
        //blurs as you go
        el.style.filter = o < 0.99 ? `blur(${(1 - o) * 10}px)` : 'none'
        el.dataset.live = String(o > 0.5) // makes it clickable if half is visable
      })

      // works

      //starts project 1
      const q = p - 1
      //rounds to pick the current project
      const active = clamp(Math.round(q), 0, PROJECTS.length - 1)
      //shows one and not the rest
      each('[data-work-item]', (li, i) => { li.dataset.active = String(i === active) })

      //rounds pads to 4 digets
      const pad4 = (n: number) => String(Math.floor(n)).padStart(4, '0')
      //writes the data for the display parts 
      each('[data-coords]', (el) => { el.textContent = `x ${pad4(mouse.x)} · y ${pad4(mouse.y)}` })
      each('[data-hint]', (el) => { el.style.opacity = p < 0.2 ? '1' : '0' })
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
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-pad py-[18px]">
    <a href="#" data-go="0" className="font-mono text-[12px] font-medium uppercase tracking-[.2em]">
      Aiyana Puranda
    </a>
      <nav aria-label="Sections" className="caps flex gap-[22px] text-[11px] max-md:gap-3">
      <div className="group relative">
        <a href="#" data-go="1" className={navLink}>Work ▾</a>
        <div className="absolute left-0 top-full hidden pt-2 group-focus-within:block group-hover:block">
          <a href={`${import.meta.env.BASE_URL}p5.html`} target="_blank" rel="noopener" className={`${navLink} block whitespace-nowrap`}>
            p5.js ↗
          </a>
        </div>
      </div>
        <a href="#" data-go="4.5" className={navLink}>Resume</a>
        <a href="#" data-go="6" className={`${navLink} max-md:hidden`}>Skills</a>
        <a href="#" data-go="7.5" className={navLink}>Contact</a>
      </nav>
    </header>
  )
}


function Techy() {
  const [time, setTime] = useState('--:--:--')
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour12: false }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div aria-hidden className="caps pointer-events-none fixed inset-0 z-[15] text-[11px]">
      <span className="absolute bottom-[18px] right-pad text-right leading-[1.7]">
        <span data-coords>x 0000 · y 0000</span><br />{time} local
      </span>
      <span data-hint className="absolute bottom-[22px] left-1/2 -translate-x-1/2 transition-opacity duration-700">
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
  return (
    <Scene from={0.75} to={3.25} className="flex flex-col justify-center max-md:justify-end max-md:pb-[90px]">

      {/* list on the left */} 
      <h2 className="mb-3.5 text-[clamp(26px,2.4vw,38px)] font-normal uppercase tracking-[-.02em]">Selected work</h2>
      <ol className="mono-label flex max-w-[360px] flex-col gap-1.5">
        {PROJECTS.map((pr, i) => (
          <li key={i} data-work-item className="group">
            <button type="button" data-go={i + 1} className="flex min-h-11 items-center gap-2.5 text-left opacity-55 transition-opacity group-data-[active=true]:opacity-100">
              <img
                src={pr.image}
                alt=""
                className="h-[35px] w-14 border border-current object-cover grayscale-[.6] transition-all duration-400 group-data-[active=true]:h-[52px] group-data-[active=true]:w-[84px] group-data-[active=true]:grayscale-0"
              />
              <span className="opacity-70">[0{i + 1}]</span>
              <span>{pr.title}</span>
            </button>
            <p className="mb-2 ml-[66px] max-h-0 overflow-hidden normal-case leading-normal tracking-[.02em] transition-[max-height] duration-500 group-data-[active=true]:max-h-[90px] max-md:hidden max-md:group-data-[active=true]:block">
              {pr.blurb}{' '}
              <a href={pr.link} target="_blank" rel="noopener" className="border-b border-current uppercase tracking-[.12em]">open ↗</a>
            </p>
          </li>
        ))}
      </ol>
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
    <Scene from={4.25} to={4.75} className="grid grid-cols-[minmax(260px,.8fr)_minmax(0,1.2fr)] gap-[clamp(28px,5vw,96px)] pb-[60px] pt-24 max-md:grid-cols-1 max-md:grid-rows-[auto_1fr] max-md:gap-2.5 max-md:pt-20">
      {/* left column */}
      <div className="flex flex-col gap-3.5 self-start pt-[4vh] max-md:gap-1.5 max-md:pt-0">
        <h2 className="text-[clamp(40px,4.4vw,68px)] font-light leading-none tracking-[-.035em] max-md:text-[34px]">Resume</h2>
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
          <li><a href={LINKS.linkedin} target="_blank" rel="noopener" className={underline}>linkedin ↗</a></li>
          <li><a href={LINKS.github} target="_blank" rel="noopener" className={underline}>github ↗</a></li>
          <li><a href={LINKS.itch} target="_blank" rel="noopener" className={underline}>itch ↗</a></li>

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
    <Scene from={5.75} to={6.25} className="flex flex-col justify-center gap-[18px]">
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
    <Scene from={7.25} to={8} className="flex flex-col items-center justify-center gap-3.5 text-center">
      <h2 className="text-[clamp(48px,7vw,110px)] font-normal uppercase leading-[.95] tracking-[-.03em] [text-shadow:0_0_30px_rgba(0,0,0,.5)]">
        Contact
      </h2>
      <p className="mono-label">can't wait to meet you!</p>
      <a href={LINKS.email} className="border-b border-current text-[clamp(24px,3vw,40px)] font-extralight">[ ysanne007@gmail.com ]</a>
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
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 mix-blend-difference [@media(hover:none)]:hidden">
      <i
        data-cursor
        className="absolute left-0 top-0 before:absolute before:-left-[7px] before:top-0 before:h-px before:w-3.5 before:bg-white before:content-[''] after:absolute after:-top-[7px] after:left-0 after:h-3.5 after:w-px after:bg-white after:content-['']"
      />
    </div>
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
      <Cursor />
    </>
  )
}