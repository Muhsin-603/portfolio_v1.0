"use client"

import { useGame } from "@/lib/game-context"
import { useEffect } from "react"

interface Faction {
  id: string
  name: string
  alliance: string
  rank: string
  description: string
  icon: string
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
    icon: "⚡",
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
    icon: "🎨",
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
    icon: "🛠️",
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
    icon: "🐧",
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
    icon: "☁️",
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
    icon: "❖",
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
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider">FACTION STANDINGS</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/60 text-sm">Alignments, reputations, and guild contributions</p>
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {factions.map((faction) => (
          <div
            key={faction.id}
            className={`p-6 border-2 ${faction.color} relative hover:scale-102 transition-transform duration-300`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs text-accent uppercase tracking-wider block mb-1">
                  {faction.alliance}
                </span>
                <h3 className="text-foreground text-lg font-bold">{faction.name}</h3>
              </div>
              <div className="text-3xl">{faction.icon}</div>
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
              <div className="flex justify-between text-xs font-mono mb-2">
                <span>Reputation: {getReputationLevel(faction.standing)}</span>
                <span>{faction.standing}/100</span>
              </div>
              <div className="w-full bg-secondary h-2 border border-accent/30 overflow-hidden">
                <div
                  className="bg-accent h-full transition-all duration-1000"
                  style={{ width: `${faction.standing}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
