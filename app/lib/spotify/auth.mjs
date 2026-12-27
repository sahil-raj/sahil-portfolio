import "server-only"

import { readFile, rename, writeFile } from "node:fs/promises"
import { parseEnv } from "node:util"

export function readCredentials() {
  const {
    SPOTIFY_CLIENT_ID: clientId,
    SPOTIFY_CLIENT_SECRET: clientSecret,
    SPOTIFY_REFRESH_TOKEN: refreshToken,
  } = process.env
  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, refreshToken }
}

// Only the local CLI and the server call Spotify's token endpoint.
export function requestToken({ clientId, clientSecret }, params) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")
  return fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${basic}` },
    body: new URLSearchParams(params),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  })
}

export async function saveRefreshToken(clientId, refreshToken) {
  const contents = await readFile(".env", "utf8")
  if (parseEnv(contents).SPOTIFY_CLIENT_ID !== clientId) {
    throw new Error("The Spotify client ID in .env does not match the authorized app.")
  }
  const line = `SPOTIFY_REFRESH_TOKEN=${refreshToken}`
  const entry = /^[ \t]*(?:export[ \t]+)?SPOTIFY_REFRESH_TOKEN[ \t]*=.*$/m
  const updated = entry.test(contents)
    ? contents.replace(entry, () => line)
    : `${contents.trimEnd()}\n${line}\n`
  const temp = `.env.${process.pid}.tmp`
  await writeFile(temp, updated, { mode: 0o600, flag: "wx" })
  await rename(temp, ".env")
}

export async function rotateRefreshToken(clientId, refreshToken) {
  process.env.SPOTIFY_REFRESH_TOKEN = refreshToken
  if (process.env.NODE_ENV === "development") {
    await saveRefreshToken(clientId, refreshToken)
  } else {
    console.warn("Spotify rotated the refresh token. Reconnect to update the deployment secrets.")
  }
}
