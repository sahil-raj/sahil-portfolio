import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import { join } from "node:path"
import { parseEnv } from "node:util"

// Keep existing local PKCE sessions usable until the owner connects with a secret.
const directory = join(homedir(), ".config", "sahil-portfolio")
const credentialsPath = join(directory, "spotify.env")

export async function readCredentials() {
  const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret, SPOTIFY_REFRESH_TOKEN: refreshToken } = process.env
  if (clientId && refreshToken) return { clientId, clientSecret, refreshToken, legacy: false }
  if (clientSecret || refreshToken) return null

  try {
    const saved = parseEnv(await readFile(credentialsPath, "utf8"))
    if (!saved.SPOTIFY_CLIENT_ID || !saved.SPOTIFY_REFRESH_TOKEN) return null
    if (clientId && saved.SPOTIFY_CLIENT_ID !== clientId) return null
    return {
      clientId: saved.SPOTIFY_CLIENT_ID,
      clientSecret: undefined,
      refreshToken: saved.SPOTIFY_REFRESH_TOKEN,
      legacy: true,
    }
  } catch (error) {
    if (error.code === "ENOENT") return null
    throw error
  }
}

// Only the local CLI and the server call Spotify's token endpoint.
export function requestToken({ clientId, clientSecret }, params) {
  const headers = new Headers()
  const body = new URLSearchParams(params)
  if (clientSecret) {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")
    headers.set("Authorization", `Basic ${basic}`)
  } else {
    body.set("client_id", clientId)
  }
  return fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers,
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  })
}

async function replaceFile(path, contents) {
  const temp = `${path}.${process.pid}.tmp`
  await writeFile(temp, contents, { mode: 0o600, flag: "wx" })
  await rename(temp, path)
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
  await replaceFile(".env", updated)
}

export async function rotateRefreshToken(credentials, refreshToken) {
  if (credentials.legacy) {
    await mkdir(directory, { recursive: true, mode: 0o700 })
    await replaceFile(credentialsPath, `SPOTIFY_CLIENT_ID=${credentials.clientId}\nSPOTIFY_REFRESH_TOKEN=${refreshToken}\n`)
    return
  }

  process.env.SPOTIFY_REFRESH_TOKEN = refreshToken
  if (process.env.NODE_ENV === "development") {
    await saveRefreshToken(credentials.clientId, refreshToken)
  } else {
    console.warn("Spotify rotated the refresh token. Reconnect to update the deployment secrets.")
  }
}
