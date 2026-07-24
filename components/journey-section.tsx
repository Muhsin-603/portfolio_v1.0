"use client"

import { useGame } from "@/lib/game-context"
import { useEffect, useState } from "react"

interface Milestone {
  id: string
  year: string
  title: string
  description: string
  type: "education" | "work" | "achievement" | "personal"
}

const milestones: Milestone[] = [

  {
    id: "m_iedc_designer",
    year: "2024 - 2026",
    title: "Designer - IEDC CEV",
    description: "Designed marketing poster designs and creative UI/UX interfaces for campus startups.",
    type: "work",
  },
  {
    id: "m1",
    year: "2025",
    title: "Stride Makethon",
    description: "It started as a simple product dev journey.",
    type: "achievement",
  },
  {
    id: "m_hctmm_intern",
    year: "2025",
    title: "UX Designer Intern - HCTMM Medtech",
    description: "Designed accessible, user-centered wireframes and prototypes for medical solutions.",
    type: "work",
  },
  {
    id: "m_ieee_vice",
    year: "2025 - 2026",
    title: "IEEE Computer Society Vice Chair",
    description: "Organized technical hackathons, workshops, and peer-to-peer knowledge-sharing sessions.",
    type: "work",
  },
  {
    id: "m2",
    year: "2025",
    title: "Lullaby Down Below",
    description: "A 2D adventure game built on a custom Java engine - my first major game development milestone.",
    type: "achievement",
  },
  {
    id: "m_communities",
    year: "2025 - Present",
    title: "Tech Community Guilds",
    description: "Joined TinkerHub CEV, FOSS Club, GDG Kozhikode, and Friends of Figma design community.",
    type: "personal",
  },
  {
    id: "m_infineo",
    year: "2026 - Present",
    title: "Game Designer - Infineo",
    description: "Designing browser-based game prototypes blending storytelling, logic, and AI workflows.",
    type: "work",
  },
  {
    id: "m_tinkerhub_lead",
    year: "2026 - Present",
    title: "Campus Lead - TinkerHub CEV",
    description: "Appointed as the TinkerHub Campus Lead; coordinating developer activities and mentoring students.",
    type: "work",
  },
]

const typeIcons = {
  education: "◈",
  work: "◆",
  achievement: "★",
  personal: "●",
}

const typeColors = {
  education: "border-blue-400 text-blue-400",
  work: "border-green-400 text-green-400",
  achievement: "border-yellow-400 text-yellow-400",
  personal: "border-accent text-accent",
}

interface JourneySectionProps {
  isActive: boolean
}

export function JourneySection({ isActive }: JourneySectionProps) {
  const { state, visitArea, discoverLore } = useGame()
  const [visibleMilestones, setVisibleMilestones] = useState<string[]>([])

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("journey")

      const storyLore = state.loreFragments.find((fragment) => fragment.location === "story" && !fragment.discovered)
      if (storyLore) {
        discoverLore(storyLore.id)
      }
    }
  }, [state.gameStarted, isActive, visitArea, discoverLore])

  useEffect(() => {
    if (isActive) {
      milestones.forEach((milestone, index) => {
        setTimeout(() => {
          setVisibleMilestones((previousVisible) => {
            if (previousVisible.includes(milestone.id)) {
              return previousVisible
            }
            return [...previousVisible, milestone.id]
          })
        }, index * 300)
      })
    }
  }, [isActive])

  return (
    <div className="min-h-screen py-24 px-4 relative overflow-hidden">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-5">
        <path
          d="M 0 200 Q 400 100 800 300 T 1600 200"
          stroke="#5F51C2"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="10,10"
        />
        <path
          d="M 0 400 Q 300 500 600 400 T 1200 500"
          stroke="#5F51C2"
          strokeWidth="1"
          fill="none"
          strokeDasharray="5,5"
        />
      </svg>

      <div className="max-w-4xl mx-auto mb-16">
        <div className="flex items-center gap-4 mb-4">
          <div className="rpg-divider flex-1" />
          <h2 className="text-3xl font-bold tracking-widest rpg-header-gradient">JOURNEY MAP</h2>
          <div className="rpg-divider flex-1" />
        </div>
        <p className="text-center text-foreground/50 text-sm tracking-wider uppercase">The path traveled through time</p>
      </div>

      <div className="max-w-4xl mx-auto mb-12 flex justify-center gap-6 flex-wrap">
        {Object.entries(typeIcons).map(([type, icon]) => (
          <div key={type} className="flex items-center gap-2 font-mono">
            <span className={typeColors[type as keyof typeof typeColors].split(' ')[1]}>{icon}</span>
            <span className="text-foreground/50 text-xs uppercase tracking-wider">{type}</span>
          </div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto relative">
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-accent/10 via-accent/30 to-accent/10 transform -translate-x-1/2 md:translate-x-0" />

        <div className="space-y-12">
          {milestones.map((milestone, index) => {
            const isLeft = index % 2 === 0
            const isVisible = visibleMilestones.includes(milestone.id)
            const splitColors = typeColors[milestone.type].split(' ')

            return (
              <div
                key={milestone.id}
                className={`flex flex-col md:flex-row items-stretch md:items-center gap-4 md:gap-8 transition-all duration-700 relative pl-10 md:pl-0 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  } ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
              >
                <div className={`flex-1 ${isLeft ? "md:text-right" : "text-left"}`}>
                  <div
                    className={`rpg-panel border-[0.5px] ${splitColors[0]} p-5 w-full md:max-w-sm inline-block !rounded-[4px]
                      hover:scale-105 transition-transform duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.4)]`}
                  >
                    <div className={`flex items-center gap-2 mb-2 ${isLeft ? "md:justify-end" : "justify-start"}`}>
                      <span className={`text-xs font-mono font-bold ${splitColors[1]}`}>{milestone.year}</span>
                      <span className={splitColors[1]}>{typeIcons[milestone.type]}</span>
                    </div>
                    <h3 className="text-foreground font-semibold text-base mb-1.5">{milestone.title}</h3>
                    <p className="text-foreground/60 text-sm leading-relaxed">{milestone.description}</p>
                  </div>
                </div>

                <div className="absolute left-[9px] top-6 md:relative md:left-auto md:top-auto z-10 flex items-center justify-center">
                  <div
                    className={`w-3 h-3 md:w-4 md:h-4 ${splitColors[0]} border-[1px] bg-card rotate-45
                      transform transition-all duration-300 hover:scale-150 shadow-[0_0_8px_rgba(0,0,0,0.5)]`}
                  />
                </div>

                <div className="hidden md:block flex-1" />
              </div>
            )
          })}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex flex-col items-center">
            <div className="w-[1px] h-12 bg-accent/20" />
            <div className="w-8 h-8 border border-dashed border-accent/20 rotate-45 flex items-center justify-center bg-card/40">
              <span className="text-accent/40 text-xs -rotate-45 font-mono">?</span>
            </div>
            <p className="text-foreground/30 text-xs mt-4 uppercase tracking-widest font-mono">To be continued...</p>
          </div>
        </div>
      </div>
    </div>
  )
}
