import Image from "next/image";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, CodeXml, Orbit } from "lucide-react";
import { about, campuses, chairMessage, reasons } from "../content/about";
import { chairMailbox, links, staff } from "../content/campus";
import { Portrait } from "./portrait";
import { StudentAchievements } from "./student-achievements";
import styles from "./about.module.css";

const icons = { disciplines: Orbit, computing: CodeXml, industry: BriefcaseBusiness };

function ChairMessage() {
  const chair = staff.find((person) => person.email === chairMailbox);
  return (
    <article id="chairperson" className={styles.message} aria-labelledby="chairperson-title">
      <div className={styles.draft}>{chairMessage.status}</div>
      <h3 id="chairperson-title">Message from the Chairperson</h3>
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
            <a href={links.brochure} className="inline-link">
              2026–27 placement brochure (PDF, 66 MB) <ArrowUpRight aria-hidden />
            </a>
          </div>
          <div>
            <p>{about.institute}</p>
            <p>{about.programmes}</p>
          </div>
        </div>
        <h3 className={styles.hire}>Why hire from RGIPT?</h3>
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

function CampusFacilities() {
  return (
    <section
      id="facilities"
      className={`section wrap ${styles.facilities}`}
      aria-labelledby="facilities-title"
    >
      <p className="eyebrow">Computing and engineering</p>
      <h2 id="facilities-title">Facilities on campus</h2>
      <ul className={styles.campuses}>
        {campuses.map((campus) => (
          <li key={campus.name}>
            <div className={styles.campusPhoto}>
              <Image src={campus.photo} alt={campus.alt} fill />
            </div>
            <h3>
              {campus.name} <span>{campus.state}</span>
            </h3>
            <p>{campus.description}</p>
            <a className="inline-link" href={campus.link}>
              {campus.resource}
              <span className="sr-only"> at {campus.name}</span>
              <ArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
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
            <a href="#facilities" className="inline-link">
              Campus facilities <ArrowDown aria-hidden />
            </a>
          </div>
        </div>
        <ChairMessage />
      </div>
      <WhyRgipt />
      <StudentAchievements />
      <CampusFacilities />
    </section>
  );
}
