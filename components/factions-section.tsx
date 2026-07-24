"use client"

import { useGame } from "@/lib/game-context"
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

const factions: Faction[] = [
  {
    id: "ieee",
    name: "IEEE Computer Society",
    alliance: "Technology & Leadership",
    rank: "Computer Society Vice Chair",
    description: "Led technical initiatives, planned workshops, coordinated hackathons, and supported members in developing technical and professional skills.",
    color: "border-blue-400 text-blue-400 bg-blue-500/5",
    members: "120+ Members",
    standing: 95,
  },
  {
    id: "iedc",
    name: "Innovation & Entrepreneurship Development Cell",
    alliance: "Design & Startups",
    rank: "Lead Poster & UI/UX Designer",
    description: "Designed posters, marketing materials, and UI/UX flows for campus entrepreneurship and innovation projects.",
    color: "border-green-400 text-green-400 bg-green-500/5",
    members: "80+ Members",
    standing: 90,
  },
  {
    id: "tinkerhub",
    name: "TinkerHub Campus Faction",
    alliance: "Peer-to-Peer Learning",
    rank: "TinkerHub Campus Lead",
    description: "Managing and conducting campus developer activities aligning with TinkerHub's vision, guiding and mentoring peers and students.",
    color: "border-yellow-400 text-yellow-400 bg-yellow-500/5",
    members: "250+ Members",
    standing: 95,
  },
  {
    id: "foss",
    name: "FOSS Club",
    alliance: "Open Source & Free Software",
    rank: "Open Source Contributor",
    description: "Contributed to open collaboration, promoted free software alternatives, and participated in community code contributions.",
    color: "border-purple-400 text-purple-400 bg-purple-500/5",
    members: "60+ Members",
    standing: 85,
  },
  {
    id: "gdg",
    name: "Google Developer Groups Kozhikode",
    alliance: "Global Tech Ecosystem",
    rank: "Active Community Member",
    description: "Participated in developer conferences, Google technology workshops, and local ecosystem network meetups.",
    color: "border-red-400 text-red-400 bg-red-500/5",
    members: "1000+ Faction Members",
    standing: 75,
  },
  {
    id: "figma",
    name: "Friends of Figma",
    alliance: "Design & Design Systems",
    rank: "Design Syndicate Member",
    description: "Collaborated on design files, learned Figma prototyping best practices, and engaged in UI/UX designer meetups.",
    color: "border-pink-400 text-pink-400 bg-pink-500/5",
    members: "300+ Designers",
    standing: 75,
  },
]

interface FactionsSectionProps {
  isActive: boolean
}

export function FactionsSection({ isActive }: FactionsSectionProps) {
  const { state, visitArea } = useGame()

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
      <div className="max-w-6xl mx-auto mb-16">
        <div className="flex items-center gap-4 mb-4">
          <div className="rpg-divider flex-1" />
          <h2 className="text-3xl font-bold tracking-widest rpg-header-gradient">FACTION STANDINGS</h2>
          <div className="rpg-divider flex-1" />
        </div>
        <p className="text-center text-foreground/50 text-sm tracking-wider uppercase">Alignments, reputations, and guild contributions</p>
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {factions.map((faction) => {
          const splitColors = faction.color.split(' ')
          return (
            <div
              key={faction.id}
              className={`p-6 border-[0.5px] ${splitColors[0]} ${splitColors[1]} relative rounded-none bg-gradient-to-br from-card/85 to-card/95 backdrop-blur-md hover:scale-102 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300 shadow-md shadow-black/40`}
            >
              {/* Corner Borders matching faction color */}
              <div className={`absolute top-0 left-0 w-3 h-3 border-t border-l ${splitColors[0]} opacity-60`} />
              <div className={`absolute top-0 right-0 w-3 h-3 border-t border-r ${splitColors[0]} opacity-60`} />
              <div className={`absolute bottom-0 left-0 w-3 h-3 border-b border-l ${splitColors[0]} opacity-60`} />
              <div className={`absolute bottom-0 right-0 w-3 h-3 border-b border-r ${splitColors[0]} opacity-60`} />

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

              <p className="text-foreground/75 text-sm leading-relaxed mb-6 h-20 overflow-y-auto">
                {faction.description}
              </p>

              <div className="pt-4 border-t border-accent/10">
                <div className="flex justify-between text-xs font-mono mb-2 text-foreground/80">
                  <span>Reputation: {getReputationLevel(faction.standing)}</span>
                  <span>{faction.standing}/100</span>
                </div>
                <div className="w-full rpg-progress-bg h-3 overflow-hidden">
                  <div
                    className="h-full transition-all duration-1000"
                    style={{ 
                      width: `${faction.standing}%`,
                      background: `linear-gradient(90deg, color-mix(in srgb, currentColor 50%, transparent) 0%, currentColor 100%)`,
                      boxShadow: `0 0 6px currentColor`
                    }}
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
