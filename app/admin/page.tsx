"use client"

import { useEffect, useState, type FormEvent } from "react"
import type { Session } from "@supabase/supabase-js"
import { getSupabaseClient, type PortfolioSection } from "@/lib/supabase"
import { DEFAULT_PORTFOLIO_SECTIONS } from "@/lib/portfolio-defaults"

interface EditableCharStat {
  label: string
  value: string
  description: string
}

interface EditableSkill {
  name: string
  level: string
  maxLevel: string
}

interface EditableTrait {
  icon: string
  name: string
}

interface EditableStory {
  id: string
  title: string
  genre: string
  year: string
  coverUrl: string
  pdfUrl: string
  summary: string
}

interface EditableProject {
  id: string
  title: string
  category: string
  role: string
  year: string
  status: string
  rarity: string
  xpReward: string
  image: string
  description: string
  backstory: string
  tagsText: string
  projectUrl: string
  sourceUrl: string
}

interface EditableMilestone {
  id: string
  year: string
  title: string
  description: string
  type: string
}

interface EditableFaction {
  id: string
  name: string
  alliance: string
  rank: string
  members: string
  standing: string
  color: string
  description: string
}

interface EditableLore {
  id: string
  x: string
  y: string
  content: string
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : value == null ? fallback : String(value)
}

function asNumberString(value: unknown, fallback = "0"): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return value.trim()
  }
  return fallback
}

function parseNumber(value: string, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

async function compressImageForUpload(file: File, maxDimension: number): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file
  }

  try {
    const bitmapUrl = URL.createObjectURL(file)
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error("Image decode failed"))
      element.src = bitmapUrl
    })
    URL.revokeObjectURL(bitmapUrl)

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
    const targetWidth = Math.max(1, Math.round(img.width * scale))
    const targetHeight = Math.max(1, Math.round(img.height * scale))

    const canvas = document.createElement("canvas")
    canvas.width = targetWidth
    canvas.height = targetHeight
    const ctx = canvas.getContext("2d")
    if (!ctx) return file

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/webp", 0.82),
    )

    if (!blob || blob.size >= file.size) return file
    const webpName = file.name.replace(/\.[^.]+$/, "") + ".webp"
    return new File([blob], webpName, { type: "image/webp" })
  } catch {
    return file
  }
}

