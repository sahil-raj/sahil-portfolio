# sahil-portfolio

## Connect Spotify

The Listening section uses Spotify's [playback state](https://developer.spotify.com/personal/documentation/web-api/reference/get-information-about-the-users-current-playback) and [recently played tracks](https://developer.spotify.com/personal/documentation/web-api/reference/get-recently-played) APIs. Connecting makes the current song and five latest tracks visible to anyone who can access the site. Confirm Spotify allows your intended use before publishing.

1. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), create a Web API app with the exact redirect URI `http://127.0.0.1:8888/callback`.
2. If `.env` doesn't exist, copy `.env.example` to `.env`. Fill in `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` from the app settings. Leave `SPOTIFY_REFRESH_TOKEN` empty.
3. With Node.js 22+, run `npm run spotify:connect` and open the printed link on the same computer. Approve the read-only scopes `user-read-playback-state` and `user-read-recently-played`. The app credentials identify the app; this step authorizes access to your account.
4. The local callback exchanges the code using Spotify's [Authorization Code flow](https://developer.spotify.com/personal/documentation/web-api/concepts/authorization-code-flow) and writes `SPOTIFY_REFRESH_TOKEN` into `.env`. Restart Next.js. Visitors never need to sign in.

For hosting, set all three values as server-only environment variables on the Node.js deployment and redeploy. Never use `NEXT_PUBLIC_` or commit `.env`. Development saves rotated refresh tokens in `.env`. A production process can only retain a replacement in memory. Reconnect and update your hosted secrets if the token rotates or expires (currently after 180 days).

The app requires all three environment variables. The UI imports only the types in `app/types/spotify.ts`. The modules in `app/lib/spotify` are marked `server-only`; use the npm command above so the standalone sign-in helper runs with the server condition enabled.

The browser checks for updates every 30 seconds while the tab is visible. The server skips local files, ads and podcasts, and hides activity during a reported Private Session. Spotify's recent history doesn't identify individual private plays. To disconnect, [revoke app access](https://www.spotify.com/account/apps/), remove the credentials and restart the server.
