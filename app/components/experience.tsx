import { experience } from "../data/portfolio"
import ExperienceList from "../experience-list"

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading">
      <h2 id="experience-heading">
        <span aria-hidden="true">01 /</span> Experience
      </h2>
      <ExperienceList>
        {experience.map((job) => (
          <article key={`${job.company}-${job.period}`}>
            <div className="job-heading">
              <h3>{job.company}</h3>
              <span className="period" data-current={job.period === "Present"}>{job.period}</span>
            </div>
            <p className="role">
              {job.role} <span aria-hidden="true">·</span> <span>{job.discipline}</span>
            </p>
            <p className="description">{job.description}</p>
          </article>
        ))}
      </ExperienceList>
    </section>
  )
}
