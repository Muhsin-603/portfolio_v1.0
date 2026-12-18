import type { PortfolioSection } from "./supabase"

export const defaultSpawnContent = {
  name: "Muhsin P",
  role: "GAME DEVELOPER",
  tagline: "Crafting immersive gaming experiences through code.",
  subTagline: "Explore the map to discover my journey, projects, and secrets hidden throughout this portfolio.",
  portraitUrl: "/images/Potrait-1.jpeg",
  portraitUrl2: "/images/Potrait-1.jpeg",
  collageUrls: [] as string[],
}

export const defaultStats = [
  { label: "CLASS", value: "Game Developer", description: "Primary specialization" },
  { label: "LEVEL", value: "1/2", description: "Years of experience" },
  { label: "GUILD", value: "None", description: "Current team/company" },
  { label: "REALM", value: "College of Engineering Vadakara", description: "Location" },
]

export const defaultSkills = [
  { name: "Unity", level: 20, maxLevel: 100 },
  { name: "Unreal Engine", level: 1, maxLevel: 100 },
  { name: "C#", level: 10, maxLevel: 100 },
  { name: "C++", level: 5, maxLevel: 100 },
  { name: "Web Development", level: 20, maxLevel: 100 },
  { name: "Web Games", level: 50, maxLevel: 100 },
  { name: "3D Modeling", level: 0, maxLevel: 100 },
]

export const defaultTraits = [
  { name: "Problem Solving", icon: "◆" },
  { name: "Creativity", icon: "◆" },
  { name: "Team Player", icon: "◆" },
  { name: "Quick Learner", icon: "◆" },
  { name: "Over Thinker", icon: "◆" },
]

export const defaultBackstory = `Curiosity is the thread that runs through everything I do.

I enjoy understanding how things work, whether that's a piece of software, a game mechanic, a design decision, or even the small details people rarely notice. That curiosity often turns into projects. Sometimes they're games, sometimes developer tools or web platforms. The technology changes, but the motivation I have rarely does. I like creating things that solve problems, spark curiosity, or simply make someone's experience a little better.

I'm drawn to both logic and creativity. I enjoy writing code just as much as thinking about design, storytelling, and the way people interact with what they use. To me, making things is fun.

I'm still exploring, still experimenting, and still finding better ways to build. Every project leaves me with more questions than answers, and yeah I think that's how it is.

It means there's always something new to learn, improve, and create.`

export const defaultProjects = [
  {
    id: "1",
    title: "Lullaby Down Below",
    category: "Game",
    description:
      "Lullaby Down Below is a handcrafted 2D adventure game built entirely in Java using a custom game engine. It blends atmospheric exploration, survival mechanics, and immersive gameplay while showcasing the foundations of engine development from the ground up.",
    backstory:
      "Lullaby Down Below - A handcrafted 2D adventure game built on a custom Java engine, featuring atmospheric exploration and survival-driven gameplay.",
    tags: ["Java", "Swing", "Custom Engine", "Game Dev"],
    status: "in-progress" as const,
    rarity: "legendary" as const,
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
    description:
      "Campus Vault reimagines academic certificate verification by using AI to analyze documents, predict activity points, and identify potential fraud, helping institutions reduce manual effort while ensuring transparency and academic integrity.",
    backstory:
      "Campus Vault - An AI-powered academic credential verification platform that automates certificate analysis, activity point evaluation, and fraud detection for KTU.",
    tags: ["React", "Vite", "Express.js", "MongoDB", "AI", "Gemini"],
    status: "in-progress" as const,
    rarity: "rare" as const,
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
    description:
      "A command-line Python application that extracts optimized WebP image frames from videos at configurable intervals, enabling efficient asset generation for multimedia and development workflows.",
    backstory:
      "Video Frame Extractor - A Python utility that converts videos into optimized WebP image sequences at configurable extraction intervals.",
    tags: ["Python", "FFmpeg", "WebP", "CLI"],
    status: "completed" as const,
    rarity: "uncommon" as const,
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
    description:
      "Developed a lightweight file sharing system using Flask that transforms any local directory into a secure web-based file manager. The application features password-hashed authentication, recursive folder uploads, file management, and cross-platform browser access while maintaining complete offline privacy.",
    backstory:
      "The Vault - A self-hosted local file exchange system that enables secure, cloud-free file sharing across trusted devices on a local network.",
    tags: ["Python", "Flask", "Web Share", "Security"],
    status: "completed" as const,
    rarity: "uncommon" as const,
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
    description:
      "Developed a Manifest V3 Chrome extension that automates AI image generation workflows through browser scripting, content injection, and background task orchestration. The extension supports prompt extraction from multiple document formats, batch processing, state persistence, and automated image scraping and bulk downloads.",
    backstory:
      "Image Generation Automator - A Chrome extension that automates batch AI image generation by processing prompt files and bulk-downloading generated images.",
    tags: ["JavaScript", "Chrome API", "AI Automation", "Manifest V3"],
    status: "in-progress" as const,
    rarity: "rare" as const,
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
    description:
      "A VS Code extension that automates code cleanup by removing comments, optimizing whitespace, and formatting source files while intelligently preserving URLs and string content.",
    backstory:
      "Code Sanitiser - A VS Code extension that intelligently cleans source code by removing comments, optimizing whitespace, and formatting files with a single command.",
    tags: ["TypeScript", "VS Code API", "Developer Tool"],
    status: "completed" as const,
    rarity: "epic" as const,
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
    description:
      "A full-stack image processing platform built with React, Express, TypeScript, and Pixi.js that converts uploaded images into interactive pixel-art previews with real-time rendering.",
    backstory:
      "Pixel Forge - A full-stack image processing application that transforms uploaded images into interactive pixel-art previews using React, Pixi.js, and TypeScript.",
    tags: ["React", "Pixi.js", "Express", "TypeScript"],
    status: "completed" as const,
    rarity: "common" as const,
    year: "2025",
    projectUrl: "https://github.com/Muhsin-603/pixel",
    sourceUrl: "https://github.com/Muhsin-603/pixel",
    role: "Solo Developer",
    xpReward: 5,
    image: "/images/pixel-forge.webp",
  },
]

