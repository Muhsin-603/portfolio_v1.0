"use client"

import React, { useState } from "react"
import { BookOpen, X } from "lucide-react"

interface ShortStory {
  id: string
  title: string
  tag: string
  readTime: string
  summary: string
  body: string[]
}

const SHORT_STORIES: ShortStory[] = [
  {
    id: "first-light",
    title: "Your Story Title Here",
    tag: "Drama",
    readTime: "4 min read",
    summary: "A short one- or two-line hook introducing the premise of the story.",
    body: [
      "First paragraph of your short story goes here.",
      "Second paragraph of your short story goes here.",
    ],
  },
]

export function StorySection() {
  const [selectedStory, setSelectedStory] = useState<ShortStory | null>(null)

  return (
    <section id="stories" className="w-full py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-wide text-foreground text-gradient">
            STORIES
          </h2>
          <p className="text-foreground/70 text-sm mt-2 max-w-2xl">
            Short fiction and narrative pieces written by me.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SHORT_STORIES.map((story) => (
            <article
              key={story.id}
              onClick={() => setSelectedStory(story)}
              className="bg-card border border-accent/20 rounded-lg p-6 shadow-lg hover:border-accent/50 hover-glow transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-accent font-mono mb-3">
                  <span>{story.tag}</span>
                  <span>{story.readTime}</span>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">
                  {story.title}
                </h3>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  {story.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-accent pt-2">
                <BookOpen className="w-4 h-4" />
                <span>Read Story</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedStory && (
        <div
          onClick={() => setSelectedStory(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="bg-card border border-accent/30 rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setSelectedStory(null)}
              aria-label="Close story reader"
              className="absolute top-4 right-4 text-foreground/60 hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 text-xs text-accent font-mono mb-2">
              <span>{selectedStory.tag}</span>
              <span>•</span>
              <span>{selectedStory.readTime}</span>
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-6">
              {selectedStory.title}
            </h3>

            <div className="space-y-4 text-foreground/85 text-sm sm:text-base leading-relaxed">
              {selectedStory.body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}