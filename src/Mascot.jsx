import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence, useSpring, useMotionValue } from 'framer-motion'
import { X, MessageCircle, ArrowRight } from 'lucide-react'
import waveImg from './assets/mascot/wave.png'
import thumbsupImg from './assets/mascot/thumbsup.png'
import laptopImg from './assets/mascot/laptop.png'
import confidentImg from './assets/mascot/confident.png'
import cheerImg from './assets/mascot/cheer.png'

const ALL_SPRITES = [waveImg, thumbsupImg, laptopImg, confidentImg, cheerImg]

const TOUR_STOPS = [
  {
    id: 'hero-techtext',
    sprite: waveImg,
    alt: 'Modi ji waving mascot',
    message: 'Namaste Mitron! Is naam ko drag ya click karke dekh! ✨',
    doneMessage: 'Wah! Dekha kaisa interactive hai! 👏',
    imgStyle: 'w-[104%] max-w-none translate-x-[1%] translate-y-[12%]',
    spotlight: false,
    dockBottomRight: true,
    nextLabel: 'Tour shuru karo',
  },
  {
    id: 'about-reveal',
    sprite: confidentImg,
    alt: 'Modi ji pointing to reveal button',
    message: 'Ise click karke dekh — phone & email reveal hoga! 👀',
    doneMessage: 'Shaabaash! Ab copy bhi kar sakte ho! 👍',
    imgStyle: 'w-[86%] max-w-none translate-y-[14%]',
    spotlight: true,
    dockBottomRight: false,
    nextLabel: 'Agla',
  },
  {
    id: 'projects-filters',
    sprite: laptopImg,
    alt: 'Modi ji pointing to project filters',
    message: 'Ye filter button click karke dekh! AI/ML & Full-Stack! 💻',
    doneMessage: 'Ekdum first-class! BuildTrack bhi dekho! 🔥',
    imgStyle: 'w-[112%] max-w-none translate-x-[3%] translate-y-[14%]',
    spotlight: true,
    dockBottomRight: false,
    nextLabel: 'Agla',
  },
  {
    id: 'experience-card',
    sprite: cheerImg,
    alt: 'Modi ji celebrating completed internship',
    message: 'Auspify ML Internship completed! (Oct–Nov 2026) ✅',
    doneMessage: '93% genre accuracy — Jai Hind! 🇮🇳',
    imgStyle: 'w-[100%] max-w-none translate-x-[1%] translate-y-[11%]',
    spotlight: false,
    dockBottomRight: true,
    nextLabel: 'Agla',
  },
  {
    id: 'contact-resume',
    sprite: thumbsupImg,
    alt: 'Modi ji pointing to download resume',
    message: 'Ise click karke dekh — 1-click mein Resume! 📄',
    doneMessage: 'All the best bhai! Milte hain! 🚀',
    imgStyle: 'w-[116%] max-w-none translate-x-[4%] translate-y-[26%]',
    spotlight: true,
    dockBottomRight: false,
    nextLabel: 'Top',
  },
]

const DESKTOP_SIZE = 92
const MOBILE_SIZE = 76
const VIEWPORT_PAD = 16
const NAV_CLEARANCE = 88

