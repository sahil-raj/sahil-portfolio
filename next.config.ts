import type { NextConfig } from "next"

const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()

const nextConfig: NextConfig = {
  devIndicators: false,
  // Required for PostHog's trailing-slash API requests
  skipTrailingSlashRedirect: true,
  // Reverse proxy so ad blockers don't drop PostHog events
  async rewrites() {
    if (!posthogHost) return []
    const assetHost = posthogHost.replace(".i.posthog.com", "-assets.i.posthog.com")
    return [
      { source: "/ingest/static/:path*", destination: `${assetHost}/static/:path*` },
      { source: "/ingest/array/:path*", destination: `${assetHost}/array/:path*` },
      { source: "/ingest/:path*", destination: `${posthogHost}/:path*` },
    ]
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]
  },
}

export default nextConfig
