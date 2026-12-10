"use client"

import { useGame } from "@/lib/game-context"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import Image from "next/image"
import { defaultProjects } from "@/lib/portfolio-defaults"

interface Project {
  id: string
  title: string
  category: string
  description: string
  backstory: string
  tags: string[]
  status: "completed" | "in-progress" | "planned"
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary"
  year: string
  projectUrl?: string
  sourceUrl?: string
  role: string
  xpReward: number
  image: string
}

const rarityColors = {
  common: "border-foreground/30 text-foreground/60",
  uncommon: "border-uncommon text-uncommon",
  rare: "border-rare text-rare",
  epic: "border-epic text-epic",
  legendary: "border-accent text-accent",
}

const rarityBackgrounds = {
  common: "bg-foreground/5",
  uncommon: "bg-uncommon/10",
  rare: "bg-rare/10",
  epic: "bg-epic/10",
  legendary: "bg-accent/10",
}

interface InventorySectionProps {
  isActive: boolean
  data?: Record<string, unknown>
}

export function InventorySection({ isActive, data }: InventorySectionProps) {
  const { state, visitArea, unlockAchievement, discoverLore, interactWithProject } = useGame()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [filter, setFilter] = useState<"all" | "completed" | "in-progress">("all")
  const projects =
    Array.isArray(data?.projects) && data.projects.length > 0 ? (data.projects as Project[]) : defaultProjects

  useEffect(() => {
    if (state.gameStarted && isActive) {
      visitArea("inventory")
    }
  }, [state.gameStarted, isActive, visitArea])

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project)
    unlockAchievement("project_viewer")
    interactWithProject(project.id, project.xpReward)

    const projectLore = state.loreFragments.find((fragment) => fragment.location === "projects" && !fragment.discovered)
    if (projectLore) {
      discoverLore(projectLore.id)
    }
  }

  const filteredProjects = projects.filter((project) => filter === "all" || project.status === filter)

  return (
    <div className="min-h-screen py-24 px-4 relative">
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider">INVENTORY</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/60 text-sm">Collected works and creations</p>
      </div>

      <div className="max-w-6xl mx-auto mb-8 flex justify-center gap-4">
        {(["all", "completed", "in-progress"] as const).map((filterOption) => (
          <button
            key={filterOption}
            onClick={() => setFilter(filterOption)}
            className={`px-4 py-2 text-sm border transition-all ${
              filter === filterOption
                ? "border-accent bg-accent/20 text-foreground"
                : "border-accent/30 text-foreground/60 hover:border-accent/50"
            }`}
          >
            {filterOption === "all" ? "All Items" : filterOption === "completed" ? "Completed" : "In Progress"}
          </button>
        ))}
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredProjects.map((project) => {
          const safeRarity = Object.prototype.hasOwnProperty.call(rarityColors, project.rarity)
            ? project.rarity
            : ("common" as const)

          return (
            <button
              key={project.id}
              onClick={() => handleProjectClick(project)}
              className={`text-left p-4 border-2 ${rarityColors[safeRarity]} ${rarityBackgrounds[safeRarity]} 
                hover:scale-105 transition-all duration-300 relative group`}
            >
              <div className="flex justify-end mb-2">
                <span className={`text-xs font-bold tracking-widest ${rarityColors[safeRarity]}`}>
                  {safeRarity.toUpperCase()}
                </span>
              </div>

              <div className="w-full aspect-video bg-secondary/50 border border-accent/20 mb-3 relative overflow-hidden flex items-center justify-center">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-foreground/20 text-xs">[ Thumbnail ]</span>
                )}
              </div>

              <p className="text-xs text-accent mb-1">{project.category}</p>
              <h3 className="text-foreground text-sm font-bold mb-1">{project.title}</h3>
              <p className="text-foreground/50 text-xs">{project.year}</p>

              <div className="mt-2">
                <span
                  className={`text-xs px-2 py-0.5 ${
                    project.status === "completed"
                      ? "bg-green-500/20 text-green-400"
                      : project.status === "in-progress"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-foreground/10 text-foreground/50"
                  }`}
                >
                  {project.status}
                </span>
              </div>
            </button>
          )
        })}

        {Array.from({ length: Math.max(0, 4 - filteredProjects.length) }).map((_unused, index) => (
          <div key={`empty-${index}`} className="p-4 border border-dashed border-accent/20 opacity-30">
            <div className="w-full aspect-video bg-secondary/30 mb-3 flex items-center justify-center">
              <span className="text-foreground/20 text-2xl">+</span>
            </div>
            <p className="text-foreground/30 text-xs text-center">Empty Slot</p>
          </div>
        ))}
      </div>

      {selectedProject && (() => {
        const safeRarity = Object.prototype.hasOwnProperty.call(rarityColors, selectedProject.rarity)
          ? selectedProject.rarity
          : ("common" as const)
        const tags = Array.isArray(selectedProject.tags) ? selectedProject.tags : []

        return (
          <div
            data-lenis-prevent
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/90 overflow-y-auto"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 ${rarityColors[safeRarity]} ${rarityBackgrounds[safeRarity]} p-6 relative my-auto`}
            >
              <div className="flex justify-between items-center mb-4 gap-3">
                <div className={`text-xs font-bold ${rarityColors[safeRarity]} tracking-wider`}>
                  {safeRarity.toUpperCase()} ITEM
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`text-xs font-mono font-bold px-2 py-0.5 border ${
                      state.projectsInteracted.includes(selectedProject.id)
                        ? "border-green-500/30 text-green-400 bg-green-500/5"
                        : "border-accent/30 text-accent bg-accent/5"
                    }`}
                  >
                    {state.projectsInteracted.includes(selectedProject.id)
                      ? "✓ XP CLAIMED"
                      : `+${selectedProject.xpReward} XP`}
                  </div>
                  <button
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="w-8 h-8 rounded-full border-2 border-accent bg-secondary flex items-center justify-center hover:bg-accent hover:text-secondary hover:scale-110 transition-all duration-300 shadow-md shadow-accent/30 text-accent font-bold shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="w-full aspect-video bg-secondary border border-accent/30 mb-6 relative overflow-hidden flex items-center justify-center">
                {selectedProject.image ? (
                  <Image
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <span className="text-foreground/30">[ Project Screenshot / Demo ]</span>
                )}
              </div>

              <h3 className="text-2xl text-foreground mb-1">{selectedProject.title}</h3>
              <p className="text-accent text-sm mb-4">
                {selectedProject.category} • {selectedProject.role} • {selectedProject.year}
              </p>
              <p className="text-foreground/80 text-sm leading-relaxed mb-4">{selectedProject.description}</p>

              <div className="mb-6 pt-4 border-t border-accent/10">
                <h4 className="text-accent text-xs font-bold tracking-wider mb-2">BACKSTORY & KEY FEATURES</h4>
                <p className="text-foreground/60 text-xs leading-relaxed italic">
                  {selectedProject.backstory}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag) => (
                  <span key={tag} className="px-2 py-1 bg-accent/20 border border-accent/30 text-foreground text-xs">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex gap-3">
                <a
                  href={selectedProject.projectUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 bg-accent text-secondary text-sm hover:bg-accent/80 transition-colors text-center font-bold"
                >
                  View Project
                </a>
                <a
                  href={selectedProject.sourceUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 border border-accent text-foreground text-sm hover:bg-accent/20 transition-colors text-center font-bold"
                >
                  Source Code
                </a>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
