import Image from "next/image";
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { chairMailbox, links, office, staff, viceChairMailbox } from "../content/campus";
import { Mailbox } from "./mailbox";
import { Portrait } from "./portrait";
import styles from "./contact.module.css";

function Leadership({ title, email }: { title: string; email: string }) {
  const members = staff.filter((person) => person.email === email);
  const mobile = members.length === 1 && members[0].phones?.find((p) => p.label === "Mobile");

  return (
    <div className={styles.group}>
      <div className={styles.portraits}>
        {members.map((person) => (
          <Portrait key={person.name} photo={person.photo} />
        ))}
      </div>
      <div className={styles.identity}>
        <h3>{title}</h3>
        <p>{members.map((person) => person.name).join(" and ")}</p>
      </div>
      <Mailbox email={email} />
      {mobile && (
        <a className={styles.phone} href={`tel:${mobile.number.replaceAll(" ", "")}`}>
          <Phone size={17} aria-hidden />
          <span className="sr-only">Call {members[0].name} on mobile</span>
          {mobile.number}
        </a>
      )}
    </div>
  );
}

export function Contact({ hiringEmail }: { hiringEmail: string }) {
  return (
    <section id="contact" className={`wrap ${styles.contact}`} aria-labelledby="contact-title">
      <div>
        <p className="eyebrow">Bengaluru office</p>
        <h2 id="contact-title">Contact the CDC</h2>
      </div>
      <a href="#team" className={`inline-link ${styles.directory}`}>
        Full team directory <ArrowUp aria-hidden />
      </a>
      <div className={styles.columns}>
        <div className={styles.office}>
          <h3>Placements and internships</h3>
          <p>
            Contact the Bengaluru office for recruitment and student support across all RGIPT
            campuses.
          </p>
          <Mailbox email={office} />
          <a className={`button primary ${styles.share}`} href={hiringEmail}>
            Share a role <Mail aria-hidden />
          </a>
        </div>
        <div className={styles.leadership}>
          <Leadership title="Chairman, CDC" email={chairMailbox} />
          <Leadership title="Vice-Chairpersons, CDC" email={viceChairMailbox} />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.institute}>
          <div className={styles.brand}>
            <Image src="/images/rgipt.png" width={301} height={332} alt="" />
            <div>
              <strong>Career Development Cell</strong>
              <p>Rajiv Gandhi Institute of Petroleum Technology</p>
            </div>
          </div>
          <address className={styles.address}>
            <MapPin size={21} aria-hidden />
            <div>
              <strong>RGIPT Bengaluru Campus</strong>
              <p>Kambalipura, Hosakote, Bengaluru, Karnataka, India</p>
            </div>
          </address>
        </div>
        <nav className={styles.links} aria-label="Footer">
          <a href={links.institute}>
            RGIPT website <ArrowUpRight size={16} aria-hidden />
          </a>
          <a href={links.map}>
            Campus map <ArrowUpRight size={16} aria-hidden />
          </a>
          <a className={styles.top} href="#home">
            <span>Back to top</span> <ArrowUp size={17} aria-hidden />
          </a>
        </nav>
      </div>
    </footer>
  );
}
