"use client"

import { useEffect, useRef, useState } from "react"
import { useGame } from "@/lib/game-context"

interface GameNavigationProps {
  currentSection: string
  onNavigate: (section: string) => void
  isHudHidden: boolean
  sections?: Array<{ id: string; label: string }>
}

const defaultNavigationItems = [
  { id: "spawn", label: "initial spawn", shortLabel: "HOME" },
  { id: "stats", label: "stats", shortLabel: "ABOUT" },
  { id: "inventory", label: "inventory", shortLabel: "PROJECTS" },
  { id: "journey", label: "map", shortLabel: "JOURNEY" },
  { id: "factions", label: "factions", shortLabel: "GUILDS" },
  { id: "puzzle", label: "secrets", shortLabel: "PUZZLE" },
]

const defaultNavigationMap = new Map(defaultNavigationItems.map((item) => [item.id, item]))

export function GameNavigation({ currentSection, onNavigate, isHudHidden, sections }: GameNavigationProps) {
  const { state, resetGame } = useGame()
  const [pendingSection, setPendingSection] = useState<string | null>(null)
  const lockTimerRef = useRef<number | null>(null)

  const navigationItems =
    sections && sections.length > 0
      ? sections.map((section) => {
          const known = defaultNavigationMap.get(section.id)
          if (known) return known
          return {
            id: section.id,
            label: section.label.toLowerCase(),
            shortLabel: section.label.slice(0, 8).toUpperCase(),
          }
        })
      : defaultNavigationItems

  useEffect(() => {
    if (pendingSection && currentSection === pendingSection) {
      setPendingSection(null)
    }
  }, [currentSection, pendingSection])

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current)
    }
  }, [])

  if (!state.gameStarted) return null

  const displayedSection = pendingSection ?? currentSection

  const handleSelect = (sectionId: string) => {
    setPendingSection(sectionId)
    if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current)
    lockTimerRef.current = window.setTimeout(() => {
      setPendingSection(null)
    }, 700)
    onNavigate(sectionId)
  }

  return (
    <nav className={`fixed bottom-0 md:bottom-auto left-0 right-0 z-40 px-3 sm:px-4 py-2 bg-secondary/90 md:bg-secondary/80 border-t md:border-t-0 md:border-b border-accent/20 backdrop-blur-sm shadow-lg md:shadow-none transition-all duration-300 ${
      isHudHidden ? "md:top-0" : "md:top-20"
    }`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        <button type="button" onClick={() => handleSelect("spawn")} className="hidden md:flex items-center gap-2 group">
          <div className="text-foreground text-xl tracking-wider group-hover:text-accent transition-colors">
            Muhsin P
          </div>
        </button>

        <div className="flex items-center justify-between md:justify-center w-full md:w-auto gap-1 md:gap-4 overflow-x-auto no-scrollbar">
          {navigationItems.map((item) => {
            const isActive = displayedSection === item.id
            const isVisited = state.visitedAreas.includes(item.id)

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`shrink-0 px-1.5 sm:px-2 md:px-4 py-1 text-[10px] sm:text-xs md:text-sm transition-colors duration-200 relative
                  ${isActive ? "text-accent" : "text-foreground/60 hover:text-foreground"}
                `}
              >
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.shortLabel}</span>
                {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
                {!isVisited && !isActive && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-accent/50 rounded-full" />
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="hidden md:block text-xs text-foreground/40 hover:text-foreground/60 transition-colors px-2 py-1 border border-transparent hover:border-foreground/20"
        >
          Reset
        </button>
      </div>
    </nav>
  )
}