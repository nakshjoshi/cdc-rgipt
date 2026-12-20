"use client";

import { ChevronDown, Mail, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { coordinators } from "../content/coordinators";
import { Portrait } from "./portrait";

const departments = ["All", ...new Set(coordinators.map((person) => person.department))];
const codes = new Set(
  coordinators.flatMap(({ department, branch }) =>
    [department, branch].map((value) => value?.toLowerCase()),
  ),
);
const previewSize = 6;

export function StudentDirectory() {
  const [department, setDepartment] = useState("All");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const term = query.trim().toLowerCase();
  const matches = coordinators.filter((person) => {
    if (department !== "All" && person.department !== department) return false;
    // An exact code such as "IT" should not match the middle of a student's name.
    if (codes.has(term)) {
      return person.branch?.toLowerCase() === term || person.department.toLowerCase() === term;
    }
    return [person.name, person.department, person.branch, person.email].some((value) =>
      value?.toLowerCase().includes(term),
    );
  });
  const canExpand = department === "All" && !term && matches.length > previewSize;
  const visible = canExpand && !expanded ? matches.slice(0, previewSize) : matches;

  function resetFilters() {
    setDepartment("All");
    setQuery("");
    search.current?.focus();
  }

  function toggleList() {
    setExpanded(!expanded);
    if (expanded) {
      list.current?.querySelector("a")?.focus();
    } else {
      // Continue keyboard navigation from the first newly revealed contact.
      requestAnimationFrame(() => list.current?.querySelectorAll("a")[previewSize]?.focus());
    }
  }

  return (
    <section
      id="student-coordinators"
      className="student-directory"
      aria-labelledby="coordinators-title"
    >
      <div className="heading-row">
        <h3 id="coordinators-title">Bengaluru student coordinators</h3>
        <div className="directory-search">
          <Search size={19} />
          <input
            ref={search}
            type="search"
            aria-label="Search coordinators by name, branch or email"
            placeholder="Search by name or branch"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      <div className="directory-filters">
        <div role="group" aria-label="Filter by department">
          {departments.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={department === item}
              onClick={() => setDepartment(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p role="status">
          {visible.length} of {coordinators.length} coordinators
        </p>
      </div>
      <ul className="student-list" id="coordinator-results" ref={list}>
        {visible.map((person) => (
          <li key={person.email}>
            <a href={`mailto:${person.email}`}>
              <Portrait photo={person.photo} />
              <span>
                <strong>{person.name}</strong>
                <span className="student-email">
                  <Mail size={14} /> {person.email}
                </span>
              </span>
              <span className="branch">
                <span className="sr-only">Department </span>
                {person.department}
                {person.branch && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="sr-only"> Branch </span>
                    {person.branch}
                  </>
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {!matches.length && (
        <div className="directory-empty">
          <p>No coordinators match this search.</p>
          <button type="button" className="inline-link" onClick={resetFilters}>
            Clear filters
          </button>
        </div>
      )}
      {canExpand && (
        <button
          type="button"
          className="toggle-coordinators inline-link"
          aria-expanded={expanded}
          aria-controls="coordinator-results"
          onClick={toggleList}
        >
          {expanded ? "Show fewer coordinators" : `Show all ${coordinators.length} coordinators`}
          <ChevronDown size={18} />
        </button>
      )}
    </section>
  );
}