export default function AdminPage() {
  const supabase = getSupabaseClient()
  const [session, setSession] = useState<Session | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState("")

  const [sections, setSections] = useState<PortfolioSection[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [label, setLabel] = useState("")
  const [sortOrder, setSortOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [statusMessage, setStatusMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  const [spawnName, setSpawnName] = useState("")
  const [spawnRole, setSpawnRole] = useState("")
  const [spawnTagline, setSpawnTagline] = useState("")
  const [spawnSubTagline, setSpawnSubTagline] = useState("")
  const [spawnImageUrl, setSpawnImageUrl] = useState("")
  const [spawnSecondImageUrl, setSpawnSecondImageUrl] = useState("")
  const [spawnExtraCollageUrls, setSpawnExtraCollageUrls] = useState<string[]>([])

  const [statsPortraitUrl, setStatsPortraitUrl] = useState("")
  const [statsBackstory, setStatsBackstory] = useState("")
  const [charStatsList, setCharStatsList] = useState<EditableCharStat[]>([])
  const [skillsList, setSkillsList] = useState<EditableSkill[]>([])
  const [traitsList, setTraitsList] = useState<EditableTrait[]>([])
  const [storiesList, setStoriesList] = useState<EditableStory[]>([])

  const [projectsList, setProjectsList] = useState<EditableProject[]>([])
  const [milestonesList, setMilestonesList] = useState<EditableMilestone[]>([])
  const [factionsList, setFactionsList] = useState<EditableFaction[]>([])
  const [loreList, setLoreList] = useState<EditableLore[]>([])

  const [rawContentObject, setRawContentObject] = useState<Record<string, unknown>>({})
  const [showRawJson, setShowRawJson] = useState(false)
  const [rawJsonText, setRawJsonText] = useState("{}")

  const [newId, setNewId] = useState("")
  const [newLabel, setNewLabel] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthChecked(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [supabase])

  const hydrateFormFromContent = (rawContent: unknown) => {
    const content = asRecord(rawContent)
    setRawContentObject(content)
    setRawJsonText(JSON.stringify(content, null, 2))
    setShowRawJson(false)

    setSpawnImageUrl(asString(content.image || content.portraitUrl, "/images/Potrait-1.jpeg"))

    setSpawnName(asString(content.name))
    setSpawnRole(asString(content.role))
    setSpawnTagline(asString(content.tagline))
    setSpawnSubTagline(asString(content.subTagline))
    setSpawnImageUrl(asString(content.portraitUrl || content.image, "/images/Potrait-1.jpeg"))
    setSpawnSecondImageUrl(asString(content.portraitUrl2, "/images/Potrait-1.jpeg"))
    const rawCollage = Array.isArray(content.collageUrls) ? content.collageUrls : []
    setSpawnExtraCollageUrls(
      rawCollage.filter((entry): entry is string => typeof entry === "string"),
    )

    setStatsPortraitUrl(asString(content.portraitUrl))
    setStatsBackstory(asString(content.backstory))

    const rawStories = Array.isArray(content.stories) ? content.stories : []
    setStoriesList(
      rawStories.map((item, index) => {
        const record = asRecord(item)
        return {
          id: asString(record.id, `story-${index + 1}`),
          title: asString(record.title),
          genre: asString(record.genre, "Short Story"),
          year: asString(record.year),
          coverUrl: asString(record.coverUrl),
          pdfUrl: asString(record.pdfUrl),
          summary: asString(record.summary),
        }
      }),
    )

    const rawStats = Array.isArray(content.stats) ? content.stats : []
    setCharStatsList(
      rawStats.map((item) => {
        const record = asRecord(item)
        return {
          label: asString(record.label || record.name),
          value: asString(record.value),
          description: asString(record.description),
        }
      }),
    )

    const rawSkills = Array.isArray(content.skills) ? content.skills : []
    setSkillsList(
      rawSkills.map((item) => {
        if (typeof item === "string") {
          return { name: item === "[object Object]" ? "" : item, level: "50", maxLevel: "100" }
        }
        const record = asRecord(item)
        return {
          name: asString(record.name),
          level: asNumberString(record.level, "50"),
          maxLevel: asNumberString(record.maxLevel, "100"),
        }
      }),
    )

    const rawTraits = Array.isArray(content.traits) ? content.traits : []
    setTraitsList(
      rawTraits.map((item) => {
        if (typeof item === "string") {
          return { icon: "✦", name: item === "[object Object]" ? "" : item }
        }
        const record = asRecord(item)
        return {
          icon: asString(record.icon, "✦"),
          name: asString(record.name),
        }
      }),
    )

    const rawProjects = Array.isArray(content.projects) ? content.projects : []
    setProjectsList(
      rawProjects.map((item, index) => {
        const record = asRecord(item)
        return {
          id: asString(record.id, `project-${index + 1}`),
          title: asString(record.title),
          category: asString(record.category),
          role: asString(record.role),
          year: asString(record.year),
          status: asString(record.status, "completed"),
          rarity: asString(record.rarity, "common"),
          xpReward: asNumberString(record.xpReward, "10"),
          image: asString(record.image),
          description: asString(record.description),
          backstory: asString(record.backstory),
          tagsText: Array.isArray(record.tags) ? record.tags.map((tag) => asString(tag)).join(", ") : "",
          projectUrl: asString(record.projectUrl),
          sourceUrl: asString(record.sourceUrl),
        }
      }),
    )

    const rawMilestones = Array.isArray(content.milestones) ? content.milestones : []
    setMilestonesList(
      rawMilestones.map((item, index) => {
        const record = asRecord(item)
        return {
          id: asString(record.id, `milestone-${index + 1}`),
          year: asString(record.year),
          title: asString(record.title),
          description: asString(record.description),
          type: asString(record.type, "personal"),
        }
      }),
    )

    const rawFactions = Array.isArray(content.factions) ? content.factions : []
    setFactionsList(
      rawFactions.map((item, index) => {
        const record = asRecord(item)
        return {
          id: asString(record.id, `faction-${index + 1}`),
          name: asString(record.name),
          alliance: asString(record.alliance),
          rank: asString(record.rank),
          members: asString(record.members),
          standing: asNumberString(record.standing, "75"),
          color: asString(record.color, "border-accent text-accent bg-accent/5"),
          description: asString(record.description),
        }
      }),
    )

    const rawLore = Array.isArray(content.floatingLore) ? content.floatingLore : []
    setLoreList(
      rawLore.map((item, index) => {
        const record = asRecord(item)
        return {
          id: asString(record.id, `puzzle_lore_${index + 1}`),
          x: asNumberString(record.x, "20"),
          y: asNumberString(record.y, "20"),
          content: asString(record.content),
        }
      }),
    )
  }

  const buildContentPayload = (sectionId: string): { payload?: Record<string, unknown>; error?: string } => {
    if (showRawJson) {
      try {
        const parsed = JSON.parse(rawJsonText)
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return { error: "Content must be a JSON object." }
        }
        return { payload: parsed as Record<string, unknown> }
      } catch {
        return { error: "Invalid JSON in content." }
      }
    }

    const base = { ...rawContentObject }

    if (sectionId === "spawn") {
      return {
        payload: {
          ...base,
          name: spawnName,
          role: spawnRole,
          tagline: spawnTagline,
          subTagline: spawnSubTagline,
          portraitUrl: spawnImageUrl,
          portraitUrl2: spawnSecondImageUrl.trim() || "/images/Potrait-1.jpeg",
          collageUrls: spawnExtraCollageUrls.map((url) => url.trim()).filter(Boolean),
        },
      }
    }
    if (sectionId === "stories") {
      return {
        payload: {
          ...base,
          title: asString(base.title, label.trim() || "Stories"),
          description: asString(base.description),
          stories: storiesList.map((story, index) => ({
            id: story.id.trim() || `story-${index + 1}`,
            title: story.title,
            genre: story.genre,
            year: story.year,
            coverUrl: story.coverUrl,
            pdfUrl: story.pdfUrl,
            summary: story.summary,
          })),
        },
      }
    }

    if (sectionId === "stats") {
      return {
        payload: {
          ...base,
          portraitUrl: statsPortraitUrl,
          backstory: statsBackstory,
          stats: charStatsList.map((stat) => ({
            label: stat.label,
            value: stat.value,
            description: stat.description,
          })),
          skills: skillsList.map((skill) => ({
            name: skill.name,
            level: parseNumber(skill.level, 0),
            maxLevel: Math.max(1, parseNumber(skill.maxLevel, 100)),
          })),
          traits: traitsList.map((trait) => ({
            icon: trait.icon || "✦",
            name: trait.name,
          })),
        },
      }
    }

    if (sectionId === "inventory") {
      return {
        payload: {
          ...base,
          projects: projectsList.map((project, index) => ({
            id: project.id.trim() || `project-${index + 1}`,
            title: project.title,
            category: project.category,
            role: project.role,
            year: project.year,
            status: project.status || "completed",
            rarity: project.rarity || "common",
            xpReward: parseNumber(project.xpReward, 10),
            image: project.image,
            description: project.description,
            backstory: project.backstory,
            tags: project.tagsText
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
            projectUrl: project.projectUrl,
            sourceUrl: project.sourceUrl,
          })),
        },
      }
    }

    if (sectionId === "journey") {
      return {
        payload: {
          ...base,
          milestones: milestonesList.map((milestone, index) => ({
            id: milestone.id.trim() || `milestone-${index + 1}`,
            year: milestone.year,
            title: milestone.title,
            description: milestone.description,
            type: milestone.type || "personal",
          })),
        },
      }
    }

    if (sectionId === "factions") {
      return {
        payload: {
          ...base,
          factions: factionsList.map((faction, index) => ({
            id: faction.id.trim() || `faction-${index + 1}`,
            name: faction.name,
            alliance: faction.alliance,
            rank: faction.rank,
            members: faction.members,
            standing: Math.min(100, Math.max(0, parseNumber(faction.standing, 0))),
            color: faction.color || "border-accent text-accent bg-accent/5",
            description: faction.description,
          })),
        },
      }
    }

    if (sectionId === "puzzle") {
      return {
        payload: {
          ...base,
          floatingLore: loreList.map((lore, index) => ({
            id: lore.id.trim() || `puzzle_lore_${index + 1}`,
            x: parseNumber(lore.x, 20),
            y: parseNumber(lore.y, 20),
            content: lore.content,
          })),
        },
      }
    }

    return {
      payload: {
        ...base,
        title: asString(base.title, label.trim() || sectionId),
        description: asString(base.description),
        items: Array.isArray(base.items) ? base.items : [],
      },
    }
  }

  const STORAGE_BUCKET = "portfolio-media"

  const extractStorageObjectPath = (urlOrPath: string): string | null => {
    const trimmed = urlOrPath.trim()
    if (!trimmed) return null

    const publicMarker = `/storage/v1/object/public/${STORAGE_BUCKET}/`
    const markerIndex = trimmed.indexOf(publicMarker)
    if (markerIndex !== -1) {
      return decodeURIComponent(trimmed.slice(markerIndex + publicMarker.length).split("?")[0])
    }

    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
      return trimmed
    }

    return null
  }

  const uploadImageFile = async (file: File, folder: string): Promise<string | null> => {
    if (!supabase) return null
    setErrorMessage("")
    setStatusMessage("")

    const maxDim = folder === "spawn" ? 900 : 1200
    const processedFile = await compressImageForUpload(file, maxDim)
    const safeName = processedFile.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-")
    const objectPath = `${folder}/${Date.now()}-${safeName}`

    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(objectPath, processedFile, {
      upsert: false,
    })

    if (error) {
      setErrorMessage(`Upload failed: ${error.message}`)
      return null
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath)
    setStatusMessage(`Uploaded ${processedFile.name}. Click Save Section to apply.`)
    return data.publicUrl
  }

  const deleteImageByUrl = async (currentUrl: string, onCleared: () => void) => {
    if (!supabase) return
    setErrorMessage("")
    setStatusMessage("")

    const objectPath = extractStorageObjectPath(currentUrl)
    if (objectPath) {
      const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([objectPath])
      if (error) {
        setErrorMessage(`Delete failed: ${error.message}`)
        return
      }
      setStatusMessage("Deleted image from storage. Click Save Section to persist.")
    } else if (currentUrl.trim()) {
      setStatusMessage("Cleared image reference. Click Save Section to persist.")
    }

    onCleared()
  }

  const loadSections = async (preferredId?: string) => {
    if (!supabase) return
    setErrorMessage("")

    const seedRows = DEFAULT_PORTFOLIO_SECTIONS.map((section) => ({
      id: section.id,
      label: section.label,
      sort_order: section.sort_order,
      is_active: section.is_active,
      content: section.content,
      updated_at: new Date().toISOString(),
    }))

    const { error: seedError } = await supabase
      .from("portfolio_sections")
      .upsert(seedRows, { onConflict: "id", ignoreDuplicates: true })

    if (seedError) {
      setErrorMessage(seedError.message)
      return
    }

    const { data, error } = await supabase
      .from("portfolio_sections")
      .select("id, label, content, sort_order, is_active, updated_at")
      .order("sort_order", { ascending: true })

    if (error) {
      setErrorMessage(error.message)
      return
    }

    const rows = (data ?? []) as PortfolioSection[]
    setSections(rows)
    const target = rows.find((row) => row.id === (preferredId ?? selectedId)) ?? rows[0]
    if (target) {
      selectSection(target)
    }
  }

  useEffect(() => {
    if (session) {
      loadSections()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session])

  const selectSection = (section: PortfolioSection) => {
    setSelectedId(section.id)
    setLabel(section.label)
    setSortOrder(section.sort_order)
    setIsActive(section.is_active)
    hydrateFormFromContent(section.content)
    setStatusMessage("")
    setErrorMessage("")
  }

  const handleResetToDefault = () => {
    if (!selectedId) return
    const fallbackSection = DEFAULT_PORTFOLIO_SECTIONS.find((section) => section.id === selectedId)
    if (!fallbackSection) return
    hydrateFormFromContent(fallbackSection.content)
    setStatusMessage("Loaded default values into form. Click Save Section to persist.")
    setErrorMessage("")
  }

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setAuthError("")

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setAuthError(error.message)
    }
  }

  const handleSave = async () => {
    if (!supabase || !selectedId) return
    setStatusMessage("")
    setErrorMessage("")

    const { payload, error: buildError } = buildContentPayload(selectedId)
    if (buildError || !payload) {
      setErrorMessage(buildError ?? "Unable to prepare section content.")
      return
    }

    const { error } = await supabase.from("portfolio_sections").upsert({
      id: selectedId,
      label: label.trim() || selectedId,
      sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
      is_active: isActive,
      content: payload,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setStatusMessage("Saved.")
    await loadSections(selectedId)
  }

  const handleAddSection = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setErrorMessage("")
    setStatusMessage("")

    const slug = newId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_")
    if (!slug) {
      setErrorMessage("Section ID is required.")
      return
    }

    const starterContent = {
      title: newLabel.trim() || slug,
      description: "",
      items: [],
    }

    if (sections.some((section) => section.id === slug)) {
      setErrorMessage(`Section "${slug}" already exists.`)
      return
    }

    const STORAGE_BUCKET = "portfolio-media"

    const extractStorageObjectPath = (urlOrPath: string): string | null => {
      const trimmed = urlOrPath.trim()
      if (!trimmed) return null

      const publicMarker = `/storage/v1/object/public/${STORAGE_BUCKET}/`
      const markerIndex = trimmed.indexOf(publicMarker)
      if (markerIndex !== -1) {
        return decodeURIComponent(trimmed.slice(markerIndex + publicMarker.length).split("?")[0])
      }

      if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
        return trimmed
      }

      return null
    }

    const uploadImageFile = async (file: File, folder: string): Promise<string | null> => {
      if (!supabase) return null
      setErrorMessage("")
      setStatusMessage("")

      const maxDim = folder === "spawn" ? 900 : 1200
      const processedFile = await compressImageForUpload(file, maxDim)
      const safeName = processedFile.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-")
      const objectPath = `${folder}/${Date.now()}-${safeName}`

      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(objectPath, processedFile, {
        upsert: false,
      })

      if (error) {
        setErrorMessage(`Upload failed: ${error.message}`)
        return null
      }

      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath)
      setStatusMessage(`Uploaded ${processedFile.name}. Click Save Section to apply.`)
      return data.publicUrl
    }

    const deleteImageByUrl = async (currentUrl: string, onCleared: () => void) => {
      if (!supabase) return
      setErrorMessage("")
      setStatusMessage("")

      const objectPath = extractStorageObjectPath(currentUrl)
      if (objectPath) {
        const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([objectPath])
        if (error) {
          setErrorMessage(`Delete failed: ${error.message}`)
          return
        }
        setStatusMessage("Deleted image from storage. Click Save Section to persist.")
      } else if (currentUrl.trim()) {
        setStatusMessage("Cleared image reference. Click Save Section to persist.")
      }

      onCleared()
    }

    const nextSortOrder =
      sections.length > 0 ? Math.max(...sections.map((section) => section.sort_order)) + 1 : 0

    const { error } = await supabase.from("portfolio_sections").insert({
      id: slug,
      label: newLabel.trim() || slug,
      sort_order: nextSortOrder,
      is_active: true,
      content: starterContent,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setNewId("")
    setNewLabel("")
    setShowAddForm(false)
    setStatusMessage(`Created "${slug}".`)
    await loadSections(slug)
  }

  if (!supabase) {
    return (
      <main className="min-h-screen bg-secondary text-foreground flex items-center justify-center p-6">
        <div className="max-w-md w-full border-2 border-accent p-6 rounded-lg space-y-3">
          <h1 className="text-xl font-bold text-accent">Supabase Not Configured</h1>
          <p className="text-sm text-foreground/80">
            Add <code className="text-accent">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-accent">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>.
          </p>
        </div>
      </main>
    )
  }

  if (!authChecked) {
    return (
      <main className="min-h-screen bg-secondary text-foreground flex items-center justify-center p-6">
        <p className="text-sm text-foreground/60">Checking session...</p>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-secondary text-foreground flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="max-w-sm w-full border-2 border-accent p-6 rounded-lg space-y-4">
          <h1 className="text-2xl font-bold text-accent">ADMIN LOGIN</h1>
          <div>
            <label className="block text-xs text-foreground/70 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-background/40 border border-accent/40 focus:border-accent rounded px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-foreground/70 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full bg-background/40 border border-accent/40 focus:border-accent rounded px-3 py-2 text-sm outline-none"
            />
          </div>
          {authError && <p className="text-red-400 text-xs">{authError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 bg-accent text-secondary font-bold rounded hover:bg-accent/90 transition-colors"
          >
            SIGN IN
          </button>
        </form>
      </main>
    )
  }

  const inputClass = "w-full bg-background/40 border border-accent/40 focus:border-accent rounded px-3 py-2 text-sm outline-none"
  const smallInputClass = "w-full bg-background/40 border border-accent/30 focus:border-accent rounded px-2.5 py-1.5 text-xs outline-none"
  const hasDefault = DEFAULT_PORTFOLIO_SECTIONS.some((section) => section.id === selectedId)

  return (
    <main className="min-h-screen bg-secondary text-foreground p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-accent/30 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-accent">PORTFOLIO ADMIN</h1>
            <p className="text-xs text-foreground/60">{session.user.email}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-4 py-2 border border-accent text-accent text-sm rounded hover:bg-accent/10"
            >
              + Add Section
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="px-4 py-2 border border-foreground/30 text-foreground/70 text-sm rounded hover:border-foreground"
            >
              Sign Out
            </button>
          </div>
        </header>

        {showAddForm && (
          <form onSubmit={handleAddSection} className="border border-accent/40 p-4 rounded-lg flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs text-foreground/70 mb-1">Section ID (slug)</label>
              <input
                type="text"
                value={newId}
                onChange={(event) => setNewId(event.target.value)}
                placeholder="e.g. awards"
                className="bg-background/40 border border-accent/40 rounded px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-foreground/70 mb-1">Label</label>
              <input
                type="text"
                value={newLabel}
                onChange={(event) => setNewLabel(event.target.value)}
                placeholder="e.g. Awards"
                className="bg-background/40 border border-accent/40 rounded px-3 py-2 text-sm outline-none"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-accent text-secondary font-bold text-sm rounded">
              Create
            </button>
          </form>
        )}

        {errorMessage && (
          <div className="border border-red-500/50 bg-red-500/10 text-red-400 text-xs px-4 py-3 rounded-lg">
            {errorMessage}
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <aside className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => selectSection(section)}
                className={`w-full text-left px-3 py-2.5 rounded border text-sm transition-colors ${selectedId === section.id
                  ? "border-accent bg-accent/20 text-foreground"
                  : "border-foreground/15 text-foreground/70 hover:border-accent/50"
                  }`}
              >
                <div className="font-bold">{section.label}</div>
                <div className="text-xs text-foreground/50">
                  {section.id} • #{section.sort_order} {!section.is_active ? "• hidden" : ""}
                </div>
              </button>
            ))}
            {sections.length === 0 && (
              <p className="text-xs text-foreground/50">No sections yet. Click + Add Section or seed the database.</p>
            )}
          </aside>

          <section className="md:col-span-3 border border-accent/30 rounded-lg p-5 space-y-5">
            {selectedId ? (
              <>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-foreground/70 mb-1">Label</label>
                    <input
                      type="text"
                      value={label}
                      onChange={(event) => setLabel(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-foreground/70 mb-1">Sort Order</label>
                    <input
                      type="number"
                      value={sortOrder}
                      onChange={(event) => {
                        const nextOrder = Number(event.target.value)
                        setSortOrder(Number.isFinite(nextOrder) ? nextOrder : 0)
                      }}
                      className={inputClass}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(event) => setIsActive(event.target.checked)}
                    />
                    Active on portfolio
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-accent/15 pt-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent">
                    {showRawJson ? "Raw JSON Editor" : `Section Fields (${selectedId})`}
                  </span>
                  <div className="flex gap-2">
                    {hasDefault && (
                      <button
                        type="button"
                        onClick={handleResetToDefault}
                        className="text-xs px-3 py-1 border border-accent/40 rounded text-accent hover:bg-accent/10"
                      >
                        Reset to Defaults
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!showRawJson) {
                          const built = buildContentPayload(selectedId)
                          if (built.payload) {
                            setRawJsonText(JSON.stringify(built.payload, null, 2))
                          }
                        }
                        setShowRawJson((prev) => !prev)
                      }}
                      className="text-xs px-3 py-1 border border-accent/40 rounded text-foreground/80 hover:border-accent"
                    >
                      {showRawJson ? "Switch to Form Boxes" : "Edit Raw JSON"}
                    </button>
                  </div>
                </div>

                {showRawJson ? (
                  <div>
                    <label className="block text-xs text-foreground/70 mb-1">Content (JSON)</label>
                    <textarea
                      value={rawJsonText}
                      onChange={(event) => setRawJsonText(event.target.value)}
                      rows={16}
                      className="w-full bg-background/40 border border-accent/40 rounded p-3 text-xs font-mono outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-5">
                    {selectedId === "spawn" && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Name</label>
                          <input
                            type="text"
                            value={spawnName}
                            onChange={(event) => setSpawnName(event.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Role</label>
                          <input
                            type="text"
                            value={spawnRole}
                            onChange={(event) => setSpawnRole(event.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-foreground/70 mb-1">Tagline</label>
                          <textarea
                            value={spawnTagline}
                            onChange={(event) => setSpawnTagline(event.target.value)}
                            rows={2}
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-foreground/70 mb-1">Sub-Tagline</label>
                          <textarea
                            value={spawnSubTagline}
                            onChange={(event) => setSpawnSubTagline(event.target.value)}
                            rows={2}
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-2">
                          <label className="block text-xs text-foreground/70">Portrait / Avatar URL</label>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={spawnImageUrl}
                              onChange={(event) => setSpawnImageUrl(event.target.value)}
                              placeholder="/images/Potrait-1.jpeg or uploaded URL"
                              className={`${inputClass} flex-1 min-w-50`}
                            />
                            <label className="px-3 py-2 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (event) => {
                                  const file = event.target.files?.[0]
                                  event.target.value = ""
                                  if (!file) return
                                  const publicUrl = await uploadImageFile(file, "spawn")
                                  if (publicUrl) setSpawnImageUrl(publicUrl)
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => deleteImageByUrl(spawnImageUrl, () => setSpawnImageUrl(""))}
                              className="px-3 py-2 border border-red-400/50 rounded text-xs text-red-400 hover:bg-red-500/10"
                            >
                              Delete
                            </button>
                          </div>
                          {spawnImageUrl && (
                            <img
                              src={spawnImageUrl}
                              alt="Spawn preview"
                              className="w-16 h-16 object-cover rounded border border-accent/30 mt-1"
                            />
                          )}
                        </div>
                        <div className="sm:col-span-2 space-y-2">
                          <label className="block text-xs text-foreground/70">Second Portrait / Collage URL</label>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={spawnSecondImageUrl}
                              onChange={(event) => setSpawnSecondImageUrl(event.target.value)}
                              placeholder="/images/Potrait-1.jpeg or uploaded URL"
                              className={`${inputClass} flex-1 min-w-50`}
                            />
                            <label className="px-3 py-2 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (event) => {
                                  const file = event.target.files?.[0]
                                  event.target.value = ""
                                  if (!file) return
                                  const publicUrl = await uploadImageFile(file, "spawn")
                                  if (publicUrl) setSpawnSecondImageUrl(publicUrl)
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                deleteImageByUrl(spawnSecondImageUrl, () =>
                                  setSpawnSecondImageUrl("/images/Potrait-1.jpeg"),
                                )
                              }
                              className="px-3 py-2 border border-red-400/50 rounded text-xs text-red-400 hover:bg-red-500/10"
                            >
                              Delete
                            </button>
                          </div>
                          {spawnSecondImageUrl && (
                            <img
                              src={spawnSecondImageUrl}
                              alt="Spawn second collage preview"
                              className="w-16 h-16 object-cover rounded border border-accent/30 mt-1"
                            />
                          )}
                        </div>
                        <div className="sm:col-span-2 space-y-2 pt-2 border-t border-accent/20">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs text-foreground/70">Extra Collage Portraits</label>
                            <button
                              type="button"
                              onClick={() => setSpawnExtraCollageUrls((prev) => [...prev, ""])}
                              className="px-2.5 py-1 border border-accent/50 rounded text-xs text-accent hover:bg-accent/10"
                            >
                              + Add Photo
                            </button>
                          </div>
                          {spawnExtraCollageUrls.length === 0 && (
                            <p className="text-xs text-foreground/40">
                              Optional: add more portraits for tiles to randomly flip through.
                            </p>
                          )}
                          <div className="space-y-3">
                            {spawnExtraCollageUrls.map((url, idx) => (
                              <div key={idx} className="space-y-1.5 bg-background/40 p-2.5 rounded border border-accent/20">
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    value={url}
                                    onChange={(event) => {
                                      const value = event.target.value
                                      setSpawnExtraCollageUrls((prev) =>
                                        prev.map((item, i) => (i === idx ? value : item)),
                                      )
                                    }}
                                    placeholder="https://... or /images/..."
                                    className={`${inputClass} flex-1 min-w-50`}
                                  />
                                  <label className="px-3 py-2 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                                    Upload
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={async (event) => {
                                        const file = event.target.files?.[0]
                                        event.target.value = ""
                                        if (!file) return
                                        const publicUrl = await uploadImageFile(file, "spawn")
                                        if (publicUrl) {
                                          setSpawnExtraCollageUrls((prev) =>
                                            prev.map((item, i) => (i === idx ? publicUrl : item)),
                                          )
                                        }
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteImageByUrl(url, () =>
                                        setSpawnExtraCollageUrls((prev) => prev.filter((_, i) => i !== idx)),
                                      )
                                    }
                                    className="px-3 py-2 border border-red-400/50 rounded text-xs text-red-400 hover:bg-red-500/10"
                                  >
                                    Remove
                                  </button>
                                </div>
                                {url && (
                                  <img
                                    src={url}
                                    alt={`Collage preview ${idx + 1}`}
                                    className="w-14 h-14 object-cover rounded border border-accent/30"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedId === "stats" && (
                      <div className="space-y-5">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="sm:col-span-2 space-y-2">
                            <label className="block text-xs text-foreground/70">Portrait URL</label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={statsPortraitUrl}
                                onChange={(event) => setStatsPortraitUrl(event.target.value)}
                                placeholder="/images/Potrait-1.jpeg or uploaded URL"
                                className={`${inputClass} flex-1 min-w-50`}
                              />
                              <label className="px-3 py-2 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (event) => {
                                    const file = event.target.files?.[0]
                                    event.target.value = ""
                                    if (!file) return
                                    const publicUrl = await uploadImageFile(file, "stats")
                                    if (publicUrl) setStatsPortraitUrl(publicUrl)
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => deleteImageByUrl(statsPortraitUrl, () => setStatsPortraitUrl(""))}
                                className="px-3 py-2 border border-red-400/50 rounded text-xs text-red-400 hover:bg-red-500/10"
                              >
                                Delete
                              </button>
                            </div>
                            {statsPortraitUrl && (
                              <img
                                src={statsPortraitUrl}
                                alt="Portrait preview"
                                className="w-16 h-16 object-cover rounded border border-accent/30 mt-1"
                              />
                            )}
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs text-foreground/70 mb-1">Backstory</label>
                            <textarea
                              value={statsBackstory}
                              onChange={(event) => setStatsBackstory(event.target.value)}
                              rows={4}
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-foreground/80">Character Info Rows</span>
                            <button
                              type="button"
                              onClick={() =>
                                setCharStatsList((prev) => [
                                  ...prev,
                                  { label: "", value: "", description: "" },
                                ])
                              }
                              className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                            >
                              + Add Row
                            </button>
                          </div>
                          {charStatsList.map((stat, index) => (
                            <div key={index} className="border border-accent/25 rounded p-3 space-y-2 bg-background/20">
                              <div className="grid sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Label (e.g. CLASS)</label>
                                  <input
                                    type="text"
                                    value={stat.label}
                                    onChange={(event) =>
                                      setCharStatsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, label: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Value (e.g. Game Developer)</label>
                                  <input
                                    type="text"
                                    value={stat.value}
                                    onChange={(event) =>
                                      setCharStatsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, value: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Description</label>
                                <input
                                  type="text"
                                  value={stat.description}
                                  onChange={(event) =>
                                    setCharStatsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, description: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div className="text-right">
                                <button
                                  type="button"
                                  onClick={() => setCharStatsList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                  className="text-xs text-red-400 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-foreground/80">Skills</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSkillsList((prev) => [
                                  ...prev,
                                  { name: "", level: "50", maxLevel: "100" },
                                ])
                              }
                              className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                            >
                              + Add Skill
                            </button>
                          </div>
                          {skillsList.map((skill, index) => (
                            <div key={index} className="border border-accent/25 rounded p-3 bg-background/20 space-y-2">
                              <div className="grid sm:grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Skill Name</label>
                                  <input
                                    type="text"
                                    value={skill.name}
                                    onChange={(event) =>
                                      setSkillsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, name: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Level</label>
                                  <input
                                    type="number"
                                    value={skill.level}
                                    onChange={(event) =>
                                      setSkillsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, level: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Max Level</label>
                                  <input
                                    type="number"
                                    value={skill.maxLevel}
                                    onChange={(event) =>
                                      setSkillsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, maxLevel: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                              </div>
                              <div className="text-right">
                                <button
                                  type="button"
                                  onClick={() => setSkillsList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                  className="text-xs text-red-400 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-foreground/80">Traits</span>
                            <button
                              type="button"
                              onClick={() =>
                                setTraitsList((prev) => [
                                  ...prev,
                                  { icon: "✦", name: "" },
                                ])
                              }
                              className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                            >
                              + Add Trait
                            </button>
                          </div>
                          {traitsList.map((trait, index) => (
                            <div key={index} className="border border-accent/25 rounded p-3 bg-background/20 space-y-2">
                              <div className="grid sm:grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[11px] text-foreground/60 mb-1">Icon</label>
                                  <input
                                    type="text"
                                    value={trait.icon}
                                    onChange={(event) =>
                                      setTraitsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, icon: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] text-foreground/60 mb-1">Trait Name</label>
                                  <input
                                    type="text"
                                    value={trait.name}
                                    onChange={(event) =>
                                      setTraitsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, name: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={smallInputClass}
                                  />
                                </div>
                              </div>
                              <div className="text-right">
                                <button
                                  type="button"
                                  onClick={() => setTraitsList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                  className="text-xs text-red-400 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedId === "inventory" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground/80">Inventory Projects</span>
                          <button
                            type="button"
                            onClick={() =>
                              setProjectsList((prev) => [
                                ...prev,
                                {
                                  id: `project-${prev.length + 1}`,
                                  title: "",
                                  category: "",
                                  role: "",
                                  year: "",
                                  status: "completed",
                                  rarity: "common",
                                  xpReward: "15",
                                  image: "",
                                  description: "",
                                  backstory: "",
                                  tagsText: "",
                                  projectUrl: "",
                                  sourceUrl: "",
                                },
                              ])
                            }
                            className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                          >
                            + Add Project
                          </button>
                        </div>
                        {projectsList.map((project, index) => (
                          <div key={index} className="border border-accent/25 rounded p-3 space-y-2.5 bg-background/20">
                            <div className="grid sm:grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Title</label>
                                <input
                                  type="text"
                                  value={project.title}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, title: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  placeholder="e.g. Simple Snake Game"
                                  className={smallInputClass}
                                />
                              </div>
                              <div className="sm:col-span-2 space-y-1.5">
                                <label className="block text-[11px] text-foreground/60">Image URL</label>
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    value={project.image}
                                    onChange={(event) =>
                                      setProjectsList((prev) =>
                                        prev.map((item, itemIndex) =>
                                          itemIndex === index ? { ...item, image: event.target.value } : item,
                                        ),
                                      )
                                    }
                                    className={`${smallInputClass} flex-1 min-w-45`}
                                  />
                                  <label className="px-2.5 py-1.5 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                                    Upload
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={async (event) => {
                                        const file = event.target.files?.[0]
                                        event.target.value = ""
                                        if (!file) return
                                        const publicUrl = await uploadImageFile(file, "inventory")
                                        if (!publicUrl) return
                                        setProjectsList((prev) =>
                                          prev.map((item, itemIndex) =>
                                            itemIndex === index ? { ...item, image: publicUrl } : item,
                                          ),
                                        )
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteImageByUrl(project.image, () =>
                                        setProjectsList((prev) =>
                                          prev.map((item, itemIndex) =>
                                            itemIndex === index ? { ...item, image: "" } : item,
                                          ),
                                        ),
                                      )
                                    }
                                    className="px-2.5 py-1.5 border border-red-400/50 rounded text-xs text-red-400 hover:bg-red-500/10"
                                  >
                                    Delete
                                  </button>
                                </div>
                                {project.image && (
                                  <img
                                    src={project.image}
                                    alt={project.title || "Project preview"}
                                    className="h-14 w-24 object-cover rounded border border-accent/30"
                                  />
                                )}
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Category</label>
                                <input
                                  type="text"
                                  value={project.category}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, category: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Year</label>
                                <input
                                  type="text"
                                  value={project.year}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, year: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Role</label>
                                <input
                                  type="text"
                                  value={project.role}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, role: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Rarity</label>
                                <input
                                  type="text"
                                  value={project.rarity}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, rarity: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Status</label>
                                <input
                                  type="text"
                                  value={project.status}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, status: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">XP Reward</label>
                                <input
                                  type="number"
                                  value={project.xpReward}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, xpReward: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Tags (comma-separated)</label>
                                <input
                                  type="text"
                                  value={project.tagsText}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, tagsText: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Project URL</label>
                                <input
                                  type="text"
                                  value={project.projectUrl}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, projectUrl: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] text-foreground/60 mb-1">Source URL</label>
                                <input
                                  type="text"
                                  value={project.sourceUrl}
                                  onChange={(event) =>
                                    setProjectsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, sourceUrl: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Description</label>
                              <textarea
                                value={project.description}
                                onChange={(event) =>
                                  setProjectsList((prev) =>
                                    prev.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, description: event.target.value } : item,
                                    ),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Backstory & Key Features</label>
                              <textarea
                                value={project.backstory}
                                onChange={(event) =>
                                  setProjectsList((prev) =>
                                    prev.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, backstory: event.target.value } : item,
                                    ),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>
                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setProjectsList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                className="text-xs text-red-400 hover:underline"
                              >
                                Remove Project
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedId === "stories" && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Section Title</label>
                          <input
                            type="text"
                            value={asString(rawContentObject.title, label)}
                            onChange={(event) =>
                              setRawContentObject((prev) => ({ ...prev, title: event.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Description</label>
                          <textarea
                            value={asString(rawContentObject.description)}
                            onChange={(event) =>
                              setRawContentObject((prev) => ({ ...prev, description: event.target.value }))
                            }
                            rows={2}
                            className={inputClass}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground/80">Story Books</span>
                          <button
                            type="button"
                            onClick={() =>
                              setStoriesList((prev) => [
                                ...prev,
                                {
                                  id: `story-${prev.length + 1}`,
                                  title: "",
                                  genre: "Short Story",
                                  year: "",
                                  coverUrl: "",
                                  pdfUrl: "",
                                  summary: "",
                                },
                              ])
                            }
                            className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                          >
                            + Add Story
                          </button>
                        </div>

                        {storiesList.map((story, index) => (
                          <div key={index} className="border border-accent/25 rounded p-3 space-y-2.5 bg-background/20">
                            <div className="grid sm:grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Title</label>
                                <input
                                  type="text"
                                  value={story.title}
                                  onChange={(event) =>
                                    setStoriesList((prev) =>
                                      prev.map((item, idx) => (idx === index ? { ...item, title: event.target.value } : item)),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Genre</label>
                                <input
                                  type="text"
                                  value={story.genre}
                                  onChange={(event) =>
                                    setStoriesList((prev) =>
                                      prev.map((item, idx) => (idx === index ? { ...item, genre: event.target.value } : item)),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Year</label>
                                <input
                                  type="text"
                                  value={story.year}
                                  onChange={(event) =>
                                    setStoriesList((prev) =>
                                      prev.map((item, idx) => (idx === index ? { ...item, year: event.target.value } : item)),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] text-foreground/60">Cover Image URL</label>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={story.coverUrl}
                                  onChange={(event) =>
                                    setStoriesList((prev) =>
                                      prev.map((item, idx) => (idx === index ? { ...item, coverUrl: event.target.value } : item)),
                                    )
                                  }
                                  className={`${smallInputClass} flex-1 min-w-45`}
                                />
                                <label className="px-2.5 py-1.5 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                                  Upload Cover
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (event) => {
                                      const file = event.target.files?.[0]
                                      event.target.value = ""
                                      if (!file) return
                                      const url = await uploadImageFile(file, "stories/covers")
                                      if (url) {
                                        setStoriesList((prev) =>
                                          prev.map((item, idx) => (idx === index ? { ...item, coverUrl: url } : item)),
                                        )
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] text-foreground/60">PDF File URL</label>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={story.pdfUrl}
                                  onChange={(event) =>
                                    setStoriesList((prev) =>
                                      prev.map((item, idx) => (idx === index ? { ...item, pdfUrl: event.target.value } : item)),
                                    )
                                  }
                                  placeholder="https://.../story.pdf"
                                  className={`${smallInputClass} flex-1 min-w-45`}
                                />
                                <label className="px-2.5 py-1.5 border border-accent/50 rounded text-xs text-accent cursor-pointer hover:bg-accent/10">
                                  Upload PDF
                                  <input
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    className="hidden"
                                    onChange={async (event) => {
                                      const file = event.target.files?.[0]
                                      event.target.value = ""
                                      if (!file) return
                                      const url = await uploadImageFile(file, "stories/pdfs")
                                      if (url) {
                                        setStoriesList((prev) =>
                                          prev.map((item, idx) => (idx === index ? { ...item, pdfUrl: url } : item)),
                                        )
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Summary</label>
                              <textarea
                                value={story.summary}
                                onChange={(event) =>
                                  setStoriesList((prev) =>
                                    prev.map((item, idx) => (idx === index ? { ...item, summary: event.target.value } : item)),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>

                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setStoriesList((prev) => prev.filter((_, idx) => idx !== index))}
                                className="text-xs text-red-400 hover:underline"
                              >
                                Remove Story
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedId === "journey" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground/80">Journey Milestones</span>
                          <button
                            type="button"
                            onClick={() =>
                              setMilestonesList((prev) => [
                                ...prev,
                                {
                                  id: `milestone-${prev.length + 1}`,
                                  year: "",
                                  title: "",
                                  description: "",
                                  type: "personal",
                                },
                              ])
                            }
                            className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                          >
                            + Add Milestone
                          </button>
                        </div>
                        {milestonesList.map((milestone, index) => (
                          <div key={index} className="border border-accent/25 rounded p-3 space-y-2 bg-background/20">
                            <div className="grid sm:grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Year</label>
                                <input
                                  type="text"
                                  value={milestone.year}
                                  onChange={(event) =>
                                    setMilestonesList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, year: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Title</label>
                                <input
                                  type="text"
                                  value={milestone.title}
                                  onChange={(event) =>
                                    setMilestonesList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, title: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Type</label>
                                <input
                                  type="text"
                                  value={milestone.type}
                                  onChange={(event) =>
                                    setMilestonesList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, type: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Description</label>
                              <textarea
                                value={milestone.description}
                                onChange={(event) =>
                                  setMilestonesList((prev) =>
                                    prev.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, description: event.target.value } : item,
                                    ),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>
                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setMilestonesList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                className="text-xs text-red-400 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedId === "factions" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground/80">Factions</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFactionsList((prev) => [
                                ...prev,
                                {
                                  id: `faction-${prev.length + 1}`,
                                  name: "",
                                  alliance: "",
                                  rank: "",
                                  members: "",
                                  standing: "75",
                                  color: "border-accent text-accent bg-accent/5",
                                  description: "",
                                },
                              ])
                            }
                            className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                          >
                            + Add Faction
                          </button>
                        </div>
                        {factionsList.map((faction, index) => (
                          <div key={index} className="border border-accent/25 rounded p-3 space-y-2 bg-background/20">
                            <div className="grid sm:grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Name</label>
                                <input
                                  type="text"
                                  value={faction.name}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, name: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Alliance</label>
                                <input
                                  type="text"
                                  value={faction.alliance}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, alliance: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Rank</label>
                                <input
                                  type="text"
                                  value={faction.rank}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, rank: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Members / Size</label>
                                <input
                                  type="text"
                                  value={faction.members}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, members: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Standing (0-100)</label>
                                <input
                                  type="number"
                                  value={faction.standing}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, standing: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Border/Text Classes</label>
                                <input
                                  type="text"
                                  value={faction.color}
                                  onChange={(event) =>
                                    setFactionsList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, color: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Description</label>
                              <textarea
                                value={faction.description}
                                onChange={(event) =>
                                  setFactionsList((prev) =>
                                    prev.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, description: event.target.value } : item,
                                    ),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>
                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setFactionsList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                className="text-xs text-red-400 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedId === "puzzle" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground/80">Floating Lore Fragments</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLoreList((prev) => [
                                ...prev,
                                {
                                  id: `puzzle_lore_${prev.length + 1}`,
                                  x: "25",
                                  y: "25",
                                  content: "",
                                },
                              ])
                            }
                            className="text-xs px-2.5 py-1 border border-accent/50 rounded text-accent"
                          >
                            + Add Fragment
                          </button>
                        </div>
                        {loreList.map((lore, index) => (
                          <div key={index} className="border border-accent/25 rounded p-3 space-y-2 bg-background/20">
                            <div className="grid sm:grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">ID</label>
                                <input
                                  type="text"
                                  value={lore.id}
                                  onChange={(event) =>
                                    setLoreList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, id: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">X (%)</label>
                                <input
                                  type="number"
                                  value={lore.x}
                                  onChange={(event) =>
                                    setLoreList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, x: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-foreground/60 mb-1">Y (%)</label>
                                <input
                                  type="number"
                                  value={lore.y}
                                  onChange={(event) =>
                                    setLoreList((prev) =>
                                      prev.map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, y: event.target.value } : item,
                                      ),
                                    )
                                  }
                                  className={smallInputClass}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] text-foreground/60 mb-1">Lore Text</label>
                              <textarea
                                value={lore.content}
                                onChange={(event) =>
                                  setLoreList((prev) =>
                                    prev.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, content: event.target.value } : item,
                                    ),
                                  )
                                }
                                rows={2}
                                className={smallInputClass}
                              />
                            </div>
                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setLoreList((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                                className="text-xs text-red-400 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!["spawn", "stats", "inventory", "stories", "journey", "factions", "puzzle"].includes(selectedId) && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Section Title</label>
                          <input
                            type="text"
                            value={asString(rawContentObject.title, label)}
                            onChange={(event) =>
                              setRawContentObject((prev) => ({ ...prev, title: event.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-foreground/70 mb-1">Description</label>
                          <textarea
                            value={asString(rawContentObject.description)}
                            onChange={(event) =>
                              setRawContentObject((prev) => ({ ...prev, description: event.target.value }))
                            }
                            rows={3}
                            className={inputClass}
                          />
                        </div>
                        <p className="text-xs text-foreground/50">
                          Use &ldquo;Edit Raw JSON&rdquo; above to edit custom nested <code>items</code> arrays.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-5 py-2 bg-accent text-secondary font-bold text-sm rounded hover:bg-accent/90"
                  >
                    Save Section
                  </button>
                  {statusMessage && <span className="text-green-400 text-xs">{statusMessage}</span>}
                  {errorMessage && <span className="text-red-400 text-xs">{errorMessage}</span>}
                </div>
              </>
            ) : (
              <p className="text-sm text-foreground/60">Select a section to edit.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}