"use client"

import { useGame } from "@/lib/game-context"
import { useEffect } from "react"
import Image from "next/image"
import { equipmentItems } from "@/lib/equipment-data"

interface Stat {
  label: string
  value: string
  description: string
}

const stats: Stat[] = [
  { label: "CLASS", value: "Game Developer", description: "Primary specialization" },
  { label: "LEVEL", value: ".5", description: "Years of experience" },
  { label: "GUILD", value: "INFINEO", description: "Current team/company" },
  { label: "REALM", value: "College of Engineering Vadakara", description: "Location" },
]

const skills = [
  { name: "Unity", level: 20, maxLevel: 100 },
  { name: "Unreal Engine", level: 1, maxLevel: 100 },
  { name: "C#", level: 10, maxLevel: 100 },
  { name: "C++", level: 5, maxLevel: 100 },
  { name: "Web Development", level: 20, maxLevel: 100 },
  { name: "Web Games", level: 50, maxLevel: 100 },
  { name: "3D Modeling", level: 0, maxLevel: 100 },
]

const traits = [
  { name: "Problem Solving", icon: "◆" },
  { name: "Creativity", icon: "◆" },
  { name: "Team Player", icon: "◆" },
  { name: "Quick Learner", icon: "◆" },
  { name: "Over Thinker", icon: "◆" },
]

interface StatsSectionProps {
  isActive: boolean
}

export function StatsSection({ isActive }: StatsSectionProps) {
  const { state, visitArea, unlockAchievement } = useGame()

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("stats")
      unlockAchievement("story_seeker")
    }
  }, [state.gameStarted, isActive, visitArea, unlockAchievement])

  return (
    <div className="min-h-screen py-24 px-4 relative">
      <div className="max-w-6xl mx-auto mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider">STATS CHAMBER</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/60 text-sm">Character attributes and abilities</p>
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
        <div className="bg-secondary/50 border border-accent/30 p-6 relative">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-accent" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-accent" />

          <h3 className="text-accent text-sm tracking-wider mb-6">CHARACTER INFO</h3>

          <div className="w-24 h-24 mx-auto mb-6 border-2 border-accent/50 bg-secondary relative overflow-hidden group/rounded-full">
            <Image
              src="/images/Potrait-1.jpeg"
              alt="Character Avatar"
              fill
              draggable={false}
              className="object-cover group-hover:scale-110 transition-transform duration-500 pointer-events-none"
            />
          </div>

          <div className="space-y-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex justify-between items-center border-b border-accent/20 pb-2">
                <div>
                  <span className="text-foreground/50 text-xs">{stat.label}</span>
                </div>
                <div className="text-right">
                  <span className="text-foreground text-sm">{stat.value}</span>
                  <p className="text-foreground/30 text-xs">{stat.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-accent/20">
            <h4 className="text-accent text-xs tracking-wider mb-2">BACKSTORY</h4>
            <p className="text-foreground/60 text-sm leading-relaxed whitespace-pre-line">
              Curiosity is the thread that runs through everything I do.{"\n\n"}
              I enjoy understanding how things work, whether that&apos;s a piece of software, a game mechanic, a design decision, or even the small details people rarely notice. That curiosity often turns into projects. Sometimes they&apos;re games, sometimes developer tools or web platforms. The technology changes, but the motivation I have rarely does. I like creating things that solve problems, spark curiosity, or simply make someone&apos;s experience a little better.{"\n\n"}
              I&apos;m drawn to both logic and creativity. I enjoy writing code just as much as thinking about design, storytelling, and the way people interact with what they use. To me, making things is fun.{"\n\n"}
              I&apos;m still exploring, still experimenting, and still finding better ways to build. Every project leaves me with more questions than answers, and yeah I think that&apos;s how it is.{"\n\n"}
              It means there&apos;s always something new to learn, improve, and create.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-secondary/50 border border-accent/30 p-6 relative">
            <div className="absolute -top-3 left-4 bg-background px-2">
              <span className="text-accent text-xs tracking-wider">SKILLS</span>
            </div>

            <div className="space-y-4 mt-2">
              {skills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-foreground">{skill.name}</span>
                    <span className="text-accent">
                      {skill.level}/{skill.maxLevel}
                    </span>
                  </div>
                  <div className="h-2 bg-secondary border border-accent/30 overflow-hidden">
                    <div
                      className="h-full bg-accent/70 transition-all duration-1000"
                      style={{ width: `${(skill.level / skill.maxLevel) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-secondary/50 border border-accent/30 p-6 relative">
            <div className="absolute -top-3 left-4 bg-background px-2">
              <span className="text-accent text-xs tracking-wider">TRAITS</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
              {traits.map((trait) => (
                <div
                  key={trait.name}
                  className="flex items-center gap-2 bg-secondary/80 border border-accent/20 px-3 py-2"
                >
                  <span className="text-accent">{trait.icon}</span>
                  <span className="text-foreground text-sm">{trait.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-secondary/50 border border-accent/30 p-6 relative">
            <div className="absolute -top-3 left-4 bg-background px-2">
              <span className="text-accent text-xs tracking-wider">EQUIPMENT</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-2">
              {equipmentItems.map((item, index) => (
                <div
                  key={index}
                  className="aspect-square bg-secondary border border-accent/20 flex flex-col items-center justify-center gap-2 text-foreground/60 text-center p-2 hover:border-accent/50 hover:bg-secondary/80 transition-all cursor-default duration-300 hover:scale-105"
                >
                  {item.logo}
                  <span className="text-[10px] text-foreground/40 font-medium tracking-wider uppercase">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
