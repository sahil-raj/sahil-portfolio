import Contact from "./components/contact"
import Experience from "./components/experience"
import Footer from "./components/footer"
import Listening from "./components/listening"
import Navigation from "./components/navigation"
import RotatingName from "./components/rotating-name"
import { currentRole, profile } from "./data/portfolio"

export default function Home() {
  return (
    <div className="page" id="home">
      <Navigation />
      <main>
        <header className="intro">
          <h1 aria-label={profile.name}>
            <RotatingName />
            <span aria-hidden="true">.</span>
          </h1>
          <p className="byline">
            {currentRole.discipline.toLowerCase()} <span aria-hidden="true">·</span> {currentRole.company}
          </p>
          <p className="bio">{profile.bio}</p>
        </header>
        <Listening />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
