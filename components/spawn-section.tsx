"use client"

import { useGame } from "@/lib/game-context"
import { defaultSpawnContent } from "@/lib/portfolio-defaults"
import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react"

interface SpawnSectionProps {
  isActive: boolean
  data?: Record<string, unknown>
}

const GRID_SIZE = 6
const TILE_INDICES = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_unused, index) => index)

// Asymmetric stepped silhouette on a clean 6x6 grid:
// Inner 4x4 (rows 1..4, cols 1..4) is always active and settles to the default 128x128 portrait.
// Outer ring cells are selectively enabled to break the rigid square without scrambling tiles.
const ACTIVE_OUTER_TILES = new Set([
  2, 3,       // top edge
  6, 11,      // row 1 left & right
  17,         // row 2 right
  18,         // row 3 left
  24, 29,     // row 4 left & right
  32, 34,     // bottom edge
])

const ACTIVE_TILES = TILE_INDICES.filter((index) => {
  const row = Math.floor(index / GRID_SIZE)
  const col = index % GRID_SIZE
  const isInner = row >= 1 && row <= 4 && col >= 1 && col <= 4
  return isInner || ACTIVE_OUTER_TILES.has(index)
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
  frontSrc: string
  backSrc: string
  primaryUrl: string
  secondaryUrl: string
  isFlipped: boolean
  onHoverTile: (index: number) => void
}

const CollageTile = memo(function CollageTile({
  index,
  row,
  col,
  isInner,
  frontSrc,
  backSrc,
  primaryUrl,
  secondaryUrl,
  isFlipped,
  onHoverTile,
}: CollageTileProps) {
  return (
    <div
      onMouseEnter={() => onHoverTile(index)}
      style={{
        perspective: "600px",
        opacity: isInner
          ? "calc(max(0, 1 - max(0, (var(--p) - 0.5) * 2)))"
          : "calc(max(0, 1 - var(--p) * 1.4))",
      }}
      className="relative w-full h-full"
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg) translateZ(0)",
        }}
        className="relative w-full h-full transition-transform duration-500 ease-out"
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
  const [tileStates, setTileStates] = useState<Record<number, TileFlipState>>({})
  const isInteractiveRef = useRef(true)
  const lastScrollTimeRef = useRef(0)
  const lastHoverRef = useRef<Record<number, number>>({})
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const coordsRef = useRef<HTMLSpanElement>(null)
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
    const onMouseMove = (event: MouseEvent) => {
      if (!coordsRef.current) return
      const x = String(Math.round(event.clientX)).padStart(4, "0")
      const y = String(Math.round(event.clientY)).padStart(4, "0")
      coordsRef.current.textContent = `PTR ${x} : ${y}`
    }
    window.addEventListener("mousemove", onMouseMove, { passive: true })
    return () => window.removeEventListener("mousemove", onMouseMove)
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

  const flipTileToRandom = useCallback((index: number, fromHover = false) => {
    if (!isInteractiveRef.current || photoCount === 0) return
    if (fromHover) {
      const now = Date.now()
      if (now - (lastHoverRef.current[index] ?? 0) < 350) return
      lastHoverRef.current[index] = now
    }

    setTileStates((prev) => {
      const current = prev[index] ?? {
        frontIdx: 0,
        backIdx: photoCount > 1 ? 1 : 0,
        flipped: false,
      }
      const visibleIdx = current.flipped ? current.backIdx : current.frontIdx
      let nextIdx = visibleIdx
      if (photoCount > 1) {
        const offset = 1 + Math.floor(Math.random() * (photoCount - 1))
        nextIdx = (visibleIdx + offset) % photoCount
      }
      const nextFlipped = !current.flipped
      return {
        ...prev,
        [index]: {
          frontIdx: nextFlipped ? current.frontIdx : nextIdx,
          backIdx: nextFlipped ? nextIdx : current.backIdx,
          flipped: nextFlipped,
        },
      }
    })
  }, [photoCount])

  const handleTileHover = useCallback(
    (index: number) => {
      flipTileToRandom(index, true)
    },
    [flipTileToRandom],
  )

  useEffect(() => {
    if (photoCount <= 1) return
    const intervalId = window.setInterval(() => {
      if (!isInteractiveRef.current) return
      if (Date.now() - lastScrollTimeRef.current < 250) return
      const randomTile = ACTIVE_TILES[Math.floor(Math.random() * ACTIVE_TILES.length)]
      flipTileToRandom(randomTile)
    }, 650)
    return () => window.clearInterval(intervalId)
  }, [photoCount, flipTileToRandom])

  const initialStageStyle = {
    "--p": 0,
    "--tp": 0,
  } as CSSProperties

  return (
    <div ref={sectionRef} style={{ overflowAnchor: "none" }} className="relative overflow-x-clip">
      <div className="min-h-[calc(100svh-7rem)] md:min-h-screen flex items-center justify-center relative overflow-hidden py-6 sm:py-16 px-4 sm:px-6">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `
              linear-gradient(to right, #5F51C2 1px, transparent 1px),
              linear-gradient(to bottom, #6a5ec5ff 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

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
          {/* Desktop RPG HUD Side Rails */}
          <div
            style={{ opacity: "calc(max(0, 1 - var(--p) * 1.4))" }}
            className="hidden md:flex absolute inset-y-24 left-6 lg:left-12 flex-col justify-between items-start text-left pointer-events-none select-none font-mono text-[11px] tracking-widest text-foreground/45"
          >
            <div className="border-l border-t border-accent/40 pl-3 pt-2 space-y-1">
              <p className="text-accent/80">01 // INITIAL SPAWN</p>
              <p>LVL {state.level} • {state.totalPoints} XP</p>
            </div>
            <div className="h-24 w-px bg-gradient-to-b from-transparent via-accent/30 to-transparent ml-1" />
            <div className="border-l border-b border-accent/40 pl-3 pb-2 space-y-1">
              <p>AREAS {state.visitedAreas.length}</p>
              <p className="text-accent/70">STATUS: ONLINE</p>
            </div>
          </div>

          <div
            style={{ opacity: "calc(max(0, 1 - var(--p) * 1.4))" }}
            className="hidden md:flex absolute inset-y-24 right-6 lg:right-12 flex-col justify-between items-end text-right pointer-events-none select-none font-mono text-[11px] tracking-widest text-foreground/45"
          >
            <div className="border-r border-t border-accent/40 pr-3 pt-2 space-y-1">
              <span ref={coordsRef} className="block text-accent/80">PTR 0000 : 0000</span>
              <p>TILES: {photoCount} SOURCES</p>
            </div>
            <div className="h-24 w-px bg-gradient-to-b from-transparent via-accent/30 to-transparent mr-1" />
            <div className="border-r border-b border-accent/40 pr-3 pb-2 space-y-1">
              <p>HOVER TILES TO FLIP</p>
              <p className="text-accent/70">SCROLL TO REVEAL ↓</p>
            </div>
          </div>
          {/* Mobile RPG HUD Strip */}
          <div
            style={{ opacity: "calc(max(0, 1 - var(--p) * 1.4))" }}
            className="flex md:hidden items-center justify-between gap-2 max-w-xs mx-auto mb-5 px-3 py-1.5 border border-accent/30 bg-secondary/40 font-mono text-[10px] tracking-widest text-foreground/60"
          >
            <span className="text-accent/80">01 // SPAWN</span>
            <span>LVL {state.level}</span>
            <span>AREAS {state.visitedAreas.length}</span>
          </div>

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
                  const isActiveOuter = !isInner && ACTIVE_OUTER_TILES.has(index)

                  if (!isInner && !isActiveOuter) {
                    return <div key={index} className="w-full h-full pointer-events-none" />
                  }

                  const tile = tileStates[index] ?? {
                    frontIdx: 0,
                    backIdx: photoCount > 1 ? 1 : 0,
                    flipped: false,
                  }
                  const frontSrc = collagePhotos[tile.frontIdx % photoCount] ?? portraitUrl
                  const backSrc = collagePhotos[tile.backIdx % photoCount] ?? portraitUrl2
                  const isFlipped = tile.flipped

                  return (
                    <CollageTile
                      key={index}
                      index={index}
                      row={row}
                      col={col}
                      isInner={isInner}
                      frontSrc={frontSrc}
                      backSrc={backSrc}
                      primaryUrl={portraitUrl}
                      secondaryUrl={portraitUrl2}
                      isFlipped={isFlipped}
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
