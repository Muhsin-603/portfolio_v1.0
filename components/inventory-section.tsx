"use client"

import { useGame } from "@/lib/game-context"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import Image from "next/image"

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

const projects: Project[] = [
  {
    id: "1",
    title: "Lullaby Down Below",
    category: "Game",
    description: "Lullaby Down Below is a handcrafted 2D adventure game built entirely in Java using a custom game engine. It blends atmospheric exploration, survival mechanics, and immersive gameplay while showcasing the foundations of engine development from the ground up.",
    backstory: "Lullaby Down Below - A handcrafted 2D adventure game built on a custom Java engine, featuring atmospheric exploration and survival-driven gameplay.",
    tags: ["Java", "Swing", "Custom Engine", "Game Dev"],
    status: "in-progress",
    rarity: "legendary",
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/Lullaby-Down-Below",
    sourceUrl: "https://github.com/Muhsin-603/Lullaby-Down-Below",
    role: "Lead Developer",
    xpReward: 25,
    image: "/images/Lullaby-down-below.webp",
  },
  {
    id: "2",
    title: "Campus Vault",
    category: "AI Platform",
    description: "Campus Vault reimagines academic certificate verification by using AI to analyze documents, predict activity points, and identify potential fraud, helping institutions reduce manual effort while ensuring transparency and academic integrity.",
    backstory: "Campus Vault - An AI-powered academic credential verification platform that automates certificate analysis, activity point evaluation, and fraud detection for KTU.",
    tags: ["React", "Vite", "Express.js", "MongoDB", "AI", "Gemini"],
    status: "in-progress",
    rarity: "rare",
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/campus-vault",
    sourceUrl: "https://github.com/Muhsin-603/campus-vault",
    role: "Lead Developer",
    xpReward: 15,
    image: "/images/campus-vault.webp",
  },
  {
    id: "3",
    title: "Video Frame Extractor",
    category: "Tool",
    description: "A command-line Python application that extracts optimized WebP image frames from videos at configurable intervals, enabling efficient asset generation for multimedia and development workflows.",
    backstory: "Video Frame Extractor - A Python utility that converts videos into optimized WebP image sequences at configurable extraction intervals.",
    tags: ["Python", "FFmpeg", "WebP", "CLI"],
    status: "completed",
    rarity: "uncommon",
    year: "2024",
    projectUrl: "https://github.com/Muhsin-603/video-frame-extractor",
    sourceUrl: "https://github.com/Muhsin-603/video-frame-extractor",
    role: "Solo Developer",
    xpReward: 10,
    image: "/images/frame-extractor.webp",
  },
  {
    id: "4",
    title: "The Vault",
    category: "File Share",
    description: "Developed a lightweight file sharing system using Flask that transforms any local directory into a secure web-based file manager. The application features password-hashed authentication, recursive folder uploads, file management, and cross-platform browser access while maintaining complete offline privacy.",
    backstory: "The Vault - A self-hosted local file exchange system that enables secure, cloud-free file sharing across trusted devices on a local network.",
    tags: ["Python", "Flask", "Web Share", "Security"],
    status: "completed",
    rarity: "uncommon",
    year: "2024",
    projectUrl: "https://github.com/Muhsin-603/FTP",
    sourceUrl: "https://github.com/Muhsin-603/FTP",
    role: "Solo Developer",
    xpReward: 10,
    image: "/images/The-Vault.webp",
  },
  {
    id: "5",
    title: "Image Generation Automator",
    category: "Extension",
    description: "Developed a Manifest V3 Chrome extension that automates AI image generation workflows through browser scripting, content injection, and background task orchestration. The extension supports prompt extraction from multiple document formats, batch processing, state persistence, and automated image scraping and bulk downloads.",
    backstory: "Image Generation Automator - A Chrome extension that automates batch AI image generation by processing prompt files and bulk-downloading generated images.",
    tags: ["JavaScript", "Chrome API", "AI Automation", "Manifest V3"],
    status: "in-progress",
    rarity: "rare",
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/image-generation-chrome-extension",
    sourceUrl: "https://github.com/Muhsin-603/image-generation-chrome-extension",
    role: "Solo Developer",
    xpReward: 15,
    image: "/images/image-generation-automater.webp",
  },
  {
    id: "6",
    title: "Code Sanitiser",
    category: "Extension",
    description: "A VS Code extension that automates code cleanup by removing comments, optimizing whitespace, and formatting source files while intelligently preserving URLs and string content.",
    backstory: "Code Sanitiser - A VS Code extension that intelligently cleans source code by removing comments, optimizing whitespace, and formatting files with a single command.",
    tags: ["TypeScript", "VS Code API", "Developer Tool"],
    status: "completed",
    rarity: "epic",
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/code-sanitiser",
    sourceUrl: "https://github.com/Muhsin-603/code-sanitiser",
    role: "Solo Developer",
    xpReward: 20,
    image: "/images/Code-Sanitizer.webp",
  },
  {
    id: "7",
    title: "Pixel Forge",
    category: "Platform",
    description: "A full-stack image processing platform built with React, Express, TypeScript, and Pixi.js that converts uploaded images into interactive pixel-art previews with real-time rendering.",
    backstory: "Pixel Forge - A full-stack image processing application that transforms uploaded images into interactive pixel-art previews using React, Pixi.js, and TypeScript.",
    tags: ["React", "Pixi.js", "Express", "TypeScript"],
    status: "completed",
    rarity: "common",
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/pixel",
    sourceUrl: "https://github.com/Muhsin-603/pixel",
    role: "Solo Developer",
    xpReward: 5,
    image: "/images/pixel-forge.webp",
  },
]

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
}

