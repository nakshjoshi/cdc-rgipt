import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { achievements } from "../content/student-achievements";
import styles from "./student-achievements.module.css";

export function StudentAchievements() {
  return (
    <section className="wrap section" id="achievements" aria-labelledby="achievements-title">
      <div className={styles.overview}>
        <div>
          <p className="eyebrow">Selected highlights</p>
          <h2 id="achievements-title">Student achievements</h2>
          <ul className={styles.highlights}>
            {achievements.highlights.map(({ count, unit, detail }) => (
              <li key={detail}>
                <strong>
                  <span>{count}</span> {unit}
                </strong>{" "}
                {detail}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.photos}>
          {achievements.photos.map((photo) => (
            <Image key={photo.src} {...photo} />
          ))}
        </div>
      </div>
      <details className={styles.more}>
        <summary>
          More student achievements
          <ChevronDown size={20} aria-hidden />
        </summary>
        <div className={styles.topics}>
          {achievements.topics.map(({ title, points }) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
