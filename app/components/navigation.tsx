import { profile } from "../data/portfolio"
import NavigationLink from "./navigation-link"
import ThemeToggle from "./theme-toggle"

export default function Navigation() {
  return (
    <header className="masthead">
      <NavigationLink className="wordmark" section="home">
        SR.<span className="sr-only"> {profile.name}, home</span>
      </NavigationLink>
      <nav aria-label="Main">
        <NavigationLink section="listening">music</NavigationLink>
        <NavigationLink section="experience">work</NavigationLink>
        <NavigationLink section="contact">contact</NavigationLink>
        <ThemeToggle />
      </nav>
    </header>
  )
}
