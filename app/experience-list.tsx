"use client";

import { Children, ReactNode, useState } from "react";

const INITIAL_EXPERIENCE_COUNT = 3;

export default function ExperienceList({ children }: { children: ReactNode }) {
  const [showAll, setShowAll] = useState(false);
  const experiences = Children.toArray(children);
  const visibleExperiences = showAll
    ? experiences
    : experiences.slice(0, INITIAL_EXPERIENCE_COUNT);

  return (
    <div className="experience-list" id="experience-list">
      {visibleExperiences}
      {experiences.length > INITIAL_EXPERIENCE_COUNT && (
        <button
          className="button experience-more"
          type="button"
          aria-expanded={showAll}
          aria-controls="experience-list"
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? "Show fewer" : "See more"}
        </button>
      )}
    </div>
  );
}
