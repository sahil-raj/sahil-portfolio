import "server-only"

import { logToPostHog } from "../../lib/posthog-logger"
import { getListeningData, SpotifyRateLimitError } from "../../lib/spotify/client"
import type { ListeningData } from "../../types/spotify"

export const dynamic = "force-dynamic"

// Collapse simultaneous visitor requests and briefly reuse only public track fields.
let snapshot: Promise<ListeningData | null> | undefined
let validUntil = 0
let retryAt = 0
let disconnectedLogged = false

// TODO: Add inbound rate limiting for /api/spotify at the Vercel firewall as traffic grows.
export async function GET() {
  const headers = new Headers({ "Cache-Control": "no-store" })
  if (Date.now() >= retryAt) {
    // Only the request that starts a refresh logs its outcome.
    const refreshing = !snapshot || Date.now() >= validUntil
    if (refreshing) {
      validUntil = Date.now() + 25_000
      snapshot = getListeningData()
    }
    try {
      const data = await snapshot
      if (!data) snapshot = undefined
      if (refreshing && data) {
        logToPostHog("INFO", "spotify snapshot refreshed", {
          now_playing: data.nowPlaying !== null,
          recent_count: data.recent.length,
        })
      } else if (refreshing && !disconnectedLogged) {
        disconnectedLogged = true
        logToPostHog("WARN", "spotify not connected")
      }
      return Response.json(data ?? { disconnected: true }, { headers })
    } catch (error) {
      snapshot = undefined
      const seconds = error instanceof SpotifyRateLimitError ? Math.max(30, error.retryAfter) : 30
      retryAt = Date.now() + seconds * 1000
      if (refreshing) {
        logToPostHog("WARN", "spotify snapshot refresh failed", {
          rate_limited: error instanceof SpotifyRateLimitError,
          retry_after_seconds: seconds,
        })
      }
    }
  }
  headers.set("Retry-After", String(Math.ceil((retryAt - Date.now()) / 1000)))
  return Response.json({ unavailable: true }, { status: 503, headers })
}