export default function Mascot() {
  const [activeStopId, setActiveStopId] = useState(TOUR_STOPS[0].id)
  const [celebratingId, setCelebratingId] = useState(null)
  const [bubbleSide, setBubbleSide] = useState('left') // 'left' or 'right' alignment for speech bubble
  const [showBubble, setShowBubble] = useState(true)
  const [minimized, setMinimized] = useState(false)
  const [ready, setReady] = useState(false)
  const [bounceKey, setBounceKey] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  const activeStopRef = useRef(TOUR_STOPS[0].id)
  const clickedIdsRef = useRef(new Set())
  const celebTimerRef = useRef(null)
  const spotlightRef = useRef(null)
  const bubbleSideRef = useRef('left')
  const mascotBtnRef = useRef(null)

  // Raw motion values updated via springs for silky gliding from feature to feature
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const posX = useSpring(rawX, { stiffness: 135, damping: 20, mass: 0.9 })
  const posY = useSpring(rawY, { stiffness: 135, damping: 20, mass: 0.9 })

  // Subtle cursor-follow tilt
  const tiltX = useSpring(0, { stiffness: 220, damping: 22 })
  const tiltY = useSpring(0, { stiffness: 220, damping: 22 })

  // Preload all sprites upfront so pose transitions never flicker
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

  // Detect mobile viewport
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  // Compute target position & spotlight directly in rAF (0 wasted React renders!)
  const updateLayout = useCallback(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const mobile = vw < 768
    const size = mobile ? MOBILE_SIZE : DESKTOP_SIZE
    const dockX = vw - size - (mobile ? 16 : 24)
    const dockY = vh - size - (mobile ? 16 : 24)

    // Pick which stop is most relevant in the current viewport
    let chosenStop = null
    if (window.scrollY < 260) {
      chosenStop = TOUR_STOPS[0]
    } else {
      let bestDist = Infinity
      const viewportCenter = vh * 0.48
      for (const stop of TOUR_STOPS) {
        const el = document.querySelector(`[data-mascot-target="${stop.id}"]`)
        if (!el) continue
        const r = el.getBoundingClientRect()
        const visible = r.bottom > 80 && r.top < vh - 40
        if (!visible) continue
        const center = r.top + r.height / 2
        const dist = Math.abs(center - viewportCenter)
        if (dist < bestDist) {
          bestDist = dist
          chosenStop = stop
        }
      }
      if (!chosenStop) {
        // Fallback: stay with bottom-right dock near last visited
        chosenStop =
          window.scrollY + vh >= document.documentElement.scrollHeight - 100
            ? TOUR_STOPS[TOUR_STOPS.length - 1]
            : TOUR_STOPS.find((s) => s.id === activeStopRef.current) || TOUR_STOPS[0]
      }
    }

    if (chosenStop.id !== activeStopRef.current) {
      activeStopRef.current = chosenStop.id
      setActiveStopId(chosenStop.id)
      setShowBubble(true)
    }

    // Determine mascot floating coordinates
    let targetX = dockX
    let targetY = dockY
    let nextBubbleSide = 'left'

    const targetEl = document.querySelector(`[data-mascot-target="${chosenStop.id}"]`)
    const spotEl = spotlightRef.current

    if (targetEl && !chosenStop.dockBottomRight && !mobile) {
      const r = targetEl.getBoundingClientRect()
      const inView = r.bottom > NAV_CLEARANCE && r.top < vh - 20

      if (inView) {
        const gap = 22
        const rightCandidate = r.right + gap
        const leftCandidate = r.left - size - gap

        if (rightCandidate + size <= vw - VIEWPORT_PAD) {
          targetX = rightCandidate
          nextBubbleSide = rightCandidate > vw * 0.65 ? 'left' : 'right'
        } else if (leftCandidate >= VIEWPORT_PAD) {
          targetX = leftCandidate
          nextBubbleSide = leftCandidate < vw * 0.28 ? 'right' : 'left'
        } else {
          targetX = dockX
          nextBubbleSide = 'left'
        }

        // Vertically align with target element, clamped below navbar and above bottom
        targetY = r.top + r.height / 2 - size / 2
        targetY = Math.max(NAV_CLEARANCE + 58, Math.min(vh - size - VIEWPORT_PAD, targetY))
      }
    }

    // Clamp strictly inside viewport
    targetX = Math.max(VIEWPORT_PAD, Math.min(vw - size - VIEWPORT_PAD, targetX))
    targetY = Math.max(NAV_CLEARANCE, Math.min(vh - size - VIEWPORT_PAD, targetY))

    rawX.set(targetX)
    rawY.set(targetY)

    if (nextBubbleSide !== bubbleSideRef.current) {
      bubbleSideRef.current = nextBubbleSide
      setBubbleSide(nextBubbleSide)
    }

    // Update pulsing gold spotlight ring directly on DOM (60fps!)
    if (spotEl) {
      const alreadyClicked = clickedIdsRef.current.has(chosenStop.id)
      const shouldShowSpot =
        ready && !minimized && chosenStop.spotlight && !alreadyClicked && targetEl
      if (shouldShowSpot) {
        const r = targetEl.getBoundingClientRect()
        const visible = r.bottom > 50 && r.top < vh - 20 && r.width > 0 && r.height > 0
        if (visible) {
          const pad = 6
          spotEl.style.opacity = '1'
          spotEl.style.transform = `translate3d(${r.left - pad}px, ${r.top - pad}px, 0)`
          spotEl.style.width = `${r.width + pad * 2}px`
          spotEl.style.height = `${r.height + pad * 2}px`
          return
        }
      }
      spotEl.style.opacity = '0'
    }
  }, [minimized, rawX, rawY, ready])

  // Snap to initial dock right before first reveal so it doesn't fly from (0,0)
  useEffect(() => {
    const size = window.innerWidth < 768 ? MOBILE_SIZE : DESKTOP_SIZE
    const dx = window.innerWidth - size - 24
    const dy = window.innerHeight - size - 24
    rawX.jump(dx)
    rawY.jump(dy)
    posX.jump(dx)
    posY.jump(dy)
  }, [posX, posY, rawX, rawY])

  // Hook scroll & resize to rAF-throttled layout updater
  useEffect(() => {
    if (!ready) return
    let rafId = null
    const schedule = () => {
      if (rafId != null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        updateLayout()
      })
    }

    updateLayout()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      if (rafId != null) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ready, updateLayout])

  // Listen for real clicks on any tour stop target -> celebrate!
  useEffect(() => {
    const handleDocClick = (e) => {
      const target = e.target.closest?.('[data-mascot-target]')
      if (!target) return
      const id = target.getAttribute('data-mascot-target')
      const stop = TOUR_STOPS.find((s) => s.id === id)
      if (!stop) return

      clickedIdsRef.current.add(id)
      setCelebratingId(id)
      setBounceKey((k) => k + 1)
      setShowBubble(true)
      if (spotlightRef.current) spotlightRef.current.style.opacity = '0'

      if (celebTimerRef.current) clearTimeout(celebTimerRef.current)
      celebTimerRef.current = setTimeout(() => {
        setCelebratingId(null)
      }, 2400)
    }

    document.addEventListener('click', handleDocClick, { capture: true })
    return () => {
      document.removeEventListener('click', handleDocClick, { capture: true })
      if (celebTimerRef.current) clearTimeout(celebTimerRef.current)
    }
  }, [])

  // Gentle cursor-follow tilt (desktop fine pointer only)
  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const handleMove = (e) => {
      const el = mascotBtnRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / Math.max(window.innerWidth, 1)
      const dy = (e.clientY - cy) / Math.max(window.innerHeight, 1)
      tiltY.set(Math.max(-10, Math.min(10, dx * 20)))
      tiltX.set(Math.max(-8, Math.min(8, -dy * 16)))
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [tiltX, tiltY])

  const currentIdx = TOUR_STOPS.findIndex((s) => s.id === activeStopId)
  const stop = TOUR_STOPS[currentIdx >= 0 ? currentIdx : 0]
  const isCelebrating = celebratingId === stop.id
  const activeSprite = isCelebrating ? cheerImg : stop.sprite
  const activeImgStyle = isCelebrating
    ? 'w-[100%] max-w-none translate-x-[1%] translate-y-[11%]'
    : stop.imgStyle
  const activeMessage = isCelebrating ? stop.doneMessage : stop.message

  const handleNextStop = (e) => {
    e?.stopPropagation()
    const nextIdx = (currentIdx + 1) % TOUR_STOPS.length
    const nextStop = TOUR_STOPS[nextIdx]
    setBounceKey((k) => k + 1)
    setShowBubble(true)
    setCelebratingId(null)

    if (nextIdx === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const el = document.querySelector(`[data-mascot-target="${nextStop.id}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleMascotClick = () => {
    setBounceKey((k) => k + 1)
    if (!showBubble) {
      setShowBubble(true)
    } else {
      handleNextStop()
    }
  }

  if (!ready) return null

  return (
    <>
      {/* Pulsing Champagne Gold Spotlight Ring pointing straight at active clickable feature */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-30 pointer-events-none rounded-2xl border-2 border-amber-400/80 shadow-[0_0_24px_rgba(223,172,67,0.45),inset_0_0_16px_rgba(223,172,67,0.12)] transition-[opacity,transform,width,height] duration-300 ease-out"
        style={{ opacity: 0, width: 0, height: 0 }}
      >
        <span className="absolute -top-2 -right-2 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-300 border-2 border-[#09090b]" />
        </span>
      </div>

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
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 w-12 h-12 rounded-full bg-[radial-gradient(circle_at_50%_75%,rgba(223,172,67,0.22),rgba(13,13,18,0.96)_72%)] border border-amber-400/45 shadow-[0_8px_24px_rgba(0,0,0,0.65),0_0_18px_rgba(223,172,67,0.22)] overflow-hidden flex items-center justify-center cursor-pointer"
          aria-label="Open mascot guide"
          title="Open mascot guide"
        >
          <img
            src={waveImg}
            alt="Open mascot guide"
            className="w-[108%] max-w-none translate-y-[12%] brightness-[0.9] contrast-[1.03] saturate-[0.88] sepia-[0.08]"
          />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 border border-[#09090b] flex items-center justify-center">
            <MessageCircle size={8} className="text-[#09090b]" />
          </span>
        </motion.button>
      ) : (
        <motion.div
          style={{ x: posX, y: posY }}
          className="fixed top-0 left-0 z-40 pointer-events-none select-none group/mascot"
          aria-live="polite"
        >
          <div className="relative">
            {/* Speech Bubble anchored cleanly above medallion */}
            <AnimatePresence initial={false}>
              {showBubble && (
                <motion.div
                  key={`${stop.id}-${isCelebrating ? 'done' : 'hint'}`}
                  initial={{ opacity: 0, y: 5, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.06 } }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className={`pointer-events-auto absolute bottom-full mb-2.5 w-max max-w-[215px] md:max-w-[235px] px-3.5 py-2.5 rounded-2xl bg-[#0f0f15]/95 border border-amber-400/35 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.65),0_0_22px_rgba(223,172,67,0.16)] ${
                    bubbleSide === 'right' && !isMobile
                      ? 'left-0 rounded-bl-sm'
                      : 'right-0 rounded-br-sm'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowBubble(false)}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#181820] border border-white/15 hover:border-amber-400/60 text-stone-400 hover:text-amber-200 flex items-center justify-center opacity-0 group-hover/mascot:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Hide message"
                    title="Hide message"
                  >
                    <X size={9} />
                  </button>

                  <p className="text-[11px] md:text-[11.5px] font-medium leading-snug text-stone-100">
                    {activeMessage}
                  </p>

                  <div className="mt-1.5 flex items-center justify-between gap-3">
                    <span className="text-[10px] font-semibold tracking-wider text-stone-500">
                      {currentIdx + 1}/{TOUR_STOPS.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextStop}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
                    >
                      <span>{stop.nextLabel}</span>
                      <ArrowRight size={11} />
                    </button>
                  </div>

                  {/* Pointer triangle */}
                  <span
                    className={`absolute -bottom-[5px] w-2.5 h-2.5 rotate-45 bg-[#0f0f15] border-r border-b border-amber-400/35 ${
                      bubbleSide === 'right' && !isMobile ? 'left-7' : 'right-7'
                    }`}
                  />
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
              transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
            >
              <motion.button
                ref={mascotBtnRef}
                type="button"
                onClick={handleMascotClick}
                style={{
                  width: isMobile ? MOBILE_SIZE : DESKTOP_SIZE,
                  height: isMobile ? MOBILE_SIZE : DESKTOP_SIZE,
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformPerspective: 600,
                }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                className="pointer-events-auto relative rounded-full bg-[radial-gradient(circle_at_50%_75%,rgba(223,172,67,0.24),rgba(13,13,18,0.96)_72%)] border border-amber-400/45 ring-1 ring-amber-300/15 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.7),0_0_26px_rgba(223,172,67,0.2)] overflow-hidden flex items-center justify-center focus:outline-none cursor-pointer p-0 transition-shadow hover:shadow-[0_14px_40px_rgba(0,0,0,0.75),0_0_34px_rgba(223,172,67,0.35)]"
                aria-label="Interactive tour guide mascot — click for next feature"
                title="Click for next feature!"
              >
                <motion.div
                  key={bounceKey}
                  initial={bounceKey > 0 ? { scale: 0.88 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 17 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <motion.img
                    key={activeSprite}
                    src={activeSprite}
                    alt={stop.alt}
                    initial={{ opacity: 0.35, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className={`${activeImgStyle} h-auto object-contain brightness-[0.9] contrast-[1.03] saturate-[0.88] sepia-[0.08]`}
                    draggable={false}
                  />
                </motion.div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/35 to-transparent" />
                <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/[0.08]" />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </>
  )
}
