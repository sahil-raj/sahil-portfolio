"use client"

import { useEffect, useState } from "react"

const firstName = <span lang="hi">साहील</span>
const lastName = <span lang="hi">राज</span>
const names = [
  <>Sahil Raj</>,
  <>{firstName} {lastName}</>,
  <>Sahil {lastName}</>,
  <>{firstName} Raj</>,
]

export default function RotatingName() {
  const [nameIndex, setNameIndex] = useState(0)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let interval: number

    function syncMotion() {
      window.clearInterval(interval)
      if (motion.matches) {
        setNameIndex(0)
        return
      }
      interval = window.setInterval(() => {
        setNameIndex((current) => (current + 1) % names.length)
      }, 3500)
    }

    syncMotion()
    motion.addEventListener("change", syncMotion)
    return () => {
      window.clearInterval(interval)
      motion.removeEventListener("change", syncMotion)
    }
  }, [])

  return (
    <span className="rotating-name" aria-hidden="true">
      {names.map((name, index) => (
        <span key={index} data-active={index === nameIndex}>{name}</span>
      ))}
    </span>
  )
}
