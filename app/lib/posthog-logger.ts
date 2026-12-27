import "server-only"

import { SeverityNumber } from "@opentelemetry/api-logs"
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { resourceFromAttributes } from "@opentelemetry/resources"
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs"
import { after } from "next/server"

// A private provider: only lines passed to logToPostHog are exported, never console output.
let provider: LoggerProvider | null = null
let warned = false

function getProvider(): LoggerProvider | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()

  if (!token || !host) {
    if (!warned && process.env.NODE_ENV !== "production") {
      warned = true
      const missing = token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
      console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`)
    }
    return null
  }

  provider ??= new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "sahil-raj-portfolio" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 2000,
        }),
      }),
    ],
  })

  return provider
}

// Call from a route handler: the flush runs after the response has been sent.
export function logToPostHog(
  level: "INFO" | "WARN",
  body: string,
  attributes: Record<string, string | number | boolean> = {},
) {
  const current = getProvider()
  if (!current) return

  current.getLogger("sahil-raj-portfolio").emit({
    severityNumber: SeverityNumber[level],
    severityText: level,
    body,
    attributes,
  })
  after(() => current.forceFlush().catch(() => {}))
}
