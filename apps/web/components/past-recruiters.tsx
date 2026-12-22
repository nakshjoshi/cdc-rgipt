"use client";

import Image from "next/image";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { featuredTechnology, pastRecruiters } from "../content/past-recruiters";
import styles from "./past-recruiters.module.css";

const filters = ["All", "Public sector", "Technology"] as const;
type Filter = (typeof filters)[number];
const seasons = [...new Set(pastRecruiters.flatMap((item) => item.seasons ?? []))].sort().reverse();
const pageSize = 12;
const priority = new Map(featuredTechnology.map((logo, index) => [logo, index]));
const techRank = (logo?: string) => priority.get(logo ?? "") ?? priority.size;
const technologyRecruiters = pastRecruiters
  .filter((employer) => employer.technology)
  .sort((a, b) => techRank(a.logo) - techRank(b.logo));

function normalize(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

export function PastRecruiters() {
  const [filter, setFilter] = useState<Filter>("All");
  const [season, setSeason] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const searchField = useRef<HTMLInputElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const term = normalize(query);
  const directory = filter === "Technology" ? technologyRecruiters : pastRecruiters;
  const matches = directory.filter((employer) => {
    if (filter === "Public sector" && !employer.publicSector) return false;
    if (season && !employer.seasons?.includes(season)) return false;
    return (
      normalize(employer.name).includes(term) || normalize(employer.keywords ?? "").includes(term)
    );
  });
  // Keep a short final row with its preceding page, especially for public sector employers.
  const pages = Math.max(1, Math.ceil((matches.length - 2) / pageSize));
  const groups = Array.from({ length: pages }, (_, index) =>
    matches.slice(index * pageSize, index === pages - 1 ? undefined : (index + 1) * pageSize),
  );

  function showPage(index: number) {
    const el = track.current;
    if (el) el.scrollTo({ left: index * el.clientWidth });
  }

  function search(text: string) {
    setQuery(text);
    setPage(0);
  }

  return (
    <section
      id="past-recruiters"
      className={`wrap section ${styles.recruiters}`}
      aria-labelledby="past-recruiters-title"
    >
      <div className="heading-row">
        <div>
          <p className="eyebrow">Industry connections</p>
          <h2 id="past-recruiters-title">Past recruiters</h2>
        </div>
        <div className={styles.search}>
          <Search size={19} aria-hidden />
          <input
            ref={searchField}
            type="search"
            value={query}
            placeholder="Search recruiters"
            aria-label="Search recruiters"
            onChange={(event) => search(event.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear recruiter search"
              onClick={() => {
                searchField.current?.focus();
                search("");
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Recruiter sector">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => {
                if (filter === option) return showPage(0);
                setFilter(option);
                setPage(0);
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <label className={styles.season}>
          <CalendarDays size={17} aria-hidden />
          <select
            aria-label="Recruiter placement season"
            value={season}
            onChange={(event) => {
              setSeason(event.target.value);
              setPage(0);
            }}
          >
            <option value="">All seasons</option>
            {seasons.map((year) => (
              <option key={year}>{year}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
        <div className={styles.pages}>
          <span role="status" aria-atomic="true">
            {pages > 1 ? (
              <>
                <span className="sr-only">{matches.length} results. </span>
                <span className={styles.pageLabel}>Page </span>
                {page + 1} of {pages}
              </>
            ) : (
              `${matches.length} ${matches.length === 1 ? "result" : "results"}`
            )}
          </span>
          {pages > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous recruiters"
                disabled={page === 0}
                onClick={() => showPage(page - 1)}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next recruiters"
                disabled={page + 1 === pages}
                onClick={() => showPage(page + 1)}
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      </div>
      {matches.length ? (
        <div
          key={`${filter}:${season}:${query}`}
          className={styles.track}
          role="group"
          aria-label="Recruiter logos"
          tabIndex={pages > 1 ? 0 : undefined}
          ref={track}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            if (clientWidth)
              setPage(Math.min(pages - 1, Math.max(0, Math.round(scrollLeft / clientWidth))));
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") showPage(page + 1);
            else if (event.key === "ArrowLeft") showPage(page - 1);
            else if (event.key === "Home") showPage(0);
            else if (event.key === "End") showPage(pages - 1);
            else return;
            event.preventDefault();
          }}
        >
          {groups.map((items, index) => (
            <ul className={styles.grid} role="list" key={index} aria-hidden={index !== page}>
              {items.map(({ logo, name }) => (
                <li key={name} title={name}>
                  {logo ? (
                    <Image
                      src={`/images/recruiters/${logo}.webp`}
                      width={132}
                      height={60}
                      alt={name}
                    />
                  ) : (
                    <span>{name}</span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <p>No recruiters match this search and filter.</p>
          <button
            type="button"
            className="inline-link"
            onClick={() => {
              search("");
              setFilter("All");
              setSeason("");
              searchField.current?.focus();
            }}
          >
            Reset filters
          </button>
        </div>
      )}
      <p className={styles.note}>
        {filter === "Public sector" &&
          "Includes public sector enterprises and government-owned subsidiaries. "}
        {filter === "Technology" &&
          "Includes software, data and AI, digital platforms, electronics and IT services. "}
        Season lists include campus and off-campus offers.
      </p>
    </section>
  );
}
