"use client"

import NextError from "next/error"
import posthog from "posthog-js"
import { useEffect } from "react"

// React catches render errors before PostHog's autocapture can see them, so report them here.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    posthog.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  )
}
