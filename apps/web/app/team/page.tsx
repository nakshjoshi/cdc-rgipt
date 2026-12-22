import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
import { Portrait } from "../../components/portrait";
import {
  type Contact as DirectoryContact,
  jaisDepartmentCoordinators,
  jaisInternshipCommittee,
  links,
  staff,
} from "../../content/campus";

export const metadata: Metadata = {
  title: "CDC team",
  description:
    "Contact CDC leadership and placement officers in Bengaluru or find the internship committee and department coordinators at Jais.",
};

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

export default function TeamPage() {
  return (
    <section id="team" className="team" aria-labelledby="team-title">
      <div className="wrap section">
        <div className="heading-row">
          <div>
            <p className="eyebrow">Bengaluru office</p>
            <h1 id="team-title">Meet the CDC team</h1>
          </div>
          <div className="team-links">
            <a href="#jais-internships" className="inline-link">
              Jais internships <ArrowDown />
            </a>
            <Link href="/students#student-coordinators" prefetch={false} className="inline-link">
              Student coordinators <ArrowRight aria-hidden />
            </Link>
            <a href={links.team} className="inline-link">
              Institute directory <ArrowUpRight />
            </a>
          </div>
        </div>
        <Directory people={staff} layout="staff" />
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
