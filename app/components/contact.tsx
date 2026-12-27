import { profile } from "../data/portfolio"

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 12.5 12.5 3.5m-7.5 0h7.5V11" />
    </svg>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading">
        <span aria-hidden="true">02 /</span> Connect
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
