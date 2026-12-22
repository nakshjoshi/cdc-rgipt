import Image from "next/image";
import localFont from "next/font/local";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  FileText,
  GraduationCap,
  Mail,
  Phone,
} from "lucide-react";
import { Header } from "../components/header";
import { About } from "../components/about";
import { CampusGallery } from "../components/campus-gallery";
import { Contact, Footer } from "../components/contact";
import {
  campusMedia,
  type Contact as DirectoryContact,
  hiringSteps,
  jaisDepartmentCoordinators,
  jaisInternshipCommittee,
  links,
  notices,
  office,
  staff,
} from "../content/campus";
import { Placements } from "../components/placements";
import { PastRecruiters } from "../components/past-recruiters";
import { PlacementHighlights } from "../components/placement-highlights";
import { Portrait } from "../components/portrait";
import { StudentDirectory } from "../components/student-directory";

// Local subset for the institute name. Keep both languages as selectable text.
const devanagari = localFont({
  src: "./rgipt-devanagari.woff2",
  weight: "600",
  adjustFontFallback: false,
});

function Masthead() {
  return (
    <div className="masthead">
      <a className="wrap institute" href={links.institute}>
        <span lang="hi" className={devanagari.className}>
          राजीव गांधी पेट्रोलियम <span>प्रौद्योगिकी संस्थान</span>
        </span>
        <Image src="/images/rgipt.png" width={301} height={332} alt="" loading="eager" />
        <span lang="en">
          Rajiv Gandhi Institute of <span>Petroleum Technology</span>
        </span>
      </a>
    </div>
  );
}

const studentLinks = [
  { label: "Placement policy", meta: "Bengaluru · 2025–26 · PDF", href: links.policy },
  { label: "Registration forms", meta: "RGIPT student downloads", href: links.downloads },
  {
    label: "Student coordinators",
    meta: "Bengaluru · Find your branch",
    href: "#student-coordinators",
  },
  {
    label: "Career counselling",
    meta: "Request a session with the CDC",
    href: "mailto:" + office + "?subject=Career%20counselling",
  },
];

const roleTemplate = [
  "Organisation",
  "Role",
  "Internship or full-time",
  "Location",
  "Compensation",
  "Eligible campuses and programmes",
  "Preferred dates",
  "Contact",
]
  .map((field) => field + ": ")
  .join("\n");

const hiringEmail =
  "mailto:" +
  office +
  "?subject=" +
  encodeURIComponent("Recruitment at RGIPT") +
  "&body=" +
  encodeURIComponent(roleTemplate);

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
          <a href="#recruiters" className="button primary">
            Recruit at RGIPT <ArrowRight />
          </a>
          <a href="#students" className="button secondary">
            <GraduationCap /> For students
          </a>
        </div>
      </div>
      <CampusGallery media={campusMedia} />
    </section>
  );
}

function Recruiters() {
  return (
    <section className="recruiters" id="recruiters">
      <div className="section wrap">
        <div className="heading-row">
          <div>
            <p className="eyebrow">For recruiters</p>
            <h2>Hire from RGIPT</h2>
          </div>
          <a className="button primary" href={hiringEmail}>
            Share a role <Mail />
          </a>
        </div>
        <ol className="steps">
          {hiringSteps.map(({ title, text }, index) => (
            <li key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Students() {
  return (
    <section id="students" className="section wrap split students">
      <Image
        src="/images/graduates.webp"
        alt="RGIPT graduates at convocation"
        width={1180}
        height={742}
      />
      <div>
        <p className="eyebrow">For students</p>
        <h2>Prepare for placements</h2>
        <p className="body-copy">
          Find placement forms, contact a student coordinator or request interview guidance. Check
          with the CDC for dates and policies that apply to your campus.
        </p>
        {studentLinks.map((link) => (
          <a className="resource" href={link.href} key={link.label}>
            <span>
              {link.label}
              <small>{link.meta}</small>
            </span>
            {link.href.startsWith("mailto:") ? (
              <Mail />
            ) : link.href.startsWith("#") ? (
              <ArrowDown />
            ) : (
              <ArrowUpRight />
            )}
          </a>
        ))}
        <div className="notices">
          <h3>
            <FileText size={18} /> Student notices
          </h3>
          {notices.length ? (
            notices.map((n) => (
              <a className="resource" key={n.href} href={n.href}>
                {n.title}
                <small>{n.date}</small>
              </a>
            ))
          ) : (
            <p>No active notices. New workshop dates and deadlines will appear here.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function EmailLink({ person }: { person: DirectoryContact }) {
  const [mailbox, domain] = person.email.split("@");
  return (
    <a
      className="person-email"
      href={`mailto:${person.email}`}
      aria-label={`Email ${person.name} at ${person.email}`}
    >
      <Mail size={16} />
      <span>
        {mailbox}
        <wbr />@{domain}
      </span>
    </a>
  );
}

function StaffContacts({ person }: { person: DirectoryContact }) {
  return (
    <div className="staff-contacts">
      <EmailLink person={person} />
      {person.phones?.map((phone) => (
        <a
          key={phone.label}
          href={`tel:${phone.number.replaceAll(" ", "")}`}
          aria-label={`Call ${person.name}, ${phone.label}, ${phone.number}`}
        >
          <Phone size={16} />
          <span>
            <small>{phone.label}</small>
            {phone.number}
          </span>
        </a>
      ))}
    </div>
  );
}

function Directory({
  people,
  layout,
}: {
  people: DirectoryContact[];
  layout: "staff" | "committee" | "department-list";
}) {
  return (
    <ul className={`directory ${layout}`}>
      {people.map((person) => (
        <li key={person.name}>
          <Portrait photo={person.photo} />
          <div>
            {person.title && <span className="position">{person.role}</span>}
            <strong>{person.name}</strong>
            <p>{person.title ?? person.role}</p>
            {layout === "committee" && <EmailLink person={person} />}
          </div>
          {layout === "staff" && <StaffContacts person={person} />}
          {layout === "department-list" && <EmailLink person={person} />}
        </li>
      ))}
    </ul>
  );
}

function Team() {
  return (
    <section id="team" className="team" aria-labelledby="team-title">
      <div className="wrap section">
        <div className="heading-row">
          <div>
            <p className="eyebrow">Bengaluru office</p>
            <h2 id="team-title">Meet the CDC team</h2>
          </div>
          <div className="team-links">
            <a href="#jais-internships" className="inline-link">
              Jais internships <ArrowDown />
            </a>
            <a href={links.team} className="inline-link">
              Institute directory <ArrowUpRight />
            </a>
          </div>
        </div>
        <Directory people={staff} layout="staff" />
        <StudentDirectory />
      </div>
      <section id="jais-internships" className="internships" aria-labelledby="jais-title">
        <div className="wrap section">
          <p className="eyebrow">Jais campus</p>
          <h2 id="jais-title">Internship contacts</h2>
          <p className="body-copy">For first-, second- and third-year B.Tech students at Jais.</p>
          <div className="internship-groups">
            <div>
              <h3>Internship committee</h3>
              <Directory people={jaisInternshipCommittee} layout="committee" />
            </div>
            <div>
              <h3>Department coordinators</h3>
              <Directory people={jaisDepartmentCoordinators} layout="department-list" />
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}

export default function Home() {
  return (
    <div id="home">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Masthead />
      <Header />
      <main id="main">
        <Welcome />
        <About />
        <Recruiters />
        <PastRecruiters />
        <Placements />
        <PlacementHighlights />
        <Students />
        <Team />
        <Contact hiringEmail={hiringEmail} />
      </main>
      <Footer />
    </div>
  );
}
