"use client"

import posthog from "posthog-js"
import type { ReactNode } from "react"

type NavigationLinkProps = {
  section: "home" | "listening" | "experience" | "contact"
  className?: string
  children: ReactNode
}

export default function NavigationLink({ section, className, children }: NavigationLinkProps) {
  return (
    <a
      className={className}
      href={`#${section}`}
      onClick={() => posthog.capture("navigation_clicked", { section })}
    >
      {children}
    </a>
  )
}
