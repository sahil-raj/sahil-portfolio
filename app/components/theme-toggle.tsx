"use client"

import posthog from "posthog-js"
import { useEffect } from "react"

function updateBrowserColor() {
  const theme = document.documentElement.dataset.theme
  if (!theme) return

  const colors = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
  for (const color of colors) color.content = theme === "dark" ? "#111111" : "#fafafa"
}

export default function ThemeToggle() {
  useEffect(updateBrowserColor, [])

  function switchTheme() {
    const root = document.documentElement
    const isDark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches

    root.dataset.theme = isDark ? "light" : "dark"
    updateBrowserColor()
    posthog.capture("theme_toggled", { theme: root.dataset.theme })
    try {
      localStorage.setItem("theme", root.dataset.theme)
    } catch {
      // The toggle still works for this page when storage is disabled.
    }
  }

  return (
    <button className="theme-toggle" type="button" onClick={switchTheme}>
      <span className="moon">
        <span className="sr-only">Switch to dark theme</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.6 13.3A9 9 0 0 1 10.7 3.4a8.8 8.8 0 1 0 9.9 9.9Z" />
        </svg>
      </span>
      <span className="sun">
        <span className="sr-only">Switch to light theme</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
    </button>
  )
}
