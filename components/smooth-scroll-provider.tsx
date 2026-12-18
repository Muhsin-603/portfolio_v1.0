"use client"

import { ReactLenis } from "lenis/react"
import { useEffect, useState, type ReactNode } from "react"

interface SmoothScrollProviderProps {
  children: ReactNode
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const [enableLenis, setEnableLenis] = useState(false)

  useEffect(() => {
    const check = () => {
      const isDesktop = window.innerWidth >= 768
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches
      setEnableLenis(isDesktop && !isCoarsePointer)
    }
    check()
    window.addEventListener("resize", check, { passive: true })
    return () => window.removeEventListener("resize", check)
  }, [])

  if (!enableLenis) {
    return <>{children}</>
  }

  return <ReactLenis root>{children}</ReactLenis>
}
