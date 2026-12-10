"use client"

import React, { useState } from "react"
import { Linkedin, Instagram, Github, Mail, Send, Check } from "lucide-react"

export function Footer() {
  const [senderName, setSenderName] = useState("")
  const [emailAddress, setEmailAddress] = useState("")
  const [messageText, setMessageText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")

    const trimmedName = senderName.trim()
    const trimmedEmail = emailAddress.trim()
    const trimmedMessage = messageText.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMessage("Please enter your name, email address, and message.")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setErrorMessage(typeof data?.error === "string" ? data.error : "Unable to send your message.")
        return
      }

      setIsSubmitted(true)
      setSenderName("")
      setEmailAddress("")
      setMessageText("")
    } catch {
      setErrorMessage("Network error while sending your message. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="w-full bg-black/25 border-t border-accent/20 backdrop-blur-sm pt-16 pb-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
        <div className="w-full md:w-1/2 flex flex-col gap-6">
          <div className="bg-card border border-accent/20 rounded-lg p-8 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-xl pointer-events-none" />
            <h3 className="text-xl font-bold tracking-wide text-foreground text-gradient mb-3">
              HIRE ME
            </h3>
            <p className="text-foreground/70 text-sm leading-relaxed mb-6">
              Whether you need a developer to write clean, performant logic, design interactive systems, or build state-of-the-art web platforms, I am ready to join your team. Send a message below and I will get back to you.
            </p>
            {isSubmitted ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 bg-accent/10 border border-accent/30 rounded p-4 text-accent text-sm">
                  <Check className="w-5 h-5 shrink-0" />
                  <span>Thank you! Your message has been saved and an automated confirmation email was sent.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="text-xs text-accent hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={senderName}
                    onChange={(event) => setSenderName(event.target.value)}
                    placeholder="Your name"
                    disabled={isSubmitting}
                    className="flex-1 bg-background/50 border border-foreground/20 rounded px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
                  />
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(event) => setEmailAddress(event.target.value)}
                    placeholder="Your email address"
                    disabled={isSubmitting}
                    className="flex-1 bg-background/50 border border-foreground/20 rounded px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
                  />
                </div>
                <textarea
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  placeholder="Write your message..."
                  rows={3}
                  disabled={isSubmitting}
                  className="w-full bg-background/50 border border-foreground/20 rounded px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-accent transition-colors disabled:opacity-60 resize-y"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-accent border border-foreground/20 text-secondary font-bold px-5 py-2.5 rounded flex items-center justify-center gap-2 hover:scale-[1.02] hover-glow transition-all duration-300 whitespace-nowrap disabled:opacity-60 disabled:hover:scale-100"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                </button>
                {errorMessage && <p className="text-red-400 text-xs mt-1">{errorMessage}</p>}
              </form>
            )}
          </div>
        </div>

        <div className="w-full md:w-1/2 flex flex-col justify-center items-center md:items-end gap-6 text-center md:text-right">
          <div>
            <h4 className="text-lg font-bold text-foreground tracking-wide mb-2">MUHSIN P</h4>
            <p className="text-foreground/60 text-sm">Game and Web Developer</p>
            <p className="text-accent text-sm mt-1">muhsinpootheri@gmail.com</p>
          </div>

          <div className="flex gap-4">
            <a
              href="https://github.com/Muhsin-603"
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 bg-card border border-accent/20 rounded-full flex items-center justify-center hover:scale-110 hover-glow transition-all duration-300 text-foreground/80 hover:text-accent"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://www.linkedin.com/in/muhsin-p-603p/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 bg-card border border-accent/20 rounded-full flex items-center justify-center hover:scale-110 hover-glow transition-all duration-300 text-foreground/80 hover:text-accent"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="https://www.instagram.com/muhsin_603"
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 bg-card border border-accent/20 rounded-full flex items-center justify-center hover:scale-110 hover-glow transition-all duration-300 text-foreground/80 hover:text-accent"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href="mailto:muhsinpootheri@gmail.com"
              className="w-12 h-12 bg-card border border-accent/20 rounded-full flex items-center justify-center hover:scale-110 hover-glow transition-all duration-300 text-foreground/80 hover:text-accent"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>

          <div className="text-foreground/40 text-xs mt-6">
            <p>© {new Date().getFullYear()} Muhsin P. All rights reserved.</p>
            <p className="mt-1 font-mono">v2.10.0</p>
          </div>
        </div>
      </div>
    </footer>
  )
}