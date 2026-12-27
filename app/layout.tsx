import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google"
import { currentRole, profile } from "./data/portfolio"
import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: "600",
  variable: "--font-devanagari",
})

const title = `${profile.name} — ${currentRole.discipline} at ${currentRole.company}`
const description = `${profile.name} is a ${currentRole.role.toLowerCase()} in ${currentRole.discipline.toLowerCase()} at ${currentRole.company}, based in the United States.`

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
}

// Apply a saved override before the browser paints. CSS handles the system default.
const themeScript = `
  try {
    const theme = localStorage.getItem("theme")
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme
  } catch {}
`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${devanagari.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
