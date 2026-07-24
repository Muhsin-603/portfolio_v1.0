"use client"

import { useGame } from "@/lib/game-context"

interface GameNavigationProps {
  currentSection: string
  onNavigate: (section: string) => void
  isHudHidden: boolean
}

const navigationItems = [
  { id: "spawn", label: "initial spawn", shortLabel: "HOME" },
  { id: "stats", label: "stats", shortLabel: "ABOUT" },
  { id: "inventory", label: "inventory", shortLabel: "PROJECTS" },
  { id: "journey", label: "map", shortLabel: "JOURNEY" },
  { id: "factions", label: "factions", shortLabel: "GUILDS" },
  { id: "puzzle", label: "secrets", shortLabel: "PUZZLE" },
]

export function GameNavigation({ currentSection, onNavigate, isHudHidden }: GameNavigationProps) {
  const { state, resetGame } = useGame()

  if (!state.gameStarted) return null

  return (
    <nav className={`fixed bottom-0 md:bottom-auto left-0 right-0 z-40 px-4 py-2.5 bg-gradient-to-t md:bg-gradient-to-b from-card via-card/98 to-card/95 border-t md:border-t-0 md:border-b border-accent/15 backdrop-blur-md shadow-lg transition-all duration-300 ${
      isHudHidden ? "md:top-0" : "md:top-20"
    }`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <button onClick={() => onNavigate("spawn")} className="hidden md:flex items-center gap-2 group">
          <div className="text-foreground text-xl font-bold tracking-widest group-hover:text-accent transition-all duration-300 font-heading">
            Muhsin P
          </div>
        </button>

        <div className="flex items-center justify-between md:justify-center w-full md:w-auto gap-1 md:gap-4">
          {navigationItems.map((item) => {
            const isActive = currentSection === item.id
            const isVisited = state.visitedAreas.includes(item.id)

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-1.5 sm:px-2 md:px-4 py-1 text-[10px] sm:text-xs md:text-sm font-mono tracking-widest uppercase transition-all duration-300 relative
                  ${isActive ? "text-accent" : "text-foreground/50 hover:text-foreground"}
                `}
              >
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.shortLabel}</span>
                {isActive && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent shadow-[0_0_8px_rgba(255,111,97,0.6)]" />}
                {!isVisited && !isActive && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-accent/50 rounded-full" />
                )}
              </button>
            )
          })}
        </div>

        <button
          onClick={resetGame}
          className="hidden md:block text-[10px] font-mono tracking-wider uppercase text-foreground/45 hover:text-red-400 transition-colors px-2 py-1 border border-transparent hover:border-red-500/20 rounded"
        >
          Reset
        </button>
      </div>
    </nav>
  )
}
