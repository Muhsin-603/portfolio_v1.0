"use client"

import React, { useEffect, useRef, useState } from "react"
import HTMLFlipBook from "react-pageflip"
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react"
import type { PortfolioSection } from "@/lib/supabase"

export interface StoryBook {
  id: string
  title: string
  genre: string
  year: string
  coverUrl: string
  pdfUrl: string
  summary: string
}

function parseStoryBooks(section?: PortfolioSection): StoryBook[] {
  const raw = section?.content?.stories
  if (!Array.isArray(raw)) return []

  return raw
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object")
    .map((entry, index) => ({
      id: typeof entry.id === "string" && entry.id.trim() ? entry.id : `story-${index + 1}`,
      title: typeof entry.title === "string" && entry.title.trim() ? entry.title : "Untitled Story",
      genre: typeof entry.genre === "string" && entry.genre.trim() ? entry.genre : "Short Story",
      year: typeof entry.year === "string" ? entry.year : "",
      coverUrl: typeof entry.coverUrl === "string" ? entry.coverUrl : "",
      pdfUrl: typeof entry.pdfUrl === "string" ? entry.pdfUrl : "",
      summary: typeof entry.summary === "string" ? entry.summary : "",
    }))
}

export function StorySection({ section }: { section?: PortfolioSection }) {
  const books = parseStoryBooks(section)
  const [activeBook, setActiveBook] = useState<StoryBook | null>(null)
  const [pages, setPages] = useState<string[]>([])
  const [loadingPdf, setLoadingPdf] = useState(false)
  const [pdfError, setPdfError] = useState("")
  const [pageIndex, setPageIndex] = useState(0)
  // shortcut: react-pageflip ref typing varies across versions; using any keeps the build unblocked
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookRef = useRef<any>(null)

  useEffect(() => {
    if (!activeBook?.pdfUrl) {
      setPages([])
      setPdfError("")
      return
    }

    let cancelled = false

    async function renderPdfPages() {
      setLoadingPdf(true)
      setPdfError("")
      setPages([])
      setPageIndex(0)

      try {
        const pdfjsLib = await import("pdfjs-dist")
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

        const loadingTask = pdfjsLib.getDocument({ url: activeBook!.pdfUrl })
        const pdfDoc = await loadingTask.promise
        const renderedPages: string[] = []

        for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
          if (cancelled) return
          const page = await pdfDoc.getPage(pageNumber)
          const viewport = page.getViewport({ scale: 2.5 })
          const canvas = document.createElement("canvas")
          const context = canvas.getContext("2d")
          if (!context) continue

          canvas.width = viewport.width
          canvas.height = viewport.height
          await page.render({ canvas, canvasContext: context, viewport }).promise
          renderedPages.push(canvas.toDataURL("image/jpeg", 0.88))
        }

        const coverPages = activeBook!.coverUrl ? [activeBook!.coverUrl] : []
        if (!cancelled) {
          setPages([...coverPages, ...renderedPages])
        }
      } catch {
        if (!cancelled) {
          setPdfError("Could not load this PDF flipbook.")
        }
      } finally {
        if (!cancelled) {
          setLoadingPdf(false)
        }
      }
    }

    renderPdfPages()

    return () => {
      cancelled = true
    }
  }, [activeBook])

  if (books.length === 0) {
    return null
  }

  const heading =
    typeof section?.content?.title === "string" && section.content.title.trim()
      ? section.content.title
      : section?.label || "STORIES"
  const subtitle =
    typeof section?.content?.description === "string" && section.content.description.trim()
      ? section.content.description
      : "Pick a book from the shelf to open the flipbook."

  return (
    <div className="min-h-[60vh] py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 bg-accent/30" />
          <h2 className="text-2xl sm:text-3xl text-foreground tracking-wider uppercase">{heading}</h2>
          <div className="h-px flex-1 bg-accent/30" />
        </div>
        <p className="text-center text-foreground/70 text-sm mb-10 max-w-2xl mx-auto">{subtitle}</p>

        {/* Library shelf grid */}
        <div className="flex flex-wrap justify-center gap-6">
          {books.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setActiveBook(book)}
              className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] group text-left bg-secondary/70 border border-accent/30 rounded-lg p-3 sm:p-4 hover:border-accent hover:bg-secondary/90 transition-colors duration-200 flex flex-col justify-between gap-2 sm:gap-3"
            >
              <div className="space-y-2 sm:space-y-3">
                <div className="w-full max-h-52 sm:max-h-none aspect-[4/5] sm:aspect-3/4 rounded bg-background/40 border border-accent/20 overflow-hidden flex items-center justify-center">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <span className="text-xs text-foreground/40 font-mono px-3 text-center">
                      {book.title}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-accent">
                  <span>{book.genre}</span>
                  <span>{book.year}</span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-foreground">{book.title}</h3>
                {book.summary && (
                  <p className="text-xs text-foreground/70 line-clamp-2 leading-relaxed">{book.summary}</p>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-accent pt-0.5 sm:pt-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Open Flipbook</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Flipbook reader overlay */}
      {activeBook && (
        <div
          data-lenis-prevent
          onClick={() => setActiveBook(null)}
          className="fixed inset-0 z-50 bg-secondary/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[92vw] bg-background/60 border border-accent/40 rounded-lg p-4 sm:p-6 space-y-4 relative"
          >
            <div className="flex items-center justify-between gap-4 border-b border-accent/20 pb-3">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-foreground">{activeBook.title}</h3>
                <p className="text-xs text-accent font-mono">
                  {activeBook.genre} {activeBook.year ? `• ${activeBook.year}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="Close flipbook"
                className="w-8 h-8 rounded border border-accent/40 flex items-center justify-center text-foreground hover:border-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingPdf && (
              <p className="text-center text-sm text-foreground/70 py-16">Rendering PDF pages...</p>
            )}

            {pdfError && (
              <p className="text-center text-sm text-red-400 py-12">{pdfError}</p>
            )}

            {!loadingPdf && !pdfError && pages.length > 0 && (() => {
              const isMobile = typeof window !== "undefined" && window.innerWidth < 768
              const pageWidth = isMobile ? 260 : 440
              const pageHeight = isMobile ? 360 : 600
              const isClosedCover = pageIndex === 0

              return (
                <>
                  <div className="w-full overflow-x-auto flex justify-center py-2">
                    <div
                      className="transition-transform duration-300 ease-out"
                      style={{
                        width: isMobile ? pageWidth : pageWidth * 2,
                        transform: !isMobile && isClosedCover ? `translateX(-${Math.round(pageWidth * 0.35)}px)` : "translateX(0px)",
                      }}
                    >
                      {/* @ts-expect-error react-pageflip props */}
                      <HTMLFlipBook
                        ref={bookRef}
                        width={pageWidth}
                        height={pageHeight}
                        size="fixed"
                        showCover={!isMobile}
                        useMouseEvents={false}
                        flippingTime={650}
                        onFlip={(event: { data: number }) => setPageIndex(event.data)}
                      >
                        {pages.map((src, index) => (
                          <div
                            key={index}
                            className="bg-white overflow-hidden border-r border-black/10"
                          >
                            <img
                              src={src}
                              alt={activeBook.coverUrl && index === 0 ? `${activeBook.title} Cover` : `Page ${index + 1}`}
                              className="w-full h-full object-contain select-none"
                            />
                          </div>
                        ))}
                      </HTMLFlipBook>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-4 pt-2">
                    <button
                      type="button"
                      disabled={pageIndex === 0}
                      onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
                      className="px-3 py-1.5 border border-accent/40 rounded text-xs flex items-center gap-1 hover:border-accent disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev
                    </button>
                    <span className="text-xs font-mono text-foreground/75">
                      Page {pageIndex + 1} / {pages.length}
                    </span>
                    <button
                      type="button"
                      disabled={pageIndex >= pages.length - 1}
                      onClick={() => bookRef.current?.pageFlip()?.flipNext()}
                      className="px-3 py-1.5 border border-accent/40 rounded text-xs flex items-center gap-1 hover:border-accent disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}