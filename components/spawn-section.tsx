"use client"

import { useGame } from "@/lib/game-context"
import { defaultSpawnContent } from "@/lib/portfolio-defaults"
import { useEffect, useState } from "react"
import Image from "next/image"

interface SpawnSectionProps {
  isActive: boolean
  data?: Record<string, unknown>
}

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
  const { state, visitArea, incrementClick, discoverLore } = useGame()
  const [showLoreModal, setShowLoreModal] = useState(false)
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number; duration: number }>>([])

  useEffect(() => {
    setParticles(
      Array.from({ length: 20 }, (_unused, index) => ({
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

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-20 px-6">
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

      <div className="text-center z-10 max-w-4xl mx-auto">
        <div className="mb-12">
          <p className="text-accent text-xs sm:text-sm tracking-[0.5em] mb-6 animate-pulse font-medium">YOU ARE VIEWING</p>
          <h1 className="text-5xl sm:text-7xl md:text-9xl text-foreground mb-6 tracking-wider font-heading">{name}</h1>
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <div className="h-px w-12 sm:w-20 bg-accent/50" />
            <p className="text-foreground/80 text-base sm:text-xl tracking-[0.2em] sm:tracking-[0.3em]">{role}</p>
            <div className="h-px w-12 sm:w-20 bg-accent/50" />
          </div>
        </div>

        <button
          onClick={handleLoreClick}
          className="relative mx-auto w-48 h-48 mb-8 cursor-pointer block group text-left outline-none"
        >
          <div className="absolute inset-0 border-2 border-accent/30 rotate-45 transform scale-75 transition-transform duration-300 group-hover:scale-80" />
          <div className="absolute inset-4 border border-accent/50 z-20 group-hover:border-accent transition-colors duration-300" />

          <div className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden">
            <div className="w-32 h-32 relative">
              <Image
                src={portraitUrl}
                alt={`${name} - ${role}`}
                fill
                draggable={false}
                className="object-cover grayscale hover:grayscale-0 group-hover:scale-105 transition-all duration-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-accent" />
          <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-accent" />
          <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-accent" />
          <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-accent" />
        </button>

        <p className="text-foreground/80 text-lg max-w-xl mx-auto leading-relaxed mb-8">
          {tagline}
        </p>
        <p className="text-foreground/60 text-base max-w-md mx-auto leading-relaxed">
          {subTagline}
        </p>

        <div className="mt-16 animate-bounce">
          <div className="w-8 h-12 border-2 border-accent/50 rounded-full mx-auto flex justify-center pt-3">
            <div className="w-1.5 h-4 bg-accent rounded-full animate-pulse" />
          </div>
          <p className="text-foreground/50 text-sm mt-3 tracking-wide">Press M for Map</p>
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
