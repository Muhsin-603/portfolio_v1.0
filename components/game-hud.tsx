"use client"

import { useGame } from "@/lib/game-context"
import { useState } from "react"

interface GameHUDProps {
  isHidden: boolean
}

export function GameHUD({ isHidden }: GameHUDProps) {
  const { state, resetGame } = useGame()
  const [showAchievements, setShowAchievements] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  if (!state.gameStarted) return null

  const experienceToNextLevel = state.level * 100 - (state.experience % 100)
  const experienceProgress = ((state.experience % 100) / 100) * 100

  const unlockedAchievements = state.achievements.filter((achievement) => achievement.unlocked).length
  const totalAchievements = state.achievements.length

  const handleReset = () => {
    resetGame()
    setShowResetConfirm(false)
    setShowAchievements(false)
    window.location.reload()
  }

  return (
    <>
      <div className={`fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-card via-card/98 to-card/95 border-b-[0.5px] border-accent/30 shadow-[0_4px_30px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.02)] backdrop-blur-md transition-transform duration-300 ${
        isHidden ? "-translate-y-full" : "translate-y-0"
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-2 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-6">
          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-none bg-accent flex items-center justify-center text-card text-base md:text-lg font-bold border-[0.5px] border-accent/40 shadow-[0_0_12px_rgba(255,111,97,0.3)]">
                {state.level}
              </div>
              <div>
                <p className="text-foreground text-sm font-bold tracking-wide">{state.playerName}</p>
                <p className="text-foreground/50 text-xs font-mono uppercase tracking-wider">Level {state.level} Explorer</p>
              </div>
            </div>

            <div className="flex md:hidden items-center gap-4">
              <div className="text-right">
                <p className="text-accent font-bold text-lg">{state.totalPoints}</p>
                <p className="text-foreground/50 text-[10px] uppercase tracking-wider font-mono">Points</p>
              </div>
              <button
                onClick={() => setShowAchievements(!showAchievements)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/15 border border-accent/30 rounded-none font-mono"
              >
                <span className="text-base">🏆</span>
                <span className="text-foreground text-xs font-semibold">
                  {unlockedAchievements}/{totalAchievements}
                </span>
              </button>
            </div>
          </div>

          <div className="w-full md:flex-1 md:max-w-sm">
            <div className="flex justify-between text-[10px] md:text-xs text-foreground/50 mb-1 font-mono uppercase tracking-wider">
              <span>EXP</span>
              <span>
                {experienceToNextLevel} to level {state.level + 1}
              </span>
            </div>
            <div className="h-3 rpg-progress-bg overflow-hidden">
              <div
                className="h-full rpg-progress-fill transition-all duration-500"
                style={{ width: `${experienceProgress}%` }}
              />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-accent font-bold text-xl">{state.totalPoints}</p>
              <p className="text-foreground/50 text-xs uppercase tracking-wider font-mono">Total Points</p>
            </div>
            <button
              onClick={() => setShowAchievements(!showAchievements)}
              className="flex items-center gap-2 px-4 py-2 bg-accent/15 border-[0.5px] border-accent/30 rounded-none hover:bg-accent/25 hover:border-accent/50 transition-all duration-300 hover:scale-105 font-mono tracking-wider"
            >
              <span className="text-xl">🏆</span>
              <span className="text-foreground text-sm font-semibold">
                {unlockedAchievements}/{totalAchievements}
              </span>
            </button>
          </div>
        </div>
      </div>

      {showAchievements && (
        <div className="fixed top-28 md:top-20 right-4 left-4 sm:left-auto z-50 w-auto sm:w-96 max-h-[65vh] md:max-h-[75vh] border-[0.5px] border-accent/30 rpg-panel shadow-[0_12px_40px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col">
          <div className="bg-accent/10 px-6 py-4 border-b border-accent/20 flex justify-between items-center shrink-0">
            <h3 className="text-foreground font-bold text-base tracking-widest uppercase">ACHIEVEMENTS</h3>
            <button
              onClick={() => setShowAchievements(false)}
              className="text-foreground/50 hover:text-foreground text-2xl transition-colors font-mono"
            >
              ×
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {state.achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-4 rounded-none mb-3 transition-all duration-300 ${achievement.unlocked
                  ? "bg-accent/10 border-[0.5px] border-accent/40 shadow-[inset_0_0_8px_rgba(255,111,97,0.05)] hover:border-accent"
                  : "bg-card/30 border border-foreground/5 opacity-45"
                  }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{achievement.icon}</span>
                  <div className="flex-1">
                    <p className="text-foreground font-bold text-sm">{achievement.title}</p>
                    <p className="text-foreground/50 text-xs mt-1 leading-normal">{achievement.description}</p>
                  </div>
                  <span className={`text-sm font-bold font-mono ${achievement.unlocked ? "text-accent" : "text-foreground/30"}`}>
                    +{achievement.points}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-accent/10 bg-card/20 shrink-0">
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full py-2 text-xs font-mono tracking-widest uppercase text-foreground/40 hover:text-red-400/80 transition-colors"
              >
                Reset Progress
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded hover:bg-red-500/20 transition-colors text-xs font-mono uppercase tracking-wider"
                >
                  Confirm Reset
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2 bg-card border border-accent/25 text-foreground/70 rounded hover:bg-card/85 transition-colors text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
