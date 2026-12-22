import Link from "next/link";
import { ArrowDown, ArrowRight, BriefcaseBusiness, CodeXml, Orbit } from "lucide-react";
import { about, chairMessage, reasons } from "../content/about";
import { chairMailbox, staff } from "../content/campus";
import { Portrait } from "./portrait";
import { StudentAchievements } from "./student-achievements";
import styles from "./about.module.css";

const icons = { disciplines: Orbit, computing: CodeXml, industry: BriefcaseBusiness };

function ChairMessage() {
  const chair = staff.find((person) => person.email === chairMailbox);
  return (
    <article id="chairperson" className={styles.message} aria-labelledby="chairperson-title">
      <div className={styles.draft}>{chairMessage.status}</div>
      <h2 id="chairperson-title">Message from the Chairperson</h2>
      {chairMessage.paragraphs.map((text) => (
        <p key={text}>{text}</p>
      ))}
      {chair && (
        <div className={styles.signature}>
          <Portrait photo={chair.photo} />
          <div>
            <strong>{chair.name}</strong>
            <span>Chairperson, Career Development Cell</span>
          </div>
        </div>
      )}
    </article>
  );
}

function WhyRgipt() {
  return (
    <section id="why-rgipt" className={styles.why} aria-labelledby="why-title">
      <div className="wrap">
        <div className={styles.whyIntro}>
          <div>
            <h2 id="why-title">About RGIPT</h2>
            <Link href="/recruiters" prefetch={false} className="inline-link">
              Recruit at RGIPT <ArrowRight aria-hidden />
            </Link>
          </div>
          <div>
            <p>{about.institute}</p>
            <p>{about.programmes}</p>
          </div>
        </div>
        <h3 id="why-hire" className={styles.hire}>
          Why hire from RGIPT?
        </h3>
        <ul className={styles.reasons}>
          {reasons.map(({ theme, title, detail }) => {
            const Icon = icons[theme];
            return (
              <li key={theme}>
                <Icon size={28} strokeWidth={1.7} aria-hidden />
                <h4>{title}</h4>
                <p>{detail}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className={`wrap section ${styles.intro}`}>
        <div className={styles.overview}>
          <p className="eyebrow">About us</p>
          <h2 id="about-title">What is the CDC?</h2>
          <p className={styles.definition}>{about.definition}</p>
          <p>{about.students}</p>
          <p>{about.employers}</p>
          <div className={styles.jump}>
            <a href="#chairperson" className="inline-link">
              Chairperson’s message <ArrowDown aria-hidden />
            </a>
            <a href="#why-rgipt" className="inline-link">
              About RGIPT <ArrowDown aria-hidden />
            </a>
            <a href="#achievements" className="inline-link">
              Achievements <ArrowDown aria-hidden />
            </a>
            <Link href="/team" prefetch={false} className="inline-link">
              Meet the team <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
        <ChairMessage />
      </div>
      <WhyRgipt />
      <StudentAchievements />
    </section>
  );
}
