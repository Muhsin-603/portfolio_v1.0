"use client"

import { useGame } from "@/lib/game-context"
import { defaultSpawnContent } from "@/lib/portfolio-defaults"
import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react"

const WarpedGridCanvas = memo(function WarpedGridCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const isFinePointer = window.matchMedia("(pointer: fine)").matches
    const SPACING = 56
    const RADIUS = 220
    const RADIUS_SQ = RADIUS * RADIUS
    const MAX_PULL = 40

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let targetStrength = 0
    let currentStrength = 0

    const resize = () => {
      const rect = wrapper.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.min(4096, Math.max(1, Math.round(width * dpr)))
      canvas.height = Math.min(4096, Math.max(1, Math.round(height * dpr)))
      draw()
    }

    const warpPoint = (gx: number, gy: number): [number, number] => {
      if (currentStrength <= 0.002) return [gx, gy]
      const dx = currentX - gx
      const dy = currentY - gy
      const distSq = dx * dx + dy * dy
      if (distSq >= RADIUS_SQ || distSq === 0) return [gx, gy]
      const dist = Math.sqrt(distSq)
      const falloff = 1 - dist / RADIUS
      const pull = falloff * falloff * MAX_PULL * currentStrength
      return [gx - (dx / dist) * pull, gy - (dy / dist) * pull]
    }

    const draw = () => {
      if (!width || !height) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = "rgba(225, 215, 255, 0.11)"
      ctx.lineWidth = 1

      const cols = Math.ceil(width / SPACING) + 1
      const rows = Math.ceil(height / SPACING) + 1

      for (let r = 0; r <= rows; r += 1) {
        const gy = r * SPACING
        ctx.beginPath()
        for (let c = 0; c <= cols; c += 1) {
          const [wx, wy] = warpPoint(c * SPACING, gy)
          if (c === 0) ctx.moveTo(wx, wy)
          else ctx.lineTo(wx, wy)
        }
        ctx.stroke()
      }

      for (let c = 0; c <= cols; c += 1) {
        const gx = c * SPACING
        ctx.beginPath()
        for (let r = 0; r <= rows; r += 1) {
          const [wx, wy] = warpPoint(gx, r * SPACING)
          if (r === 0) ctx.moveTo(wx, wy)
          else ctx.lineTo(wx, wy)
        }
        ctx.stroke()
      }
    }

    const tick = () => {
      rafId = 0
      currentX += (targetX - currentX) * 0.18
      currentY += (targetY - currentY) * 0.18
      currentStrength += (targetStrength - currentStrength) * 0.14

      draw()

      const settledStrength = Math.abs(targetStrength - currentStrength) < 0.004
      const settledPos = Math.abs(targetX - currentX) < 0.5 && Math.abs(targetY - currentY) < 0.5
      if (!settledStrength || (targetStrength > 0 && !settledPos)) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        currentStrength = targetStrength
        if (targetStrength === 0) draw()
      }
    }

    const scheduleTick = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick)
    }

    const onMouseMove = (event: MouseEvent) => {
      const rect = wrapper.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x < -RADIUS || y < -RADIUS || x > rect.width + RADIUS || y > rect.height + RADIUS) {
        if (targetStrength !== 0) {
          targetStrength = 0
          scheduleTick()
        }
        return
      }
      targetX = x
      targetY = y
      if (targetStrength === 0) {
        currentX = x
        currentY = y
      }
      targetStrength = 1
      scheduleTick()
    }

    const onMouseLeave = () => {
      targetStrength = 0
      scheduleTick()
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(wrapper)

    if (isFinePointer) {
      window.addEventListener("mousemove", onMouseMove, { passive: true })
      document.addEventListener("mouseleave", onMouseLeave)
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      if (isFinePointer) {
        window.removeEventListener("mousemove", onMouseMove)
        document.removeEventListener("mouseleave", onMouseLeave)
      }
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 22%, black 78%, transparent), linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
        maskComposite: "intersect",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 22%, black 78%, transparent), linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
        WebkitMaskComposite: "source-in",
      }}
      className="absolute inset-y-12 sm:inset-y-16 inset-x-10 sm:inset-x-24 md:inset-x-36 lg:inset-x-48 pointer-events-none"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  )
})

interface SpawnSectionProps {
  isActive: boolean
  data?: Record<string, unknown>
}

