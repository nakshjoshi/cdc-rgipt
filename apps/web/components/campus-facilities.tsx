import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { campuses } from "../content/about";
import styles from "./campus-facilities.module.css";

export function CampusFacilities() {
  return (
    <section id="facilities" className="section wrap" aria-labelledby="facilities-title">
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
