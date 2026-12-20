import Image from "next/image";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Plus,
  ScrollText,
  UsersRound,
} from "lucide-react";
import { Header } from "../components/header";
import { CampusGallery } from "../components/campus-gallery";
import {
  bengaluruReport,
  coordinators,
  hiringSteps,
  links,
  notices,
  office,
  programmes,
  staff,
} from "../content/campus";

const quickLinks = [
  {
    label: "Placement brochure",
    meta: "2026–27 · PDF, 66 MB",
    icon: BookOpen,
    href: links.brochure,
  },
  { label: "Placement policy", meta: "2025–26 · PDF", icon: ScrollText, href: links.policy },
  {
    label: "Programme guide",
    meta: "Degrees and specialisations",
    icon: GraduationCap,
    href: "#programmes",
  },
  { label: "CDC directory", meta: "People and contacts", icon: UsersRound, href: "#team" },
];

const studentLinks = [
  { label: "Placement policy", meta: "Bengaluru · 2025–26 · PDF", href: links.policy },
  { label: "Registration forms", meta: "RGIPT student downloads", href: links.downloads },
  {
    label: "Career counselling",
    meta: "Request a session with the CDC",
    href: "mailto:" + office + "?subject=Career%20counselling%20-%20Bengaluru",
  },
];

const roleTemplate = [
  "Organisation",
  "Role",
  "Internship or full-time",
  "Location",
  "Compensation",
  "Eligible programmes",
  "Preferred dates",
  "Contact",
]
  .map((field) => field + ": ")
  .join("\n");

const hiringEmail =
  "mailto:" +
  office +
  "?subject=" +
  encodeURIComponent("Recruitment at RGIPT Bengaluru") +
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
            Connecting RGIPT Bengaluru students with employers for internships and full-time roles.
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
            <ArrowUpRight className="shortcut-arrow" size={17} />
          </a>
        ))}
      </nav>
    </>
  );
}

function Programmes() {
  return (
    <section className="wrap section split programmes" id="programmes">
      <div>
        <p className="eyebrow">Academics</p>
        <h2>Programmes at Bengaluru</h2>
        <p className="body-copy">
          Explore the fields our students study, from business analytics to electric vehicle
          technology and renewable energy.
        </p>
        <a className="inline-link" href={links.programmes}>
          All programme details <ArrowUpRight />
        </a>
      </div>
      <div className="subjects">
        {programmes.map(({ degree, title, text }) => (
          <details key={degree} name="degrees">
            <summary>
              <strong>{degree}</strong>
              <span>{title}</span>
              <Plus size={20} />
            </summary>
            <p>{text}</p>
          </details>
        ))}
      </div>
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
            <h2>Hire from RGIPT Bengaluru</h2>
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
  const stats = [
    { label: report?.cohort ?? "Students participating", value: report?.total, icon: UsersRound },
    { label: "Students placed", value: report?.placed, icon: BriefcaseBusiness },
    { label: "Recruiting organisations", value: report?.recruiters, icon: Building2 },
  ];
  return (
    <section id="placements" className="wrap section outcomes">
      <div className="heading-row">
        <div>
          <p className="eyebrow">Bengaluru campus</p>
          <h2>Placement outcomes</h2>
        </div>
        {report ? (
          <a className="inline-link" href={report.source}>
            {report.season} report <ArrowUpRight />
          </a>
        ) : (
          <span className="pending">Awaiting campus data</span>
        )}
      </div>
      <dl>
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label}>
            <dt>
              <Icon size={22} />
              {label}
            </dt>
            <dd>
              {value ?? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">Not available yet</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {report ? (
        <>
          <p>
            As of {report.asOf}. {report.notes}
          </p>
          <h3>Past recruiters</h3>
          <p>{report.employers.join(" · ")}</p>
        </>
      ) : (
        <p>
          Figures and recruiter names will appear here once the Bengaluru CDC verifies the report.{" "}
          <a href="#contact">Contact the office</a> for placement enquiries.
        </p>
      )}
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
          Find forms, review the placement rules or ask for interview guidance. Confirm the current
          dates and forms for your programme with the CDC.
        </p>
        {studentLinks.map((link) => (
          <a className="resource" href={link.href} key={link.label}>
            <span>
              {link.label}
              <small>{link.meta}</small>
            </span>
            {link.href.startsWith("mailto:") ? <Mail /> : <ArrowUpRight />}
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

function Team() {
  return (
    <section id="team" className="wrap section team">
      <div className="heading-row">
        <div>
          <p className="eyebrow">People</p>
          <h2>Meet the CDC team</h2>
        </div>
        <a href={links.team} className="inline-link">
          Institute directory <ArrowUpRight />
        </a>
      </div>
      <ul className="staff">
        {staff.map((person) => (
          <li key={person.email}>
            <Image src={"/images/" + person.photo + ".webp"} alt="" width={92} height={92} />
            <div>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
            </div>
            <a href={"mailto:" + person.email} aria-label={"Email " + person.name}>
              <Mail size={17} />
              <span>Email</span>
            </a>
          </li>
        ))}
      </ul>
      <details className="coordinators">
        <summary>
          Student coordinators <Plus size={20} />
        </summary>
        {coordinators.length ? (
          coordinators.map((c) => (
            <a className="resource" key={c.email} href={"mailto:" + c.email}>
              {c.name} · {c.programme}
              <Mail />
            </a>
          ))
        ) : (
          <p>
            The coordinator list is pending confirmation. For now, email{" "}
            <a href={"mailto:" + office}>{office}</a> with your programme and year.
          </p>
        )}
      </details>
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
          <a href={links.campus}>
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
        <Programmes />
        <Recruiters />
        <Placements />
        <Students />
        <Team />
      </main>
      <Contact />
    </div>
  );
}
