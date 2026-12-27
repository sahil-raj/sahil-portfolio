"use client"

import { Children, type ReactNode, useState } from "react"

const INITIAL_EXPERIENCE_COUNT = 2

export default function ExperienceList({ children }: { children: ReactNode }) {
  const [showAll, setShowAll] = useState(false)
  const experiences = Children.toArray(children)
  const remaining = experiences.length - INITIAL_EXPERIENCE_COUNT

  return (
    <>
      <div className="experience-list" id="experience-list">
        {showAll ? experiences : experiences.slice(0, INITIAL_EXPERIENCE_COUNT)}
      </div>
      {remaining > 0 && (
        <button
          className="experience-more"
          type="button"
          aria-expanded={showAll}
          aria-controls="experience-list"
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? "Show less" : `Show ${remaining} more ${remaining === 1 ? "experience" : "experiences"}`}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 2v12m-5-5 5 5 5-5" />
          </svg>
        </button>
      )}
    </>
  )
}
