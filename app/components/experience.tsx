import Image from "next/image"
import { experience } from "../data/portfolio"
import ExpandableList from "./expandable-list"

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading">
      <h2 id="experience-heading">
        <span aria-hidden="true">02 /</span> Experience
      </h2>
      <ExpandableList id="experience" initialCount={2} itemName="experience">
        {experience.map((job) => (
          <article className="job" key={`${job.company}-${job.startDate}`}>
            <Image className="company-logo" src={job.logo} alt="" width={36} height={36} unoptimized />
            <div>
              <div className="job-heading">
                <h3>{job.company}</h3>
                <span className="period" data-current={job.endDate === "Present"}>
                  {job.startDate} – {job.endDate}
                </span>
              </div>
              <p className="role">{job.role}</p>
              <p className="job-type">{job.type}</p>
              {job.description && <p className="description">{job.description}</p>}
            </div>
          </article>
        ))}
      </ExpandableList>
    </section>
  )
}
