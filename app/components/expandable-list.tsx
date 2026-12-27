"use client"

import posthog from "posthog-js"
import { Children, type ReactNode, useState } from "react"

type ExpandableListProps = {
  id: string
  initialCount: number
  itemName: string
  children: ReactNode
}

export default function ExpandableList({ id, initialCount, itemName, children }: ExpandableListProps) {
  const [showAll, setShowAll] = useState(false)
  const items = Children.toArray(children)
  const remaining = items.length - initialCount
  const listId = `${id}-list`

  return (
    <>
      <div className={listId} id={listId}>
        {showAll ? items : items.slice(0, initialCount)}
      </div>
      {remaining > 0 && (
        <button
          className="list-more"
          type="button"
          aria-expanded={showAll}
          aria-controls={listId}
          onClick={() => {
            posthog.capture("list_expansion_toggled", { list_name: id, expanded: !showAll })
            setShowAll(!showAll)
          }}
        >
          {showAll ? "Show less" : `Show ${remaining} more ${itemName}${remaining === 1 ? "" : "s"}`}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 2v12m-5-5 5 5 5-5" />
          </svg>
        </button>
      )}
    </>
  )
}