const GRID_SIZE = 6
const TILE_INDICES = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_unused, index) => index)

// Multiple asymmetric outer-ring silhouettes that morph on each portrait cycle
const OUTER_SHAPES: ReadonlyArray<ReadonlySet<number>> = [
  new Set([2, 3, 6, 11, 17, 18, 24, 29, 32, 34]),
  new Set([1, 4, 11, 12, 23, 24, 29, 31, 33]),
  new Set([2, 5, 6, 12, 17, 29, 30, 32, 33]),
  new Set([1, 3, 11, 18, 23, 24, 31, 34, 35]),
]

const INNER_TILES = TILE_INDICES.filter((index) => {
  const row = Math.floor(index / GRID_SIZE)
  const col = index % GRID_SIZE
  return row >= 1 && row <= 4 && col >= 1 && col <= 4
})

interface TileFlipState {
  frontIdx: number
  backIdx: number
  flipped: boolean
}

function getSliceStyle(
  row: number,
  col: number,
  src: string,
  primaryUrl: string,
  secondaryUrl: string,
): CSSProperties {
  // Using <img className="object-cover"> preserves natural aspect ratio (crop, never stretch)
  const needsScale = src === primaryUrl && primaryUrl !== secondaryUrl
  if (needsScale) {
    return {
      width: `${GRID_SIZE * 125}%`,
      height: `${GRID_SIZE * 125}%`,
      maxWidth: "none",
      left: `calc(${-col * 100}% - 75%)`,
      top: `calc(${-row * 100}% - 52.5%)`,
    }
  }
  const isAlternate = src !== primaryUrl
  if (isAlternate) {
    return {
      width: `${GRID_SIZE * 106}%`,
      height: `${GRID_SIZE * 106}%`,
      maxWidth: "none",
      left: `calc(${-col * 100}% - 10px)`,
      top: `calc(${-row * 100}% - 8px)`,
    }
  }
  return {
    width: `${GRID_SIZE * 100}%`,
    height: `${GRID_SIZE * 100}%`,
    maxWidth: "none",
    left: `${-col * 100}%`,
    top: `${-row * 100}%`,
  }
}

interface CollageTileProps {
  index: number
  row: number
  col: number
  isInner: boolean
  isActive: boolean
  frontSrc: string
  backSrc: string
  primaryUrl: string
  secondaryUrl: string
  isFlipped: boolean
  delayMs: number
  onHoverTile: (index: number) => void
}

const CollageTile = memo(function CollageTile({
  index,
  row,
  col,
  isInner,
  isActive,
  frontSrc,
  backSrc,
  primaryUrl,
  secondaryUrl,
  isFlipped,
  delayMs,
  onHoverTile,
}: CollageTileProps) {
  return (
    <div
      onMouseEnter={() => isActive && onHoverTile(index)}
      style={{
        perspective: "600px",
        opacity: isInner
          ? "calc(max(0, 1 - max(0, (var(--p) - 0.5) * 2)))"
          : "calc(max(0, 1 - var(--p) * 1.4))",
      }}
      className={`relative w-full h-full ${isActive ? "" : "pointer-events-none"}`}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `${isFlipped ? "rotateY(180deg)" : "rotateY(0deg)"} scale(${isActive ? 1 : 0.55})`,
          opacity: isActive ? 1 : 0,
          transitionDelay: `${delayMs}ms`,
        }}
        className="relative w-full h-full transition-[transform,opacity] duration-500 ease-out"
      >
        <div
          style={{ backfaceVisibility: "hidden" }}
          className="absolute inset-0 overflow-hidden border-[0.5px] border-background"
        >
          <img
            src={frontSrc}
            alt=""
            decoding="async"
            draggable={false}
            style={getSliceStyle(row, col, frontSrc, primaryUrl, secondaryUrl)}
            className="absolute object-cover grayscale pointer-events-none"
          />
        </div>
        <div
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="absolute inset-0 overflow-hidden border-[0.5px] border-background"
        >
          <img
            src={backSrc}
            alt=""
            decoding="async"
            draggable={false}
            style={getSliceStyle(row, col, backSrc, primaryUrl, secondaryUrl)}
            className="absolute object-cover pointer-events-none"
          />
        </div>
      </div>
    </div>
  )
})

