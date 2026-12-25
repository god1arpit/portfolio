import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useSpring } from 'framer-motion'
import { X, MessageCircle } from 'lucide-react'
import waveImg from './assets/mascot/wave.png'
import thumbsupImg from './assets/mascot/thumbsup.png'
import laptopImg from './assets/mascot/laptop.png'
import confidentImg from './assets/mascot/confident.png'
import cheerImg from './assets/mascot/cheer.png'

const SECTION_SCENES = {
  hero: {
    sprite: waveImg,
    alt: 'Modi ji waving mascot',
    messages: [
      'Namaste Mitron! Arpit ke portfolio mein swagat hai! 👋',
      'Scroll karo, bahut kamaal ke projects hain!',
    ],
    imgClass: 'w-24 md:w-32',
  },
  showcase: {
    sprite: thumbsupImg,
    alt: 'Modi ji thumbs up mascot',
    messages: [
      'Wah! Visuals ekdum first-class lag rahe hain! 👍',
      'Hover karke cards check karo!',
    ],
    imgClass: 'w-20 md:w-24',
  },
  about: {
    sprite: confidentImg,
    alt: 'Modi ji confident mascot',
    messages: [
      'Chandigarh University · AI & ML · Patent bhi filed hai!',
      'Full-stack + IoT + ML — solid combo hai!',
    ],
    imgClass: 'w-20 md:w-24',
  },
  skills: {
    sprite: laptopImg,
    alt: 'Modi ji coding on laptop mascot',
    messages: [
      'React, Node, Python, FastAPI — full-stack power! 💻',
      'Tech stack bilkul Atmanirbhar hai!',
    ],
    imgClass: 'w-28 md:w-36',
  },
  projects: {
    sprite: laptopImg,
    alt: 'Modi ji checking projects on laptop mascot',
    messages: [
      'Filter tabs try karo — BuildTrack aur Netflix ML dekho!',
      'Real-time WebSockets se IoT tak, sab live hai!',
    ],
    imgClass: 'w-28 md:w-36',
  },
  experience: {
    sprite: confidentImg,
    alt: 'Modi ji proud mascot',
    messages: [
      'Auspify ML Internship completed! (Oct – Nov 2026) ✅',
      '93% genre accuracy wala Netflix recommender banaya!',
    ],
    imgClass: 'w-20 md:w-24',
  },
  education: {
    sprite: cheerImg,
    alt: 'Modi ji cheering with Indian flag mascot',
    messages: [
      '162+ LeetCode solved & top certs! Jai Hind! 🇮🇳',
      'Microsoft, IBM, Google & Apple Swift — shaandaar!',
    ],
    imgClass: 'w-28 md:w-36',
  },
  contact: {
    sprite: thumbsupImg,
    alt: 'Modi ji thumbs up contact mascot',
    messages: [
      'Connect karo ya Resume download karo! All the best! 🚀',
      'Seedha message bhejo, reply zaroor aayega!',
    ],
    imgClass: 'w-20 md:w-24',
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
  const [section, setSection] = useState('hero')
  const [msgIndex, setMsgIndex] = useState(0)
  const [showBubble, setShowBubble] = useState(true)
  const [minimized, setMinimized] = useState(false)
  const [ready, setReady] = useState(false)
  const [bounceKey, setBounceKey] = useState(0)
  const mascotRef = useRef(null)

  // Smooth spring values for cursor-follow look/tilt
  const tiltX = useSpring(0, { stiffness: 180, damping: 20 })
  const tiltY = useSpring(0, { stiffness: 180, damping: 20 })
  const shiftX = useSpring(0, { stiffness: 180, damping: 22 })
  const shiftY = useSpring(0, { stiffness: 180, damping: 22 })

  // Reveal cleanly right after Tiles preloader finishes (1.8s)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1900)
    return () => clearTimeout(t)
  }, [])

  // Track which section is currently on screen
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 260) {
        setSection('hero')
        return
      }
      const probeY = window.scrollY + window.innerHeight * 0.42
      let matched = 'hero'
      for (const id of SECTION_ORDER.slice(1)) {
        const el = document.getElementById(id)
        if (!el) continue
        if (probeY >= el.offsetTop) {
          matched = id
        }
      }
      setSection(matched)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Reset message index & auto-pop bubble on section change (when not minimized)
  useEffect(() => {
    setMsgIndex(0)
    if (!minimized) setShowBubble(true)
  }, [section, minimized])

  // Track cursor so mascot gently leans & looks toward the pointer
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

      shiftX.set(Math.max(-6, Math.min(6, dx * 18)))
      shiftY.set(Math.max(-5, Math.min(5, dy * 14)))
      tiltY.set(Math.max(-10, Math.min(10, dx * 22)))
      tiltX.set(Math.max(-8, Math.min(8, -dy * 18)))
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [shiftX, shiftY, tiltX, tiltY])

  const scene = SECTION_SCENES[section] || SECTION_SCENES.hero
  const activeMessage = scene.messages[msgIndex % scene.messages.length]

  const handleMascotClick = () => {
    setBounceKey((k) => k + 1)
    if (!showBubble) {
      setShowBubble(true)
    } else {
      setMsgIndex((i) => (i + 1) % scene.messages.length)
    }
  }

  if (!ready) return null

  return (
    <div
      className="fixed bottom-4 right-4 md:bottom-5 md:right-6 z-40 flex flex-col items-end pointer-events-none select-none"
      aria-live="polite"
    >
      {minimized ? (
        <motion.button
          type="button"
          onClick={() => {
            setMinimized(false)
            setShowBubble(true)
          }}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="pointer-events-auto relative w-12 h-12 rounded-full bg-[#0f0f14]/90 border border-amber-400/50 shadow-[0_6px_22px_rgba(223,172,67,0.3)] overflow-hidden flex items-center justify-center cursor-pointer"
          aria-label="Open mascot"
          title="Open mascot"
        >
          <img
            src={waveImg}
            alt="Open mascot"
            className="w-11 h-11 object-contain translate-y-0.5"
          />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 border border-[#09090b] flex items-center justify-center">
            <MessageCircle size={8} className="text-[#09090b]" />
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          className="flex flex-col items-end"
        >
          {/* Speech Bubble */}
          <AnimatePresence mode="wait">
            {showBubble && (
              <motion.div
                key={`${section}-${msgIndex}`}
                initial={{ opacity: 0, y: 10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.94 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto relative mb-2 mr-1 max-w-[205px] md:max-w-[235px] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-[#101016]/95 border border-amber-400/40 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_18px_rgba(223,172,67,0.16)]"
              >
                <button
                  type="button"
                  onClick={() => setShowBubble(false)}
                  className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-[#191922] border border-white/15 hover:border-amber-400/60 text-stone-400 hover:text-amber-200 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Hide message"
                  title="Hide message"
                >
                  <X size={10} />
                </button>
                <p className="text-[11.5px] md:text-xs font-medium leading-snug text-stone-100">
                  {activeMessage}
                </p>
                {/* Bubble pointer arrow */}
                <span className="absolute -bottom-1.5 right-6 w-3 h-3 rotate-45 bg-[#101016] border-r border-b border-amber-400/40" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Character Container */}
          <div className="relative flex items-end">
            {/* Minimize button */}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="pointer-events-auto absolute -top-1 -left-2 z-20 w-5 h-5 rounded-full bg-[#14141c]/90 border border-white/15 hover:border-amber-400/60 text-stone-400 hover:text-amber-200 flex items-center justify-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
              aria-label="Minimize mascot"
              title="Minimize mascot"
            >
              <X size={10} />
            </button>

            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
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
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                className="pointer-events-auto relative focus:outline-none cursor-pointer bg-transparent border-0 p-0"
                aria-label="Interactive mascot — click for next message"
                title="Click me!"
              >
                {/* Subtle warm ambient aura behind mascot */}
                <div className="absolute inset-2 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />

                <motion.div
                  key={bounceKey}
                  initial={bounceKey > 0 ? { scale: 0.9 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={scene.sprite}
                      src={scene.sprite}
                      alt={scene.alt}
                      initial={{ opacity: 0, scale: 0.85, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 6 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                      className={`${scene.imgClass} h-auto relative z-10 object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]`}
                      draggable={false}
                    />
                  </AnimatePresence>
                </motion.div>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
