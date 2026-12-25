import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useSpring } from 'framer-motion'
import { X, MessageCircle } from 'lucide-react'
import waveImg from './assets/mascot/wave.png'
import thumbsupImg from './assets/mascot/thumbsup.png'
import laptopImg from './assets/mascot/laptop.png'
import confidentImg from './assets/mascot/confident.png'
import cheerImg from './assets/mascot/cheer.png'

const ALL_SPRITES = [waveImg, thumbsupImg, laptopImg, confidentImg, cheerImg]

const SECTION_SCENES = {
  hero: {
    sprite: waveImg,
    alt: 'Modi ji waving mascot',
    messages: [
      'Namaste Mitron! Arpit ke portfolio mein swagat hai! 👋',
      'Neeche scroll karo, solid projects hain!',
    ],
    imgStyle: 'w-[104%] max-w-none translate-x-[1%] translate-y-[12%]',
  },
  showcase: {
    sprite: thumbsupImg,
    alt: 'Modi ji thumbs up mascot',
    messages: [
      'Wah! Visuals ekdum first-class lag rahe hain! 👍',
      'Cards par hover karke dekho!',
    ],
    imgStyle: 'w-[116%] max-w-none translate-x-[4%] translate-y-[26%]',
  },
  about: {
    sprite: confidentImg,
    alt: 'Modi ji confident mascot',
    messages: [
      'Chandigarh University · AI & ML · Patent bhi filed hai!',
      'Full-stack + IoT + ML — solid combo hai!',
    ],
    imgStyle: 'w-[86%] max-w-none translate-y-[14%]',
  },
  skills: {
    sprite: laptopImg,
    alt: 'Modi ji coding on laptop mascot',
    messages: [
      'React, Node, Python, FastAPI — full-stack power! 💻',
      'Tech stack bilkul Atmanirbhar hai!',
    ],
    imgStyle: 'w-[112%] max-w-none translate-x-[3%] translate-y-[14%]',
  },
  projects: {
    sprite: laptopImg,
    alt: 'Modi ji checking projects on laptop mascot',
    messages: [
      'Filter tabs try karo — BuildTrack & Netflix ML dekho!',
      'Real-time WebSockets se IoT tak, sab live hai!',
    ],
    imgStyle: 'w-[112%] max-w-none translate-x-[3%] translate-y-[14%]',
  },
  experience: {
    sprite: confidentImg,
    alt: 'Modi ji proud mascot',
    messages: [
      'Auspify ML Internship completed! (Oct – Nov 2026) ✅',
      '93% genre accuracy wala Netflix recommender banaya!',
    ],
    imgStyle: 'w-[86%] max-w-none translate-y-[14%]',
  },
  education: {
    sprite: cheerImg,
    alt: 'Modi ji cheering with Indian flag mascot',
    messages: [
      '162+ LeetCode solved & top certs! Jai Hind! 🇮🇳',
      'Microsoft, IBM, Google & Apple Swift — shaandaar!',
    ],
    imgStyle: 'w-[100%] max-w-none translate-x-[1%] translate-y-[11%]',
  },
  contact: {
    sprite: thumbsupImg,
    alt: 'Modi ji thumbs up contact mascot',
    messages: [
      'Connect karo ya Resume download karo! All the best! 🚀',
      'Seedha message bhejo, reply zaroor aayega!',
    ],
    imgStyle: 'w-[116%] max-w-none translate-x-[4%] translate-y-[26%]',
  },
}

const SECTION_ORDER = [
  'hero',
  'showcase',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'contact',
]