export function SpawnSection({ isActive, data }: SpawnSectionProps) {
  const name = typeof data?.name === "string" && data.name ? data.name : defaultSpawnContent.name
  const role = typeof data?.role === "string" && data.role ? data.role : defaultSpawnContent.role
  const tagline =
    typeof data?.tagline === "string" && data.tagline ? data.tagline : defaultSpawnContent.tagline
  const subTagline =
    typeof data?.subTagline === "string" && data.subTagline ? data.subTagline : defaultSpawnContent.subTagline
  const portraitUrl =
    typeof data?.portraitUrl === "string" && data.portraitUrl
      ? data.portraitUrl
      : defaultSpawnContent.portraitUrl
  const portraitUrl2 =
    typeof data?.portraitUrl2 === "string" && data.portraitUrl2
      ? data.portraitUrl2
      : defaultSpawnContent.portraitUrl2
  const extraCollageUrls = Array.isArray(data?.collageUrls)
    ? data.collageUrls.filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
    : []
  const collagePhotos = [portraitUrl, portraitUrl2, ...extraCollageUrls].filter(
    (url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx,
  )
  const { state, visitArea, incrementClick, discoverLore } = useGame()
  const [showLoreModal, setShowLoreModal] = useState(false)
  const [cycle, setCycle] = useState<TileFlipState>({
    frontIdx: 0,
    backIdx: 1,
    flipped: false,
  })
  const [shapeIdx, setShapeIdx] = useState(0)
  const shapeIdxRef = useRef(0)
  const [peekTiles, setPeekTiles] = useState<Record<number, boolean>>({})
  const peekTimersRef = useRef<Record<number, number>>({})
  const isInteractiveRef = useRef(true)
  const lastScrollTimeRef = useRef(0)
  const lastHoverRef = useRef<Record<number, number>>({})
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const currentProgressRef = useRef(0)
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number; duration: number }>>([])

  useEffect(() => {
    let rafId = 0

    const applyCssVars = (p: number) => {
      const stage = stageRef.current
      if (!stage) return
      const tp = Math.min(1, Math.max(0, (p - 0.15) / 0.85))
      stage.style.setProperty("--p", p.toFixed(4))
      stage.style.setProperty("--tp", tp.toFixed(4))
      isInteractiveRef.current = p <= 0.35
    }

    const updateFromScroll = () => {
      rafId = 0
      const triggered = window.scrollY > 16 ? 1 : 0
      if (currentProgressRef.current !== triggered) {
        currentProgressRef.current = triggered
        applyCssVars(triggered)
      }
    }

    const scheduleUpdate = () => {
      lastScrollTimeRef.current = Date.now()
      if (rafId) return
      rafId = window.requestAnimationFrame(updateFromScroll)
    }

    updateFromScroll()

    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
    }
  }, [])

  useEffect(() => {
    const count = window.innerWidth < 768 ? 8 : 14
    setParticles(
      Array.from({ length: count }, (_unused, index) => ({
        id: index,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 2,
      })),
    )
  }, [])

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("spawn")
    }
  }, [state.gameStarted, isActive, visitArea])

  const handleLoreClick = () => {
    incrementClick()
    const spawnLore = state.loreFragments.find((fragment) => fragment.location === "spawn" && !fragment.discovered)
    if (spawnLore) {
      discoverLore(spawnLore.id)
      setShowLoreModal(true)
    }
  }

  const photoCount = collagePhotos.length

  const triggerTilePeek = useCallback((index: number, fromHover = false) => {
    if (!isInteractiveRef.current || photoCount <= 1) return
    if (fromHover) {
      const now = Date.now()
      if (now - (lastHoverRef.current[index] ?? 0) < 350) return
      lastHoverRef.current[index] = now
    }

    setPeekTiles((prev) => ({ ...prev, [index]: true }))
    if (peekTimersRef.current[index]) {
      window.clearTimeout(peekTimersRef.current[index])
    }
    peekTimersRef.current[index] = window.setTimeout(() => {
      setPeekTiles((prev) => ({ ...prev, [index]: false }))
    }, 900)
  }, [photoCount])

  const handleTileHover = useCallback(
    (index: number) => {
      triggerTilePeek(index, true)
    },
    [triggerTilePeek],
  )

  useEffect(() => {
    if (photoCount <= 1) return

    // Whole-portrait staggered flip cycle every 4s
    const cycleId = window.setInterval(() => {
      if (!isInteractiveRef.current) return
      if (Date.now() - lastScrollTimeRef.current < 250) return

      setPeekTiles({})
      setShapeIdx((prev) => {
        const next = (prev + 1) % OUTER_SHAPES.length
        shapeIdxRef.current = next
        return next
      })
      setCycle((prev) => {
        const visibleIdx = prev.flipped ? prev.backIdx : prev.frontIdx
        const nextIdx = (visibleIdx + 1) % photoCount
        const nextFlipped = !prev.flipped
        return {
          frontIdx: nextFlipped ? prev.frontIdx : nextIdx,
          backIdx: nextFlipped ? nextIdx : prev.backIdx,
          flipped: nextFlipped,
        }
      })
    }, 4000)

    // Subtle single-tile turn while one portrait is visible
    const peekId = window.setInterval(() => {
      if (!isInteractiveRef.current) return
      if (Date.now() - lastScrollTimeRef.current < 250) return
      const activePool = [...INNER_TILES, ...OUTER_SHAPES[shapeIdxRef.current]]
      const randomTile = activePool[Math.floor(Math.random() * activePool.length)]
      triggerTilePeek(randomTile)
    }, 2000)

    return () => {
      window.clearInterval(cycleId)
      window.clearInterval(peekId)
      Object.values(peekTimersRef.current).forEach((timerId) => window.clearTimeout(timerId))
    }
  }, [photoCount, triggerTilePeek])

  const initialStageStyle = {
    "--p": 0,
    "--tp": 0,
  } as CSSProperties

  return (
    <div ref={sectionRef} style={{ overflowAnchor: "none" }} className="relative overflow-x-clip">
      <div className="min-h-[calc(100svh-7rem)] md:min-h-screen flex items-center justify-center relative overflow-hidden py-6 sm:py-16 px-4 sm:px-6">
        <WarpedGridCanvas />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-2 h-2 bg-accent/30 rounded-full animate-pulse"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ))}
        </div>

        <div
          ref={stageRef}
          style={initialStageStyle}
          className="text-center z-10 max-w-4xl mx-auto [--collage-scale:1.25] sm:[--collage-scale:1.45] w-full"
        >
          <div className="mb-6 sm:mb-12">
            <p className="text-accent text-xs sm:text-sm tracking-[0.5em] mb-3 sm:mb-5 animate-pulse font-medium">YOU ARE VIEWING</p>
            <h1 className="text-5xl sm:text-7xl md:text-9xl text-foreground mb-3 sm:mb-5 tracking-wider font-heading">{name}</h1>
            <div
              style={{
                opacity: "var(--tp)",
                transform: "translate3d(0, calc((1 - var(--tp)) * 16px), 0)",
              }}
              className="flex items-center justify-center gap-4 sm:gap-6 will-change-[transform,opacity] transition-[transform,opacity] duration-500 ease-out"
            >
              <div className="h-px w-12 sm:w-20 bg-accent/50" />
              <p className="text-foreground/80 text-base sm:text-xl tracking-[0.2em] sm:tracking-[0.3em]">{role}</p>
              <div className="h-px w-12 sm:w-20 bg-accent/50" />
            </div>
          </div>

          <button
            onClick={handleLoreClick}
            aria-label={`${name} - ${role}`}
            className="relative mx-auto w-48 h-48 mt-4 sm:mt-6 mb-8 sm:mb-10 cursor-pointer block group text-left outline-none"
          >
            <div
              style={{ opacity: "var(--p)" }}
              className="absolute inset-0 border-2 border-accent/30 rotate-45 transform scale-75 transition-transform duration-300 group-hover:scale-80 pointer-events-none"
            />
            <div
              style={{ opacity: "var(--p)" }}
              className="absolute inset-4 border border-accent/50 z-20 group-hover:border-accent transition-colors duration-300 pointer-events-none"
            />

            <div className="absolute inset-0 flex items-center justify-center z-10 overflow-visible">
              <div
                style={{
                  transform: "scale(calc(1 + (var(--collage-scale) - 1) * (1 - var(--p))))",
                }}
                className="w-48 h-48 grid grid-cols-6 grid-rows-6 gap-0 will-change-transform origin-center relative transition-transform duration-500 ease-out"
              >
                {TILE_INDICES.map((index) => {
                  const row = Math.floor(index / GRID_SIZE)
                  const col = index % GRID_SIZE
                  const isInner = row >= 1 && row <= 4 && col >= 1 && col <= 4
                  const isActive = isInner || OUTER_SHAPES[shapeIdx].has(index)
                  const isCorner = (row === 0 || row === 5) && (col === 0 || col === 5)

                  if (isCorner && !OUTER_SHAPES.some((shape) => shape.has(index))) {
                    return <div key={index} className="w-full h-full pointer-events-none" />
                  }

                  const frontSrc = collagePhotos[cycle.frontIdx % photoCount] ?? portraitUrl
                  const backSrc = collagePhotos[(photoCount > 1 ? cycle.backIdx : cycle.frontIdx) % photoCount] ?? portraitUrl2
                  const isPeeking = Boolean(peekTiles[index])
                  const isFlipped = isPeeking ? !cycle.flipped : cycle.flipped

                  return (
                    <CollageTile
                      key={index}
                      index={index}
                      row={row}
                      col={col}
                      isInner={isInner}
                      isActive={isActive}
                      frontSrc={frontSrc}
                      backSrc={backSrc}
                      primaryUrl={portraitUrl}
                      secondaryUrl={portraitUrl2}
                      isFlipped={isFlipped}
                      delayMs={isPeeking ? 0 : (row + col) * 45}
                      onHoverTile={handleTileHover}
                    />
                  )
                })}

                <div
                  style={{ opacity: "calc(max(0, (var(--p) - 0.45) / 0.55))" }}
                  className="absolute inset-8 overflow-hidden pointer-events-none"
                >
                  <img
                    src={portraitUrl}
                    alt=""
                    draggable={false}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            <div
              style={{ opacity: "var(--p)" }}
              className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-accent pointer-events-none"
            />
            <div
              style={{ opacity: "var(--p)" }}
              className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-accent pointer-events-none"
            />
            <div
              style={{ opacity: "var(--p)" }}
              className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-accent pointer-events-none"
            />
            <div
              style={{ opacity: "var(--p)" }}
              className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-accent pointer-events-none"
            />
          </button>

          <div
            style={{
              opacity: "var(--tp)",
              transform: "translate3d(0, calc((1 - var(--tp)) * 32px), 0)",
            }}
            className="will-change-[transform,opacity] transition-[transform,opacity] duration-500 ease-out"
          >
            <p className="text-foreground/80 text-base sm:text-lg max-w-xl mx-auto leading-relaxed mb-6 sm:mb-8">
              {tagline}
            </p>
            <p className="text-foreground/60 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
              {subTagline}
            </p>
          </div>

          <div className="mt-4 sm:mt-12 animate-bounce">
            <div className="w-7 h-10 sm:w-8 sm:h-12 border-2 border-accent/50 rounded-full mx-auto flex justify-center pt-2.5 sm:pt-3">
              <div className="w-1.5 h-3.5 sm:h-4 bg-accent rounded-full animate-pulse" />
            </div>
            <p className="text-foreground/50 text-xs sm:text-sm mt-2 sm:mt-3 tracking-wide">
              <span className="md:hidden">Scroll to reveal • Press M for Map</span>
              <span className="hidden md:inline">Press M for Map</span>
            </p>
          </div>
        </div>
      </div>

      {showLoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-secondary/95">
          <div className="max-w-md w-full border-2 border-accent bg-secondary p-8 relative rounded-lg animate-in zoom-in duration-300">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent px-6 py-2 rounded">
              <span className="text-secondary text-xs font-bold tracking-wider">LORE DISCOVERED</span>
            </div>
            <div className="mt-6 mb-8">
              <p className="text-foreground text-center italic leading-relaxed text-lg">
                &ldquo;{state.loreFragments.find((fragment) => fragment.location === "spawn")?.content}&rdquo;
              </p>
            </div>
            <div className="text-center text-accent text-sm mb-6">+10 XP</div>
            <button
              onClick={() => setShowLoreModal(false)}
              className="w-full py-3 bg-accent text-secondary font-bold hover:bg-accent/90 transition-colors rounded-lg"
            >
              CONTINUE
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
