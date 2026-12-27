import type { Instrumentation } from "next"

// posthog-node needs the Node.js runtime, so it is only loaded there.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogClient } = await import("./app/lib/posthog-server")
    // Creating the client turns on capture of uncaught exceptions and unhandled rejections.
    getPostHogClient()
  }
}

// Next.js calls this for errors thrown while rendering or handling a request.
export const onRequestError: Instrumentation.onRequestError = async (error) => {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogClient } = await import("./app/lib/posthog-server")
    await getPostHogClient()
      ?.captureExceptionImmediate(error)
      .catch(() => {})
  }
}