export const defaultMilestones = [
  {
    id: "m_iedc_designer",
    year: "2024 - 2026",
    title: "Designer - IEDC CEV",
    description: "Designed marketing poster designs and creative UI/UX interfaces for campus startups.",
    type: "work" as const,
  },
  {
    id: "m1",
    year: "2025",
    title: "Stride Makethon",
    description: "It started as a simple product dev journey.",
    type: "achievement" as const,
  },
  {
    id: "m_hctmm_intern",
    year: "2025",
    title: "UX Designer Intern - HCTMM Medtech",
    description: "Designed accessible, user-centered wireframes and prototypes for medical solutions.",
    type: "work" as const,
  },
  {
    id: "m_ieee_vice",
    year: "2025 - 2026",
    title: "IEEE Computer Society Vice Chair",
    description: "Organized technical hackathons, workshops, and peer-to-peer knowledge-sharing sessions.",
    type: "work" as const,
  },
  {
    id: "m2",
    year: "2025",
    title: "Lullaby Down Below",
    description: "A 2D adventure game built on a custom Java engine - my first major game development milestone.",
    type: "achievement" as const,
  },
  {
    id: "m_communities",
    year: "2025 - Present",
    title: "Tech Community Guilds",
    description: "Joined TinkerHub CEV, FOSS Club, GDG Kozhikode, and Friends of Figma design community.",
    type: "personal" as const,
  },
  {
    id: "m_infineo",
    year: "2026 - Present",
    title: "Game Designer - Infineo",
    description: "Designing browser-based game prototypes blending storytelling, logic, and AI workflows.",
    type: "work" as const,
  },
  {
    id: "m_tinkerhub_lead",
    year: "2026 - Present",
    title: "Campus Lead - TinkerHub CEV",
    description: "Appointed as the TinkerHub Campus Lead; coordinating developer activities and mentoring students.",
    type: "work" as const,
  },
]

export const defaultFactions = [
  {
    id: "ieee",
    name: "IEEE Computer Society",
    alliance: "Technology & Leadership",
    rank: "Computer Society Vice Chair",
    description:
      "Led technical initiatives, planned workshops, coordinated hackathons, and supported members in developing technical and professional skills.",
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
    description:
      "Managing and conducting campus developer activities aligning with TinkerHub's vision, guiding and mentoring peers and students.",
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

export const defaultFloatingLore = [
  {
    id: "puzzle_lore_1",
    x: 10,
    y: 20,
    content: "In the realm of code, bugs are not errors—they are puzzles waiting to be solved.",
  },
  {
    id: "puzzle_lore_2",
    x: 85,
    y: 30,
    content: "The greatest games are born from the simplest ideas, nurtured with persistence.",
  },
  {
    id: "puzzle_lore_3",
    x: 15,
    y: 75,
    content: "Every pixel placed with intention. Every line of code a brushstroke on the digital canvas.",
  },
]

export const DEFAULT_PORTFOLIO_SECTIONS: PortfolioSection[] = [
  { id: "spawn", label: "Initial Spawn", sort_order: 0, is_active: true, content: defaultSpawnContent },
  {
    id: "stats",
    label: "Stats Chamber",
    sort_order: 1,
    is_active: true,
    content: {
      portraitUrl: "/images/Potrait-1.jpeg",
      stats: defaultStats,
      skills: defaultSkills,
      traits: defaultTraits,
      backstory: defaultBackstory,
    },
  },
  { id: "inventory", label: "Inventory", sort_order: 2, is_active: true, content: { projects: defaultProjects } },
  { id: "journey", label: "Journey Map", sort_order: 3, is_active: true, content: { milestones: defaultMilestones } },
  { id: "factions", label: "Factions", sort_order: 4, is_active: true, content: { factions: defaultFactions } },
  { id: "puzzle", label: "Puzzle Chamber", sort_order: 5, is_active: true, content: { floatingLore: defaultFloatingLore } },
]