export function InventorySection({ isActive }: InventorySectionProps) {
  const { state, visitArea, unlockAchievement, discoverLore, interactWithProject } = useGame()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [filter, setFilter] = useState<"all" | "completed" | "in-progress">("all")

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
      <div className="max-w-6xl mx-auto mb-16">
        <div className="flex items-center gap-4 mb-4">
          <div className="rpg-divider flex-1" />
          <h2 className="text-3xl font-bold tracking-widest rpg-header-gradient">INVENTORY</h2>
          <div className="rpg-divider flex-1" />
        </div>
        <p className="text-center text-foreground/50 text-sm tracking-wider uppercase">Collected works and creations</p>
      </div>

      <div className="max-w-6xl mx-auto mb-12 flex justify-center gap-4">
        {(["all", "completed", "in-progress"] as const).map((filterOption) => (
          <button
            key={filterOption}
            onClick={() => setFilter(filterOption)}
            className={`px-4 py-2 text-sm border-[0.5px] rounded-none transition-all font-mono tracking-wider ${
              filter === filterOption
                ? "border-accent bg-accent/15 text-foreground shadow-[0_0_12px_rgba(255,111,97,0.15)]"
                : "border-accent/20 text-foreground/60 hover:border-accent/40 hover:text-foreground/80 hover:bg-card/30"
            }`}
          >
            {filterOption === "all" ? "All Items" : filterOption === "completed" ? "Completed" : "In Progress"}
          </button>
        ))}
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredProjects.map((project) => {
          const splitRarityColor = rarityColors[project.rarity].split(' ')
          return (
            <button
              key={project.id}
              onClick={() => handleProjectClick(project)}
              className={`text-left p-4 border-[0.5px] ${splitRarityColor[0]} ${rarityBackgrounds[project.rarity]} rpg-panel rounded-none hover:scale-105 hover:border-accent/40 transition-all duration-300 relative group shadow-[0_4px_16px_rgba(0,0,0,0.3)]`}
            >
              {/* Corner Borders matching rarity color */}
              <div className={`absolute top-0 left-0 w-3 h-3 border-t border-l ${splitRarityColor[0]} opacity-60`} />
              <div className={`absolute top-0 right-0 w-3 h-3 border-t border-r ${splitRarityColor[0]} opacity-60`} />
              <div className={`absolute bottom-0 left-0 w-3 h-3 border-b border-l ${splitRarityColor[0]} opacity-60`} />
              <div className={`absolute bottom-0 right-0 w-3 h-3 border-b border-r ${splitRarityColor[0]} opacity-60`} />

              {/* Rarity Tag with z-10 and whitespace-nowrap to prevent clipping and wrapping */}
              <div className="absolute top-2 right-2 z-10">
                <span className={`text-[10px] font-mono font-bold tracking-widest whitespace-nowrap ${splitRarityColor[1]}`}>
                  {project.rarity.toUpperCase()}
                </span>
              </div>

              <div className="w-full aspect-video bg-card/60 border border-accent/15 mb-3 relative overflow-hidden flex items-center justify-center rounded-none">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-foreground/20 text-xs font-mono">[ Thumbnail ]</span>
                )}
              </div>

              <p className="text-[10px] text-accent font-mono uppercase tracking-wider mb-1">{project.category}</p>
              <h3 className="text-foreground text-sm font-bold mb-1.5 leading-snug">{project.title}</h3>
              <p className="text-foreground/45 text-xs font-mono">{project.year}</p>

              <div className="mt-3">
                <span
                  className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-none ${
                    project.status === "completed"
                      ? "bg-green-500/10 border border-green-500/20 text-green-400"
                      : project.status === "in-progress"
                        ? "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
                        : "bg-foreground/5 border border-foreground/10 text-foreground/50"
                  }`}
                >
                  {project.status}
                </span>
              </div>
            </button>
          )
        })}

        {Array.from({ length: Math.max(0, 4 - filteredProjects.length) }).map((_unused, index) => (
          <div key={`empty-${index}`} className="p-4 border-[0.5px] border-dashed border-accent/15 bg-card/25 rounded-none opacity-25 flex flex-col justify-between min-h-[220px]">
            <div className="w-full aspect-video bg-card/10 mb-3 flex items-center justify-center border border-dashed border-accent/10 rounded-none">
              <span className="text-foreground/20 text-2xl font-light font-mono">+</span>
            </div>
            <p className="text-foreground/30 text-xs text-center uppercase tracking-wider font-mono">Empty Slot</p>
          </div>
        ))}
      </div>

      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div
            className={`max-w-2xl w-full border-[0.5px] ${rarityColors[selectedProject.rarity].split(' ')[0]} ${rarityBackgrounds[selectedProject.rarity]} rpg-panel p-6 relative shadow-[0_12px_48px_rgba(0,0,0,0.8)]`}
          >
            {/* Corner Borders matching rarity color */}
            <div className={`absolute top-0 left-0 w-4 h-4 border-t border-l ${rarityColors[selectedProject.rarity].split(' ')[0]} opacity-60`} />
            <div className={`absolute top-0 right-0 w-4 h-4 border-t border-r ${rarityColors[selectedProject.rarity].split(' ')[0]} opacity-60`} />
            <div className={`absolute bottom-0 left-0 w-4 h-4 border-b border-l ${rarityColors[selectedProject.rarity].split(' ')[0]} opacity-60`} />
            <div className={`absolute bottom-0 right-0 w-4 h-4 border-b border-r ${rarityColors[selectedProject.rarity].split(' ')[0]} opacity-60`} />

            <button
              onClick={() => setSelectedProject(null)}
              className="absolute -top-3 -right-3 z-50 w-8 h-8 rounded-none border border-accent bg-card flex items-center justify-center hover:bg-accent hover:text-card hover:scale-110 transition-all duration-300 shadow-md shadow-accent/20 text-accent font-bold font-mono"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-between items-center mb-4">
              <div className={`text-xs font-mono font-bold ${rarityColors[selectedProject.rarity].split(' ')[1]} tracking-wider`}>
                {selectedProject.rarity.toUpperCase()} ITEM
              </div>
              <div className={`text-xs font-mono font-bold px-2 py-0.5 border-[0.5px] rounded-none ${state.projectsInteracted.includes(selectedProject.id) ? "border-green-500/20 text-green-400 bg-green-500/5" : "border-accent/20 text-accent bg-accent/5"}`}>
                {state.projectsInteracted.includes(selectedProject.id) ? "✓ XP CLAIMED" : `+${selectedProject.xpReward} XP`}
              </div>
            </div>

            <div className="w-full aspect-video bg-card border border-accent/15 mb-6 relative overflow-hidden flex items-center justify-center rounded-none shadow-inner">
              {selectedProject.image ? (
                <Image
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <span className="text-foreground/30 font-mono text-xs">[ Project Screenshot / Demo ]</span>
              )}
            </div>

            <h3 className="text-2xl text-foreground font-bold mb-1.5">{selectedProject.title}</h3>
            <p className="text-accent text-sm font-mono mb-4">
              {selectedProject.category} • {selectedProject.role} • {selectedProject.year}
            </p>
            <p className="text-foreground/80 text-sm leading-relaxed mb-4">{selectedProject.description}</p>

            <div className="mb-6 pt-4 border-t border-accent/10">
              <h4 className="text-accent text-xs font-bold tracking-widest mb-2 uppercase">BACKSTORY & KEY FEATURES</h4>
              <p className="text-foreground/60 text-xs leading-relaxed italic">
                {selectedProject.backstory}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {selectedProject.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-card/60 border border-accent/15 text-foreground/80 text-xs rounded-none font-mono">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex gap-3">
              <a
                href={selectedProject.projectUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 rounded-none bg-accent text-card text-sm hover:bg-accent/90 hover:shadow-[0_0_12px_color-mix(in srgb,var(--accent)_40%,transparent)] transition-all text-center font-bold uppercase tracking-wider"
              >
                View Project
              </a>
              <a
                href={selectedProject.sourceUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 rounded-none border border-accent/30 text-foreground text-sm hover:bg-accent/10 transition-all text-center font-bold uppercase tracking-wider"
              >
                Source Code
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
