import { profile } from "../data/portfolio"
import NavigationLink from "./navigation-link"

export default function Footer() {
  return (
    <footer>
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <NavigationLink section="home">
        back to top
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 14V2m-5 5 5-5 5 5" />
        </svg>
      </NavigationLink>
    </footer>
  )
}
