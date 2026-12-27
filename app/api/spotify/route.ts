import { readCredentials, requestToken, rotateRefreshToken } from "./credentials.mjs"

export const dynamic = "force-dynamic"

export type Song = {
  title: string
  artist: string
  url: string
  cover?: string
}

export type ListeningData = {
  nowPlaying: Song | null
  recent: Song[]
}

type SpotifyTrack = {
  type: string
  is_local?: boolean
  name: string
  external_urls?: { spotify?: string }
  artists?: { name: string }[]
  album?: { images: { url: string; width: number }[] }
}

type Playback = {
  is_playing: boolean
  currently_playing_type: string
  device?: { is_private_session: boolean }
  item: SpotifyTrack | null
}

type History = { items: { track: SpotifyTrack | null }[] }

function song(track: SpotifyTrack | null): Song | null {
  const url = track?.external_urls?.spotify
  if (!track || track.type !== "track" || track.is_local || !url?.startsWith("https://open.spotify.com/track/")) {
    return null
  }
  const images = track.album?.images ?? []
  const cover = images.findLast(image => image.width >= 88) ?? images[0]
  return {
    title: track.name,
    artist: track.artists?.map(artist => artist.name).join(", ") ?? "",
    url,
    cover: cover?.url,
  }
}

let accessToken = ""
let expiresAt = 0
let retryAt = 0
let rejectedToken: string | undefined

function checkResponse(response: Response) {
  if (response.ok) return
  if (response.status === 429) {
    const seconds = Number(response.headers.get("Retry-After")) || 60
    retryAt = Math.max(retryAt, Date.now() + seconds * 1000)
  }
  throw new Error(`Spotify request failed (${response.status})`)
}

async function authorize() {
  if (accessToken && Date.now() < expiresAt) return true
  const credentials = await readCredentials()
  if (!credentials || credentials.refreshToken === rejectedToken) return false

  const { refreshToken } = credentials
  const response = await requestToken(credentials, {
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  })
  if (response.status === 400 && (await response.json()).error === "invalid_grant") {
    rejectedToken = refreshToken
    console.warn("Spotify authorization expired or was revoked. Run spotify:connect again.")
    return false
  }
  checkResponse(response)
  const token = await response.json()
  if (!token.access_token) throw new Error("Missing Spotify access token")
  if (token.refresh_token && token.refresh_token !== refreshToken) {
    await rotateRefreshToken(credentials, token.refresh_token)
  }
  accessToken = token.access_token
  expiresAt = Date.now() + (token.expires_in - 60) * 1000
  return true
}

async function player<T>(path: string, retry = true): Promise<T | null> {
  const response = await fetch(`https://api.spotify.com/v1/me/player${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  })
  if (response.status === 204) return null
  if (response.status === 401 && retry) {
    expiresAt = 0
    if (await authorize()) return player<T>(path, false)
  }
  checkResponse(response)
  return response.json()
}

async function load(): Promise<ListeningData | null> {
  if (!(await authorize())) return null
  // Playback state also exposes Private Session, unlike /currently-playing.
  const playback = await player<Playback>("")
  if (playback?.device?.is_private_session) return { nowPlaying: null, recent: [] }
  const nowPlaying = playback?.is_playing && playback.currently_playing_type === "track"
    ? song(playback.item)
    : null
  const history = await player<History>("/recently-played?limit=5")
  const recent = history?.items.map(item => song(item.track)).filter(track => track !== null) ?? []
  return { nowPlaying, recent }
}

// Collapse simultaneous visitor requests and briefly reuse only public track fields.
let snapshot: Promise<ListeningData | null> | undefined
let validUntil = 0

export async function GET() {
  const headers = new Headers({ "Cache-Control": "no-store" })
  if (Date.now() < retryAt) {
    headers.set("Retry-After", String(Math.ceil((retryAt - Date.now()) / 1000)))
    return Response.json({ unavailable: true }, { status: 503, headers })
  }
  if (!snapshot || Date.now() >= validUntil) {
    validUntil = Date.now() + 25_000
    snapshot = load()
  }
  try {
    const data = await snapshot
    if (!data) snapshot = undefined
    return Response.json(data ?? { disconnected: true }, { headers })
  } catch {
    snapshot = undefined
    retryAt = Math.max(retryAt, Date.now() + 30_000)
    headers.set("Retry-After", String(Math.ceil((retryAt - Date.now()) / 1000)))
    return Response.json({ unavailable: true }, { status: 503, headers })
  }
}
