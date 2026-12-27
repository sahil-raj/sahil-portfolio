import { randomBytes } from "node:crypto"
import { createServer } from "node:http"
import { requestToken, saveRefreshToken } from "../app/api/spotify/credentials.mjs"

const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } = process.env
const redirect = "http://127.0.0.1:8888/callback"
if (!clientId || !clientSecret) {
  console.error("Fill in SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env, then run npm run spotify:connect.")
  process.exit(1)
}

const state = randomBytes(32).toString("base64url")
const authorization = new URL("https://accounts.spotify.com/authorize")
authorization.search = new URLSearchParams({
  client_id: clientId,
  response_type: "code",
  redirect_uri: redirect,
  scope: "user-read-playback-state user-read-recently-played",
  state,
}).toString()

// Never expose a public callback that a visitor could use to replace the owner's account.
const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Referrer-Policy", "no-referrer")
  const url = new URL(req.url, redirect)
  if (req.method !== "GET" || url.pathname !== "/callback" || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Invalid Spotify callback.")
    return
  }

  clearTimeout(timeout)
  server.close()
  const code = url.searchParams.get("code")
  try {
    if (!code) throw new Error("Spotify authorization was declined.")
    const response = await requestToken({ clientId, clientSecret }, {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirect,
    })
    if (!response.ok) throw new Error(`Spotify token exchange failed (${response.status}).`)
    const { refresh_token } = await response.json()
    if (!refresh_token) throw new Error("Spotify returned no refresh token.")
    await saveRefreshToken(clientId, refresh_token)
    console.log("Spotify connected. Saved SPOTIFY_REFRESH_TOKEN in .env. Restart the portfolio server.")
    res.end("Spotify connected. Close this tab and restart your portfolio server.")
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
    res.writeHead(400).end("Could not connect. Check the terminal and try again.")
  }
})

const timeout = setTimeout(() => {
  server.close()
  console.error("Spotify authorization timed out. Run the command again.")
  process.exitCode = 1
}, 300000)

server.listen(8888, "127.0.0.1", () => {
  console.log("Open this link on this computer to share your current and recently played tracks:\n")
  console.log(authorization.href)
})
