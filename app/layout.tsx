import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { GameProvider } from "@/lib/game-context"
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: "Muhsin P - Portfolio Quest",
  description: "A game developer's portfolio - an interactive journey through projects, skills, and achievements",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

// THEME CONFIGURATION TOGGLE
// Options: "creative" | "timeless" | "urban"
const ACTIVE_THEME: "creative" | "timeless" | "urban" = "creative"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const themeClass = ACTIVE_THEME === "creative" ? "" : `theme-${ACTIVE_THEME}`
  return (
    <html lang="en" className={themeClass}>
      <body className="font-display antialiased">
        <SmoothScrollProvider>
          <GameProvider>{children}</GameProvider>
        </SmoothScrollProvider>
        <Analytics />
      </body>
    </html>
  )
}
