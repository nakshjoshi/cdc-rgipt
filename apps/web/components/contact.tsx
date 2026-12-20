import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { chairMailbox, links, office, staff, viceChairMailbox } from "../content/campus";
import { Mailbox } from "./mailbox";
import { Portrait } from "./portrait";
import styles from "./contact.module.css";

function Leadership({ title, email }: { title: string; email: string }) {
  const members = staff.filter((person) => person.alternateEmail === email);
  const mobile = members.length === 1 && members[0].phones?.find((p) => p.label === "Mobile");

  return (
    <div className={styles.group}>
      <div className={styles.identity}>
        <div className={styles.portraits}>
          {members.map((person) => (
            <Portrait key={person.email} photo={person.photo} />
          ))}
        </div>
        <div>
          <h3>{title}</h3>
          <p>{members.map((person) => person.name).join(" and ")}</p>
        </div>
      </div>
      <Mailbox email={email} />
      {mobile && (
        <a className={styles.phone} href={`tel:${mobile.number.replaceAll(" ", "")}`}>
          <Phone size={17} />
          <span className="sr-only">Call {members[0].name} on mobile</span>
          {mobile.number}
        </a>
      )}
    </div>
  );
}

export function Contact({ hiringEmail }: { hiringEmail: string }) {
  return (
    <section
      id="contact"
      className={`section wrap ${styles.contact}`}
      aria-labelledby="contact-title"
    >
      <div className="heading-row">
        <div>
          <p className="eyebrow">Bengaluru office</p>
          <h2 id="contact-title">Contact the CDC</h2>
        </div>
        <a href="#team" className="inline-link">
          Full team directory <ArrowUp />
        </a>
      </div>
      <div className={styles.columns}>
        <div className={styles.office}>
          <h3>Placements and internships</h3>
          <p>
            For hiring enquiries or student support at any RGIPT campus, contact the CDC office.
          </p>
          <Mailbox email={office} />
          <div className={styles.actions}>
            <a className="button secondary" href={hiringEmail}>
              Share a role <Mail />
            </a>
            <a href="#student-coordinators">
              Student coordinators <ArrowUp size={17} />
            </a>
          </div>
        </div>
        <div className={styles.leadership}>
          <Leadership title="Chairman, CDC" email={chairMailbox} />
          <Leadership title="Vice-Chairpersons, CDC" email={viceChairMailbox} />
        </div>
      </div>
      <address className={styles.address}>
        <MapPin size={23} />
        <div>
          <strong>RGIPT Bengaluru Campus</strong>
          <span>Kambalipura, Hosakote, Bengaluru, Karnataka, India</span>
        </div>
        <a className="inline-link" href={links.map}>
          Campus map <ArrowUpRight />
        </a>
      </address>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <a href={links.institute}>
          Rajiv Gandhi Institute of Petroleum Technology <ArrowUpRight size={16} />
        </a>
        <a href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
