import { jobs, type Job } from "@/lib/content";
import { Glide } from "./Glide";
import styles from "./Work.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const format = ([year, month]: [number, number]) => `${MONTHS[month - 1]} ${year}`;
const period = (job: Job) => `${format(job.start)} – ${job.end ? format(job.end) : "now"}`;

/** Counts both the first and the last month. An open job has no fixed length in a static page. */
function length({ start, end }: Job) {
  if (!end) return "Current role";
  const months = (end[0] - start[0]) * 12 + end[1] - start[1] + 1;
  return [months >= 12 && `${Math.floor(months / 12)} yr`, months % 12 && `${months % 12} mo`].filter(Boolean).join(" ");
}

export function Work() {
  return (
    <Glide className={styles.list}>
      {jobs.map((job, i) => (
        <details key={job.id} className={styles.job} open={i === 0}>
          <summary data-glide data-swap>
            <h3>{job.company}</h3>
            <span className={styles.role}>{job.role}</span>
            <span className={`swap ${styles.period}`}>
              <span>{period(job)}</span>
              <span aria-hidden="true">{length(job)}</span>
            </span>
            <svg className={styles.mark} viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 4.5 6 8l3.5-3.5" />
            </svg>
          </summary>
          <div className={styles.body}>
            <p>{job.context}.</p>
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </Glide>
  );
}
