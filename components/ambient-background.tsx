"use client"

import { useEffect, useRef } from "react"

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
      willReadFrequently: false,
    })
    if (!context) return

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"

    let animationFrameId: number
    let width = window.innerWidth
    let height = window.innerHeight

    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.scale(dpr, dpr)

    const colors = ["#FF6F61", "#FFB84D", "#92A8D1", "#88B04B"]
    const spriteCache: Record<string, HTMLCanvasElement> = {}

    const getSprite = (color: string, shapeType: number) => {
      const key = `${color}-${shapeType}`
      if (spriteCache[key]) return spriteCache[key]

      const size = 64
      const center = size / 2
      const drawSize = 28

      const offscreenCanvas = document.createElement("canvas")
      offscreenCanvas.width = size
      offscreenCanvas.height = size
      const offscreenContext = offscreenCanvas.getContext("2d")

      if (offscreenContext) {
        offscreenContext.shadowColor = "rgba(0, 0, 0, 0.12)"
        offscreenContext.shadowBlur = 8
        offscreenContext.shadowOffsetX = 1.5
        offscreenContext.shadowOffsetY = 1.5
        offscreenContext.fillStyle = color

        offscreenContext.translate(center, center)
        offscreenContext.beginPath()

        if (shapeType === 0) {
          offscreenContext.arc(0, 0, drawSize / 2, 0, Math.PI * 2)
        } else if (shapeType === 1) {
          offscreenContext.rect(-drawSize / 2, -drawSize / 2, drawSize, drawSize)
        } else if (shapeType === 2) {
          offscreenContext.moveTo(0, -drawSize / 2)
          offscreenContext.lineTo(drawSize / 2, drawSize / 2)
          offscreenContext.lineTo(-drawSize / 2, drawSize / 2)
          offscreenContext.closePath()
        }

        offscreenContext.fill()
      }

      spriteCache[key] = offscreenCanvas
      return offscreenCanvas
    }

    interface Particle {
      x: number
      y: number
      visualSize: number
      vx: number
      vy: number
      color: string
      rotation: number
      rotationSpeed: number
      type: number
      depth: number
      opacity: number
      sprite: HTMLCanvasElement
    }

    const particles: Particle[] = []
    const particleCount = 65
    const gravity = -0.05
    const friction = 0.97
    const interactionRadius = 160

    const initParticle = (particle: Partial<Particle> = {}, randomY = false): Particle => {
      const color = colors[Math.floor(Math.random() * colors.length)]
      const type = Math.floor(Math.random() * 3)
      return {
        x: particle.x ?? Math.random() * width,
        y: particle.y ?? (randomY ? Math.random() * height : height + 50),
        visualSize: Math.random() * 12 + 6,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5 - Math.random() * 0.4,
        color,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.03,
        type,
        depth: Math.random() * 0.7 + 0.5,
        opacity: Math.random() * 0.35 + 0.25,
        sprite: getSprite(color, type),
      }
    }

    for (let index = 0; index < particleCount; index++) {
      particles.push(initParticle({}, true))
    }

    let mouseX = -1000
    let mouseY = -1000

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = event.clientX
      mouseY = event.clientY
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        mouseX = event.touches[0].clientX
        mouseY = event.touches[0].clientY
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("touchmove", handleTouchMove)

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const currentDpr = window.devicePixelRatio || 1
      canvas.width = width * currentDpr
      canvas.height = height * currentDpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.scale(currentDpr, currentDpr)
    }

    window.addEventListener("resize", handleResize)

    const animate = () => {
      context.clearRect(0, 0, width, height)

      for (let index = 0; index < particles.length; index++) {
        const particle = particles[index]

        particle.vy += gravity * 0.04 * particle.depth
        particle.x += particle.vx * particle.depth
        particle.y += particle.vy * particle.depth
        particle.rotation += particle.rotationSpeed

        const dx = particle.x - mouseX
        const dy = particle.y - mouseY
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < interactionRadius) {
          const force = (interactionRadius - distance) / interactionRadius
          const angle = Math.atan2(dy, dx)
          const push = force * 2.5

          particle.vx += Math.cos(angle) * push
          particle.vy += Math.sin(angle) * push
        }

        particle.vx *= friction
        particle.vy *= friction

        if (particle.x < -50) {
          particle.x = width + 50
        } else if (particle.x > width + 50) {
          particle.x = -50
        }

        if (particle.y < -60) {
          const reinitialized = initParticle({ x: Math.random() * width, y: height + 50 }, false)
          Object.assign(particle, reinitialized)
        }

        context.save()
        context.translate(particle.x, particle.y)
        context.rotate(particle.rotation)
        context.globalAlpha = particle.opacity

        const scaleFactor = (particle.visualSize * particle.depth) / 28
        const renderSize = 64 * scaleFactor

        context.drawImage(particle.sprite, -renderSize / 2, -renderSize / 2, renderSize, renderSize)
        context.restore()
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden rounded-none select-none">
      <svg className="absolute inset-0 w-full h-full opacity-[0.022] mix-blend-overlay">
        <filter id="rpgNoiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#rpgNoiseFilter)" />
      </svg>

      <div className="absolute inset-0 bg-radial-vignette opacity-80" />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full mix-blend-screen" />

      <svg className="absolute top-12 left-12 w-24 h-24 text-accent/5" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
        <circle cx="50" cy="50" r="40" />
        <path d="M 50 10 L 50 90 M 10 50 L 90 50" />
        <path d="M 22 22 L 78 78 M 22 78 L 78 22" />
        <circle cx="50" cy="50" r="20" strokeDasharray="3,3" />
        <polygon points="50,15 54,35 74,35 58,47 64,67 50,55 36,67 42,47 26,35 46,35" />
      </svg>

      <svg className="absolute bottom-12 right-12 w-32 h-32 text-accent/4" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
        <circle cx="50" cy="50" r="45" strokeDasharray="6,4" />
        <polygon points="50,5 95,50 50,95 5,50" />
        <polygon points="50,20 80,50 50,80 20,50" />
        <line x1="50" y1="5" x2="50" y2="95" />
        <line x1="5" y1="50" x2="95" y2="50" />
      </svg>

      <svg className="absolute top-1/3 right-16 w-16 h-16 text-uncommon/4" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
        <polygon points="50,10 90,50 50,90 10,50" strokeDasharray="2,2" />
        <circle cx="50" cy="50" r="25" />
        <line x1="25" y1="25" x2="75" y2="75" />
        <line x1="25" y1="75" x2="75" y2="25" />
      </svg>

      <svg className="absolute bottom-1/3 left-16 w-20 h-20 text-rare/4" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.75">
        <circle cx="50" cy="50" r="30" />
        <circle cx="50" cy="50" r="15" />
        <path d="M 50 5 L 95 50 L 50 95 L 5 50 Z" />
        <path d="M 30 50 A 20 20 0 0 1 70 50" />
        <path d="M 30 50 A 20 20 0 0 0 70 50" />
      </svg>
    </div>
  )
}
