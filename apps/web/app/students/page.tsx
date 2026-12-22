import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, FileText, Mail } from "lucide-react";
import { StudentDirectory } from "../../components/student-directory";
import { links, notices, office } from "../../content/campus";

export const metadata: Metadata = {
  title: "Student resources",
  description:
    "Find placement policies, forms, career guidance, Bengaluru student coordinators and Jais internship contacts.",
};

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

export default function StudentsPage() {
  return (
    <div className="wrap student-resources">
      <section id="students" className="section split students">
        <Image
          src="/images/graduates.webp"
          alt="RGIPT graduates at convocation"
          width={1180}
          height={742}
        />
        <div>
          <p className="eyebrow">For students</p>
          <h1>Prepare for placements</h1>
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
          <Link className="resource" href="/team#jais-internships" prefetch={false}>
            <span>
              Internship contacts<small>Jais · B.Tech years 1–3</small>
            </span>
            <ArrowRight aria-hidden />
          </Link>
          <div className="notices">
            <h2>
              <FileText size={18} /> Student notices
            </h2>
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
      <StudentDirectory />
    </div>
  );
}
