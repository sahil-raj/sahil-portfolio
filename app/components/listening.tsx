"use client"

import Image from "next/image"
import posthog from "posthog-js"
import { useEffect, useState } from "react"
import type { ListeningData, Song } from "../types/spotify"
import Arrow from "./arrow"
import ExpandableList from "./expandable-list"

function Track({ song, source }: { song: Song; source: "now_playing" | "recently_played" }) {
  return (
    <a
      className="track"
      href={song.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        posthog.capture("track_opened", { source, track_title: song.title, track_artist: song.artist })
      }
    >
      {song.cover && (
        <Image src={song.cover} width={44} height={44} alt="" unoptimized referrerPolicy="no-referrer" />
      )}
      <span className="track-info">
        <span className="track-title">{song.title}</span>
        <span className="track-artist">{song.artist}</span>
      </span>
      <Arrow />
    </a>
  )
}

export default function Listening() {
  const [activity, setActivity] = useState<ListeningData | null>(null)
  const [message, setMessage] = useState("Loading listening activity…")

  useEffect(() => {
    let timer: number
    let controller: AbortController

    async function update() {
      window.clearTimeout(timer)
      controller?.abort()
      if (document.hidden) return
      controller = new AbortController()
      const { signal } = controller
      let delay = 30_000
      try {
        const response = await fetch("/api/spotify", { signal, cache: "no-store" })
        if (!response.ok) {
          delay = Math.max(delay, Number(response.headers.get("Retry-After")) * 1000)
          throw new Error("Spotify unavailable")
        }
        const data = await response.json()
        if (signal.aborted) return
        if (data.disconnected) {
          setActivity(null)
          setMessage("Spotify isn’t connected yet.")
          return
        }
        setActivity(data)
        setMessage("No recent listening activity.")
      } catch {
        if (signal.aborted) return
        setActivity(null)
        setMessage("Listening activity is temporarily unavailable.")
      }
      timer = window.setTimeout(update, delay)
    }

    update()
    document.addEventListener("visibilitychange", update)
    return () => {
      window.clearTimeout(timer)
      controller?.abort()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  return (
    <section id="listening" aria-labelledby="listening-heading">
      <div className="listening-heading">
        <h2 id="listening-heading">
          <span aria-hidden="true">01 /</span> Listening
        </h2>
        <Image className="spotify-black" src="/logos/spotify-black.svg" width={76} height={21} alt="Spotify" loading="eager" />
        <Image className="spotify-white" src="/logos/spotify-white.svg" width={76} height={21} alt="Spotify" loading="eager" />
      </div>
      {activity?.nowPlaying && (
        <div className="now-playing">
          <h3>
            Now playing
            <span className="equalizer" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
          </h3>
          <Track song={activity.nowPlaying} source="now_playing" />
        </div>
      )}
      {activity && activity.recent.length > 0 && (
        <>
          <h3>Recently played</h3>
          <ExpandableList id="track" initialCount={1} itemName="track">
            {activity.recent.map((track, index) => (
              <Track key={`${index}:${track.url}`} song={track} source="recently_played" />
            ))}
          </ExpandableList>
        </>
      )}
      {!activity?.nowPlaying && !activity?.recent.length && (
        <p className="listening-status" role="status">{message}</p>
      )}
    </section>
  )
}