export default function Mascot() {
  const [state, setState] = useState({ section: 'hero', msgIndex: 0 })
  const [showBubble, setShowBubble] = useState(true)
  const [minimized, setMinimized] = useState(false)
  const [ready, setReady] = useState(false)
  const [bounceKey, setBounceKey] = useState(0)
  const sectionRef = useRef('hero')
  const mascotRef = useRef(null)

  // Smooth spring values for cursor-follow look/tilt
  const tiltX = useSpring(0, { stiffness: 220, damping: 22 })
  const tiltY = useSpring(0, { stiffness: 220, damping: 22 })
  const shiftX = useSpring(0, { stiffness: 220, damping: 24 })
  const shiftY = useSpring(0, { stiffness: 220, damping: 24 })

  // Preload all 5 sprites upfront so switching sections has zero delay/pop-in
  useEffect(() => {
    ALL_SPRITES.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Appear smoothly right as Tiles preloader finishes (1.8s)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1800)
    return () => clearTimeout(t)
  }, [])

  // Instant scroll tracking synced with viewport & bottom-of-page detection
  useEffect(() => {
    const detectSection = () => {
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      if (scrollY + vh >= docHeight - 80) {
        return 'contact'
      }
      if (scrollY < 220) {
        return 'hero'
      }

      const probeY = scrollY + vh * 0.35
      let matched = 'hero'
      for (const id of SECTION_ORDER.slice(1)) {
        const el = document.getElementById(id)
        if (!el) continue
        if (probeY >= el.offsetTop) {
          matched = id
        }
      }
      return matched
    }

    const handleScroll = () => {
      const next = detectSection()
      if (next !== sectionRef.current) {
        sectionRef.current = next
        // Single atomic update — no double-render lag!
        setState({ section: next, msgIndex: 0 })
        setShowBubble(true)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Subtle cursor-follow tilt (desktop fine pointer only)
  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const handleMove = (e) => {
      const el = mascotRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / Math.max(window.innerWidth, 1)
      const dy = (e.clientY - cy) / Math.max(window.innerHeight, 1)

      shiftX.set(Math.max(-5, Math.min(5, dx * 15)))
      shiftY.set(Math.max(-4, Math.min(4, dy * 12)))
      tiltY.set(Math.max(-10, Math.min(10, dx * 20)))
      tiltX.set(Math.max(-8, Math.min(8, -dy * 16)))
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [shiftX, shiftY, tiltX, tiltY])

  const scene = SECTION_SCENES[state.section] || SECTION_SCENES.hero
  const activeMessage = scene.messages[state.msgIndex % scene.messages.length]

  const handleMascotClick = () => {
    setBounceKey((k) => k + 1)
    if (!showBubble) {
      setShowBubble(true)
    } else {
      setState((prev) => ({
        ...prev,
        msgIndex: (prev.msgIndex + 1) % scene.messages.length,
      }))
    }
  }

  if (!ready) return null

  return (
    <div
      className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 flex flex-col items-end pointer-events-none select-none"
      aria-live="polite"
    >
      {minimized ? (
        <motion.button
          type="button"
          onClick={() => {
            setMinimized(false)
            setShowBubble(true)
          }}
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="pointer-events-auto relative w-12 h-12 rounded-full bg-[radial-gradient(circle_at_50%_75%,rgba(223,172,67,0.2),rgba(13,13,18,0.96)_72%)] border border-amber-400/40 shadow-[0_8px_24px_rgba(0,0,0,0.6),0_0_18px_rgba(223,172,67,0.2)] overflow-hidden flex items-center justify-center cursor-pointer"
          aria-label="Open mascot"
          title="Open mascot"
        >
          <img
            src={waveImg}
            alt="Open mascot"
            className="w-[108%] max-w-none translate-y-[12%] brightness-[0.9] contrast-[1.03] saturate-[0.88] sepia-[0.08]"
          />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 border border-[#09090b] flex items-center justify-center">
            <MessageCircle size={8} className="text-[#09090b]" />
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="group/mascot flex flex-col items-end"
        >
          {/* Sleek Luxury Speech Bubble — anchored above medallion for zero jump & instant swap */}
          <div className="relative flex items-end">
            <AnimatePresence initial={false}>
              {showBubble && (
                <motion.div
                  key={`${state.section}-${state.msgIndex}`}
                  initial={{ opacity: 0, y: 5, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.06 } }}
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                  className="pointer-events-auto absolute bottom-full right-0 mb-2.5 w-max max-w-[200px] md:max-w-[228px] px-3.5 py-2 rounded-2xl rounded-br-sm bg-[#0f0f15]/92 border border-amber-400/30 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(223,172,67,0.12)]"
                >
                  <button
                    type="button"
                    onClick={() => setShowBubble(false)}
                    className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-[#181820] border border-white/15 hover:border-amber-400/60 text-stone-400 hover:text-amber-200 flex items-center justify-center opacity-0 group-hover/mascot:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Hide message"
                    title="Hide message"
                  >
                    <X size={9} />
                  </button>
                  <p className="text-[11px] md:text-[11.5px] font-medium leading-snug text-stone-200">
                    {activeMessage}
                  </p>
                  {/* Matching pointer triangle */}
                  <span className="absolute -bottom-[5px] right-7 md:right-8 w-2.5 h-2.5 rotate-45 bg-[#0f0f15] border-r border-b border-amber-400/30" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hover-only subtle minimize control */}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="pointer-events-auto absolute -top-1 -left-1 z-30 w-5 h-5 rounded-full bg-[#121218]/95 border border-white/15 hover:border-amber-400/60 text-stone-400 hover:text-amber-200 flex items-center justify-center opacity-0 group-hover/mascot:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
              aria-label="Minimize mascot"
              title="Minimize mascot"
            >
              <X size={10} />
            </button>

            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
            >
              <motion.button
                ref={mascotRef}
                type="button"
                onClick={handleMascotClick}
                style={{
                  x: shiftX,
                  y: shiftY,
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformPerspective: 600,
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                className="pointer-events-auto relative w-[84px] h-[84px] md:w-[100px] md:h-[100px] rounded-full bg-[radial-gradient(circle_at_50%_75%,rgba(223,172,67,0.22),rgba(13,13,18,0.96)_72%)] border border-amber-400/40 ring-1 ring-amber-300/15 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.7),0_0_26px_rgba(223,172,67,0.18)] overflow-hidden flex items-center justify-center focus:outline-none cursor-pointer p-0 transition-shadow hover:shadow-[0_14px_40px_rgba(0,0,0,0.75),0_0_32px_rgba(223,172,67,0.32)]"
                aria-label="Interactive mascot — click for next message"
                title="Click me!"
              >
                <motion.div
                  key={bounceKey}
                  initial={bounceKey > 0 ? { scale: 0.9 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <motion.img
                    key={scene.sprite}
                    src={scene.sprite}
                    alt={scene.alt}
                    initial={{ opacity: 0.35, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className={`${scene.imgStyle} h-auto object-contain brightness-[0.9] contrast-[1.03] saturate-[0.88] sepia-[0.08]`}
                    draggable={false}
                  />
                </motion.div>

                {/* Soft bottom vignette so chest dissolves cleanly into the Onyx medallion rim */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/35 to-transparent" />
                {/* Subtle glass rim highlight */}
                <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/[0.08]" />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
