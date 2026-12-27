import { profile } from "../data/portfolio"
import ThemeToggle from "./theme-toggle"

export default function Navigation() {
  return (
    <header className="masthead">
      <a className="wordmark" href="#home">
        SR.<span className="sr-only"> {profile.name}, home</span>
      </a>
      <nav aria-label="Main">
        <a href="#listening">music</a>
        <a href="#experience">work</a>
        <a href="#contact">contact</a>
        <ThemeToggle />
      </nav>
    </header>
  )
}
