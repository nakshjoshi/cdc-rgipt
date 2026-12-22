import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { CampusFacilities } from "../../components/campus-facilities";
import { PastRecruiters } from "../../components/past-recruiters";
import { hiringSteps, links } from "../../content/campus";
import { hiringEmail } from "../../content/hiring";

export const metadata: Metadata = {
  title: "Recruit at RGIPT",
  description:
    "Share an opening, download the placement brochure, learn how to recruit at RGIPT and explore past recruiters by sector or season.",
};

export default function RecruitersPage() {
  return (
    <>
      <section className="recruiters" id="recruiters">
        <div className="section wrap">
          <div className="heading-row">
            <div>
              <p className="eyebrow">For recruiters</p>
              <h1>Hire from RGIPT</h1>
            </div>
            <div className="recruiter-actions">
              <a className="button primary" href={hiringEmail}>
                Share a role <Mail aria-hidden />
              </a>
              <a href={links.brochure} className="button secondary">
                2026–27 brochure (PDF, 66 MB) <ArrowUpRight aria-hidden />
              </a>
            </div>
          </div>
          <ol className="steps">
            {hiringSteps.map(({ title, text }, index) => (
              <li key={title}>
                <span>0{index + 1}</span>
                <h2>{title}</h2>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="recruiter-links">
            <a href="#past-recruiters" className="inline-link">
              Past recruiters <ArrowDown aria-hidden />
            </a>
            <a href="#facilities" className="inline-link">
              Campus facilities <ArrowDown aria-hidden />
            </a>
            <Link href="/#why-hire" prefetch={false} className="inline-link">
              Why hire from RGIPT? <ArrowRight aria-hidden />
            </Link>
            <Link href="/placements" prefetch={false} className="inline-link">
              Placement statistics <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>
      <PastRecruiters />
      <CampusFacilities />
    </>
  );
}
