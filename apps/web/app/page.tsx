import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { About } from "../components/about";
import { CampusGallery } from "../components/campus-gallery";
import { Contact } from "../components/contact";
import { RecruiterLogos } from "../components/recruiter-logos";
import { campusMedia } from "../content/campus";
import { hiringEmail } from "../content/hiring";
import { pastRecruiters } from "../content/past-recruiters";
import logos from "../components/past-recruiters.module.css";
import styles from "./page.module.css";

function Welcome() {
  return (
    <section className="hero" aria-labelledby="welcome-title">
      <div className="wrap hero-copy">
        <p className="campus-name">RGIPT Bengaluru</p>
        <h1 id="welcome-title">Career Development Cell</h1>
        <p className="lede">
          Connecting students across all RGIPT campuses with employers for internships and
          placements.
        </p>
        <div className="hero-actions">
          <Link prefetch={false} href="/recruiters" className="button primary">
            Recruit at RGIPT <ArrowRight />
          </Link>
          <Link prefetch={false} href="/students" className="button secondary">
            <GraduationCap /> For students
          </Link>
        </div>
      </div>
      <CampusGallery media={campusMedia} />
    </section>
  );
}

function SelectedRecruiters() {
  return (
    <section
      id="selected-recruiters"
      className={styles.recruiters}
      aria-labelledby="selected-title"
    >
      <div className="wrap">
        <div className={`heading-row ${styles.recruiterHeading}`}>
          <div>
            <p className="eyebrow">Industry connections</p>
            <h2 id="selected-title">Past recruiters</h2>
          </div>
          <Link href="/recruiters#past-recruiters" prefetch={false} className="inline-link">
            View all recruiters <ArrowRight aria-hidden />
          </Link>
        </div>
        <ul role="list" className={`${logos.grid} ${logos.featured}`}>
          <RecruiterLogos recruiters={pastRecruiters.slice(0, 12)} />
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Welcome />
      <About />
      <SelectedRecruiters />
      <Contact hiringEmail={hiringEmail} />
    </>
  );
}
