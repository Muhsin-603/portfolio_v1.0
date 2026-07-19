"use client"

import React, { useState } from "react"
import { Linkedin, Instagram, Github, Mail, Send, Check } from "lucide-react"

export function Footer() {
  const [emailAddress, setEmailAddress] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")

    if (!emailAddress) {
      setErrorMessage("Please enter an email address.")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(emailAddress)) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=muhsinpootheri@gmail.com&su=Inquiry%20from%20Portfolio&body=Hello,%20please%20get%20in%20touch%20with%20me%20regarding%20a%20project.%20My%20email%20is%20${encodeURIComponent(emailAddress)}.`
    window.open(gmailUrl, "_blank", "noopener,noreferrer")

    setIsSubmitted(true)
    setEmailAddress("")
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
              Whether you need a developer to write clean, performant logic, design interactive systems, or build state-of-the-art web platforms, I am ready to join your team. Enter your email address below to get in touch.
            </p>
            {isSubmitted ? (
              <div className="flex items-center gap-3 bg-accent/10 border border-accent/30 rounded p-4 text-accent text-sm animate-pulse">
                <Check className="w-5 h-5" />
                <span>Thank you Your email was submitted successfully. I will get in touch with you soon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(event) => setEmailAddress(event.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-background/50 border border-foreground/20 rounded px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                  />
                  <button
                    type="submit"
                    className="bg-accent border border-foreground/20 text-secondary font-bold px-5 py-2.5 rounded flex items-center justify-center gap-2 hover:scale-105 hover-glow transition-all duration-300 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Email</span>
                  </button>
                </div>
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
