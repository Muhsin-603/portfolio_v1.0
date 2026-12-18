"use client"

import { useState, useEffect, useRef } from "react"
import { GameStart } from "@/components/game-start"
import { KNOWN_SECTION_IDS, type PortfolioSection } from "@/lib/supabase"
import { GameHUD } from "@/components/game-hud"
import { GameNavigation } from "@/components/game-navigation"
import { NotificationToast } from "@/components/notification-toast"
import { SpawnSection } from "@/components/spawn-section"
import { StatsSection } from "@/components/stats-section"
import { InventorySection } from "@/components/inventory-section"
import { JourneySection } from "@/components/journey-section"
import { FactionsSection } from "@/components/factions-section"
import { PuzzleRoom } from "@/components/puzzle-room"
import { StorySection } from "@/components/story-section"
import { WorldMap } from "@/components/world-map"
import { useGame } from "@/lib/game-context"
import { useLenis } from "lenis/react"
import { Footer } from "@/components/footer"

function GenericSection({ section }: { section: PortfolioSection }) {
  const content =
    section.content && typeof section.content === "object" && !Array.isArray(section.content)
      ? section.content
      : {}
  const title = typeof content.title === "string" && content.title.trim() ? content.title : section.label
  const description = typeof content.description === "string" ? content.description : ""
  const items = Array.isArray(content.items) ? content.items : []

  return (
    <div className="min-h-[60vh] py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-3xl text-foreground tracking-wider uppercase">{title}</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        {description && <p className="text-center text-foreground/70 text-sm mb-8 max-w-2xl mx-auto">{description}</p>}
        {items.length > 0 && (
          <div className="flex flex-wrap justify-center gap-4">
            {items.map((item, index) => (
              <div key={index} className="w-full md:w-[calc(50%-0.5rem)] bg-secondary/50 border border-accent/30 p-5 rounded-lg">
                <pre className="text-foreground/80 text-xs whitespace-pre-wrap font-sans">
                  {typeof item === "string" ? item : JSON.stringify(item, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function GameContent({ initialSections }: { initialSections: PortfolioSection[] }) {
  const { state, incrementClick, visitArea } = useGame()
  const lenis = useLenis()
  const [currentSection, setCurrentSection] = useState("spawn")
  const [showMap, setShowMap] = useState(false)
  const [hideHud, setHideHud] = useState(false)
  const [remoteSections, setRemoteSections] = useState<PortfolioSection[]>(initialSections)
  const isHudHiddenRef = useRef(false)
  const lastScrollY = useRef(0)
  const isNavigatingRef = useRef(false)
  const navTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setRemoteSections(initialSections)
  }, [initialSections])

  useEffect(() => {
    if (!state.gameStarted) {
      setCurrentSection("spawn")
      setShowMap(false)
    }
  }, [state.gameStarted])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const activeElement = document.activeElement
      if (
        activeElement &&
        (activeElement.tagName === "INPUT" ||
          activeElement.tagName === "TEXTAREA" ||
          (activeElement as HTMLElement).isContentEditable)
      ) {
        return
      }

      if (event.key === "m" || event.key === "M") {
        if (state.gameStarted) {
          setShowMap((previousValue) => !previousValue)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [state.gameStarted])

  useEffect(() => {
    if (showMap) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [showMap])

  useEffect(() => {
    if (!lenis) return

    if (showMap) {
      lenis.stop()
    } else {
      lenis.start()
    }

    return () => {
      lenis.start()
    }
  }, [showMap, lenis])

  useEffect(() => {
    if (!state.gameStarted) {
      return
    }

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY)
      const delta = currentScrollY - lastScrollY.current
      let nextHideHud = isHudHiddenRef.current

      if (currentScrollY <= 40) {
        nextHideHud = false
        lastScrollY.current = currentScrollY
        if (!isNavigatingRef.current) {
          setCurrentSection((prev) => (prev === "spawn" ? prev : "spawn"))
        }
      } else if (delta > 8 && currentScrollY > 100) {
        nextHideHud = true
        lastScrollY.current = currentScrollY
      } else if (delta < -12) {
        nextHideHud = false
        lastScrollY.current = currentScrollY
      } else if (Math.abs(delta) > 4) {
        lastScrollY.current = currentScrollY
      }

      if (nextHideHud !== isHudHiddenRef.current) {
        isHudHiddenRef.current = nextHideHud
        setHideHud(nextHideHud)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [state.gameStarted])

  const activeSections: PortfolioSection[] =
    remoteSections.length > 0
      ? remoteSections
      : KNOWN_SECTION_IDS.map((id, index) => ({
        id,
        label: id,
        content: {},
        sort_order: index,
        is_active: true,
      }))

  useEffect(() => {
    if (!state.gameStarted) {
      return
    }

    const sections =
      remoteSections.length > 0
        ? remoteSections.map((section) => section.id)
        : [...KNOWN_SECTION_IDS]
    const observerOptions = {
      root: null,
      rootMargin: "-30% 0px -50% 0px",
      threshold: 0,
    }

    const intersecting = new Set<string>()
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          intersecting.add(entry.target.id)
        } else {
          intersecting.delete(entry.target.id)
        }
      })

      if (isNavigatingRef.current) return
      if (window.scrollY <= 40) {
        setCurrentSection("spawn")
        return
      }

      const activeId = sections.find((id) => intersecting.has(id))
      if (activeId) {
        setCurrentSection(activeId)
        visitArea(activeId)
      }
    }

    const observer = new IntersectionObserver(observerCallback, observerOptions)

    sections.forEach((id) => {
      const element = document.getElementById(id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      sections.forEach((id) => {
        const element = document.getElementById(id)
        if (element) {
          observer.unobserve(element)
        }
      })
    }
  }, [state.gameStarted, remoteSections])

  const handleNavigate = (section: string) => {
    incrementClick()
    visitArea(section)
    setCurrentSection(section)
    setShowMap(false)
    isNavigatingRef.current = true
    if (navTimerRef.current) window.clearTimeout(navTimerRef.current)
    navTimerRef.current = window.setTimeout(() => {
      isNavigatingRef.current = false
    }, 900)

    if (lenis) {
      lenis.start()
      lenis.scrollTo(`#${section}`, {
        offset: -80,
        onComplete: () => {
          isNavigatingRef.current = false
          if (navTimerRef.current) window.clearTimeout(navTimerRef.current)
        },
      })
    } else {
      const element = document.getElementById(section)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
    }
  }

  return (
    <main className="bg-background min-h-screen">
      <GameStart />
      <GameHUD isHidden={hideHud} />
      <GameNavigation
        currentSection={currentSection}
        onNavigate={handleNavigate}
        isHudHidden={hideHud}
        sections={activeSections}
      />
      <NotificationToast />

      {state.gameStarted && (
        <>
          <button
            onClick={() => {
              incrementClick()
              setShowMap(!showMap)
            }}
            className="fixed bottom-20 md:bottom-8 right-6 md:right-8 z-40 w-16 h-16 bg-accent border-2 border-foreground/20 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-lg shadow-accent/30 hover-glow group"
          >
            <span className="text-secondary text-2xl font-bold">{showMap ? "×" : "M"}</span>
            <span className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity text-foreground/70 text-xs whitespace-nowrap bg-secondary px-2 py-1 rounded">
              Press M
            </span>
          </button>

          {showMap && (
            <div data-lenis-prevent className="fixed inset-0 z-30 pt-28 md:pt-36 pb-20 md:pb-8 bg-secondary overflow-y-auto">
              <WorldMap currentSection={currentSection} onNavigate={handleNavigate} />
            </div>
          )}

          <div className="pt-28 md:pt-36 pb-0">
            {activeSections.map((section) => {
              const isActive = currentSection === section.id
              return (
                <section key={section.id} id={section.id} className="scroll-mt-24 md:scroll-mt-32">
                  {section.id === "spawn" && <SpawnSection isActive={isActive} data={section.content} />}
                  {section.id === "stats" && <StatsSection isActive={isActive} data={section.content} />}
                  {section.id === "inventory" && <InventorySection isActive={isActive} data={section.content} />}
                  {section.id === "stories" && <StorySection section={section} />}
                  {section.id === "journey" && <JourneySection isActive={isActive} data={section.content} />}
                  {section.id === "factions" && <FactionsSection isActive={isActive} data={section.content} />}
                  {section.id === "puzzle" && <PuzzleRoom isActive={isActive} data={section.content} />}
                  {!(KNOWN_SECTION_IDS as readonly string[]).includes(section.id) &&
                    section.id !== "stories" && <GenericSection section={section} />}
                </section>
              )
            })}
          </div>
          <Footer />
        </>
      )}
    </main>
  )
}