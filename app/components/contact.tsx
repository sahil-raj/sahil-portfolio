import { profile } from "../data/portfolio"
import Arrow from "./arrow"

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading">
        <span aria-hidden="true">03 /</span> Connect
      </h2>
      <p>Tell me what you’re building, or just say hello.</p>
      <div className="contact-links">
        <a href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a>
        <div className="social-links">
          {profile.socials.map(({ href, label }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              {label} <Arrow />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
