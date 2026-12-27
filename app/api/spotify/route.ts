import "server-only"

import { getListeningData, SpotifyRateLimitError } from "../../lib/spotify/client"
import type { ListeningData } from "../../types/spotify"

export const dynamic = "force-dynamic"

// Collapse simultaneous visitor requests and briefly reuse only public track fields.
let snapshot: Promise<ListeningData | null> | undefined
let validUntil = 0
let retryAt = 0

// TODO: Add inbound rate limiting for /api/spotify at the Vercel firewall as traffic grows.
export async function GET() {
  const headers = new Headers({ "Cache-Control": "no-store" })
  if (Date.now() >= retryAt) {
    if (!snapshot || Date.now() >= validUntil) {
      validUntil = Date.now() + 25_000
      snapshot = getListeningData()
    }
    try {
      const data = await snapshot
      if (!data) snapshot = undefined
      return Response.json(data ?? { disconnected: true }, { headers })
    } catch (error) {
      snapshot = undefined
      const seconds = error instanceof SpotifyRateLimitError ? Math.max(30, error.retryAfter) : 30
      retryAt = Date.now() + seconds * 1000
    }
  }
  headers.set("Retry-After", String(Math.ceil((retryAt - Date.now()) / 1000)))
  return Response.json({ unavailable: true }, { status: 503, headers })
}
