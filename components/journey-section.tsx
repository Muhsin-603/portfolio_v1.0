"use client"

import { useGame } from "@/lib/game-context"
import { defaultMilestones } from "@/lib/portfolio-defaults"
import { useEffect, useState } from "react"

interface Milestone {
  id: string
  year: string
  title: string
  description: string
  type: "education" | "work" | "achievement" | "personal"
}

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
  data?: Record<string, unknown>
}

export function JourneySection({ isActive, data }: JourneySectionProps) {
  const { state, visitArea, discoverLore } = useGame()
  const [visibleMilestones, setVisibleMilestones] = useState<string[]>([])
  const milestones =
    Array.isArray(data?.milestones) && data.milestones.length > 0
      ? (data.milestones as Milestone[])
      : defaultMilestones

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("journey")

      const storyLore = state.loreFragments.find((fragment) => fragment.location === "story" && !fragment.discovered)
      if (storyLore) {
        discoverLore(storyLore.id)
      }
    }
  }, [state.gameStarted, isActive, visitArea, discoverLore, state.loreFragments])

  useEffect(() => {
    if (!isActive) return
    const timers = milestones.map((milestone, index) =>
      setTimeout(() => {
        setVisibleMilestones((previousVisible) => {
          if (previousVisible.includes(milestone.id)) {
            return previousVisible
          }
          return [...previousVisible, milestone.id]
        })
      }, index * 300),
    )
    return () => timers.forEach(clearTimeout)
  }, [isActive, milestones])

  return (
    <div className="min-h-screen py-24 px-4 relative overflow-hidden">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-10">
        <path
          d="M 0 200 Q 400 100 800 300 T 1600 200"
          stroke="#5F51C2"
          strokeWidth="2"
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

      <div className="max-w-4xl mx-auto mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider">JOURNEY MAP</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/60 text-sm">The path traveled through time</p>
      </div>

      <div className="max-w-4xl mx-auto mb-8 flex justify-center gap-6 flex-wrap">
        {Object.entries(typeIcons).map(([type, icon]) => (
          <div key={type} className="flex items-center gap-2">
            <span className={typeColors[type as keyof typeof typeColors]}>{icon}</span>
            <span className="text-foreground/60 text-xs capitalize">{type}</span>
          </div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto relative">
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-accent/30 transform -translate-x-1/2 md:translate-x-0" />

        <div className="space-y-12">
          {milestones.map((milestone, index) => {
            const isLeft = index % 2 === 0
            const isVisible = visibleMilestones.includes(milestone.id)
            const safeType = Object.prototype.hasOwnProperty.call(typeColors, milestone.type)
              ? milestone.type
              : ("personal" as const)

            return (
              <div
                key={milestone.id}
                className={`flex flex-col md:flex-row items-stretch md:items-center gap-4 md:gap-8 transition-all duration-700 relative pl-10 md:pl-0 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  } ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
              >
                <div className={`flex-1 ${isLeft ? "md:text-right" : "text-left"}`}>
                  <div
                    className={`bg-secondary/50 border ${typeColors[safeType]} p-4 w-full md:max-w-sm inline-block
                      hover:scale-105 transition-transform duration-300`}
                  >
                    <div className={`flex items-center gap-2 mb-2 ${isLeft ? "md:justify-end" : "justify-start"}`}>
                      <span className={`text-xs ${typeColors[safeType]}`}>{milestone.year}</span>
                      <span className={typeColors[safeType]}>{typeIcons[safeType]}</span>
                    </div>
                    <h3 className="text-foreground font-bold mb-1">{milestone.title}</h3>
                    <p className="text-foreground/60 text-sm">{milestone.description}</p>
                  </div>
                </div>

                <div className="absolute left-2.25 top-6 md:relative md:left-auto md:top-auto z-10 flex items-center justify-center">
                  <div
                    className={`w-3 h-3 md:w-4 md:h-4 ${typeColors[safeType]} border-2 bg-secondary rotate-45
                      transform transition-all duration-300 hover:scale-150`}
                  />
                </div>

                <div className="hidden md:block flex-1" />
              </div>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <div className="inline-flex flex-col items-center">
            <div className="w-px h-12 bg-accent/30" />
            <div className="w-8 h-8 border border-dashed border-accent/30 rotate-45 flex items-center justify-center">
              <span className="text-accent/50 text-xs -rotate-45">?</span>
            </div>
            <p className="text-foreground/30 text-xs mt-4">To be continued...</p>
          </div>
        </div>
      </div>
    </div>
  )
}
