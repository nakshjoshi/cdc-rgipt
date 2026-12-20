import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChartPie,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ScrollText,
  UsersRound,
} from "lucide-react";
import { Header } from "../components/header";
import { CampusGallery } from "../components/campus-gallery";
import {
  type Contact as DirectoryContact,
  bengaluruReport,
  hiringSteps,
  jaisDepartmentCoordinators,
  jaisInternshipCommittee,
  links,
  notices,
  office,
  staff,
} from "../content/campus";
import { Portrait } from "../components/portrait";
import { StudentDirectory } from "../components/student-directory";

const quickLinks = [
  {
    label: "Placement brochure",
    meta: "2026–27 · PDF, 66 MB",
    icon: BookOpen,
    href: links.brochure,
  },
  {
    label: "Placement policy",
    meta: "Bengaluru · 2025–26 · PDF",
    icon: ScrollText,
    href: links.policy,
  },
  {
    label: "Student coordinators",
    meta: "Bengaluru · By branch",
    icon: GraduationCap,
    href: "#student-coordinators",
  },
  { label: "CDC directory", meta: "People and contacts", icon: UsersRound, href: "#team" },
];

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
    <>
      <section className="hero wrap" aria-labelledby="welcome-title">
        <div className="intro">
          <p className="institute">Rajiv Gandhi Institute of Petroleum Technology</p>
          <h1 id="welcome-title">
            Career
            <br />
            <span>Development</span>
            <br />
            Cell<span className="period">.</span>
          </h1>
          <p className="lede">
            From our Bengaluru office, we connect students across all RGIPT campuses with
            employers for internships and full-time roles.
          </p>
          <div className="actions">
            <a href="#recruiters" className="button primary">
              Recruit at RGIPT <ArrowRight />
            </a>
            <a href="#students" className="button secondary">
              <GraduationCap /> For students
            </a>
          </div>
        </div>
        <CampusGallery />
      </section>
      <nav className="wrap shortcuts" aria-label="Quick links">
        {quickLinks.map(({ label, meta, icon: Icon, href }) => (
          <a href={href} key={label}>
            <Icon size={24} strokeWidth={1.7} />
            <span>
              {label}
              <small>{meta}</small>
            </span>
            {href.startsWith("#") ? (
              <ArrowDown className="shortcut-arrow" size={17} />
            ) : (
              <ArrowUpRight className="shortcut-arrow" size={17} />
            )}
          </a>
        ))}
      </nav>
    </>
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

function Placements() {
  const report = bengaluruReport;
  const rate =
    report.eligible > 0 ? ((report.placed / report.eligible) * 100).toFixed(1) + "%" : "—";
  const stats = [
    { label: "Eligible students", value: report.eligible, icon: UsersRound },
    { label: "Students placed", value: report.placed, icon: BriefcaseBusiness },
    { label: "Placement rate", value: rate, icon: ChartPie },
  ];
  return (
    <section id="placements" className="wrap section outcomes">
      <div className="heading-row">
        <div>
          <p className="eyebrow">Bengaluru campus · {report.season}</p>
          <h2>Placement outcomes</h2>
        </div>
        <a className="inline-link report-link" href={report.source}>
          <span>
            RGIPT annual report
            <small>
              Page {report.printedPage} · PDF, {report.size}
            </small>
          </span>
          <ArrowUpRight />
        </a>
      </div>
      <dl>
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label}>
            <dt>
              <Icon size={22} />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>The placement rate is the percentage of eligible Bengaluru students who were placed.</p>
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

function EmailLink({ person, email = person.email }: { person: DirectoryContact; email?: string }) {
  return (
    <a
      className="person-email"
      href={`mailto:${email}`}
      aria-label={`Email ${person.name} at ${email}`}
    >
      <Mail size={16} />
      <span>{email}</span>
    </a>
  );
}

function StaffContacts({ person }: { person: DirectoryContact }) {
  const { phone } = person;
  return (
    <div className="staff-contacts">
      {phone && (
        <a
          href={`tel:${phone.number.replaceAll(" ", "")}`}
          aria-label={`Call ${person.name}, ${phone.label}, ${phone.number}`}
        >
          <Phone size={16} />
          <span>
            <small>{phone.label}</small>
            {phone.number}
          </span>
        </a>
      )}
      <EmailLink person={person} />
      {person.alternateEmail && <EmailLink person={person} email={person.alternateEmail} />}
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
        <li key={person.email}>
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
          <p className="body-copy">For first- and second-year B.Tech students at Jais.</p>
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

function Contact() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <p className="eyebrow">Contact us</p>
            <h2>Career Development Cell</h2>
            <a className="office" href={"mailto:" + office}>
              <Mail size={21} />
              {office}
            </a>
          </div>
          <address>
            <strong>RGIPT Bengaluru Campus</strong>
            Kambalipura, Hosakote
            <br />
            Bengaluru, Karnataka, India
            <a href={links.map}>
              <MapPin size={17} />
              Campus map <ArrowUpRight size={15} />
            </a>
          </address>
        </div>
        <div className="bottom">
          <a href={links.institute}>
            Rajiv Gandhi Institute of Petroleum Technology <ArrowUpRight size={15} />
          </a>
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div id="home">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Welcome />
        <Recruiters />
        <Placements />
        <Students />
        <Team />
      </main>
      <Contact />
    </div>
  );
}
