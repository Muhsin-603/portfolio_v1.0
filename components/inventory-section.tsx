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
        {filteredProjects.map((project) => (
          <button
            key={project.id}
            onClick={() => handleProjectClick(project)}
            className={`text-left p-4 border-2 ${rarityColors[project.rarity]} ${rarityBackgrounds[project.rarity]} 
              hover:scale-105 transition-all duration-300 relative group`}
          >
            <div className="absolute top-2 right-2">
              <span className={`text-xs font-bold tracking-widest ${rarityColors[project.rarity]}`}>
                {project.rarity.toUpperCase()}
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
        ))}

        {Array.from({ length: Math.max(0, 4 - filteredProjects.length) }).map((_unused, index) => (
          <div key={`empty-${index}`} className="p-4 border border-dashed border-accent/20 opacity-30">
            <div className="w-full aspect-video bg-secondary/30 mb-3 flex items-center justify-center">
              <span className="text-foreground/20 text-2xl">+</span>
            </div>
            <p className="text-foreground/30 text-xs text-center">Empty Slot</p>
          </div>
        ))}
      </div>

      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/90 overflow-y-auto"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 ${rarityColors[selectedProject.rarity]} ${rarityBackgrounds[selectedProject.rarity]} p-6 relative my-auto`}
          >
            <button
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute top-3 right-3 z-50 w-8 h-8 rounded-full border-2 border-accent bg-secondary flex items-center justify-center hover:bg-accent hover:text-secondary hover:scale-110 transition-all duration-300 shadow-md shadow-accent/30 text-accent font-bold"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-between items-center mb-4">
              <div className={`text-xs font-bold ${rarityColors[selectedProject.rarity]} tracking-wider`}>
                {selectedProject.rarity.toUpperCase()} ITEM
              </div>
              <div className={`text-xs font-mono font-bold px-2 py-0.5 border ${state.projectsInteracted.includes(selectedProject.id) ? "border-green-500/30 text-green-400 bg-green-500/5" : "border-accent/30 text-accent bg-accent/5"}`}>
                {state.projectsInteracted.includes(selectedProject.id) ? "✓ XP CLAIMED" : `+${selectedProject.xpReward} XP`}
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
              {selectedProject.tags.map((tag) => (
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
      )}
    </div>
  )
}
