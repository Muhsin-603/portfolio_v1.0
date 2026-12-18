"use client"

import { useGame } from "@/lib/game-context"
import { defaultFactions } from "@/lib/portfolio-defaults"
import { useEffect } from "react"

interface Faction {
  id: string
  name: string
  alliance: string
  rank: string
  description: string
  color: string
  members: string
  standing: number
}

interface FactionsSectionProps {
  isActive: boolean
  data?: Record<string, unknown>
}

export function FactionsSection({ isActive, data }: FactionsSectionProps) {
  const { state, visitArea } = useGame()
  const factions =
    Array.isArray(data?.factions) && data.factions.length > 0 ? (data.factions as Faction[]) : defaultFactions

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("factions")
    }
  }, [state.gameStarted, isActive, visitArea])

  const getReputationLevel = (standing: number) => {
    if (standing >= 90) return "Exalted"
    if (standing >= 80) return "Revered"
    return "Honored"
  }

  return (
    <div className="min-h-screen py-24 px-4 relative">
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider">FACTION STANDINGS</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/60 text-sm">Alignments, reputations, and guild contributions</p>
      </div>

      <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-6">
        {factions.map((faction) => {
          const safeStanding = Number.isFinite(faction.standing)
            ? Math.min(100, Math.max(0, faction.standing))
            : 0
          const safeColor =
            typeof faction.color === "string" && faction.color.trim()
              ? faction.color
              : "border-accent text-accent bg-accent/5"

          return (
            <div
              key={faction.id}
              className={`w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] p-6 border-2 ${safeColor} relative hover:scale-102 transition-transform duration-300 flex flex-col`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-xs text-accent uppercase tracking-wider block mb-1">
                    {faction.alliance}
                  </span>
                  <h3 className="text-foreground text-lg font-bold">{faction.name}</h3>
                </div>
              </div>

              <div className="mb-4">
                <span className="text-foreground/80 text-xs font-mono font-bold block">
                  Rank: {faction.rank}
                </span>
                <span className="text-foreground/40 text-xs font-mono block">
                  Size: {faction.members}
                </span>
              </div>

              <p className="text-foreground/75 text-sm leading-relaxed mb-6">
                {faction.description}
              </p>

              <div className="mt-auto pt-4 border-t border-accent/10">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span>Reputation: {getReputationLevel(safeStanding)}</span>
                  <span>{safeStanding}/100</span>
                </div>
                <div className="w-full bg-secondary h-2 border border-accent/30 overflow-hidden">
                  <div
                    className="bg-accent h-full transition-all duration-1000"
                    style={{ width: `${safeStanding}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
