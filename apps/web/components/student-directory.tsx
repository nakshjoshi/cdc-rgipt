"use client";

import { ChevronDown, Mail, Phone, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { branchNames, coordinators, departmentNames } from "../content/coordinators";
import { Portrait } from "./portrait";

const departments = [
  { code: "All", name: "All departments", count: coordinators.length },
  ...Object.entries(departmentNames).map(([code, name]) => ({
    code,
    name,
    count: coordinators.filter((person) => person.department === code).length,
  })),
];
const branchCodes = new Set(Object.keys(branchNames).map((code) => code.toLowerCase()));
const departmentCodes = new Set(coordinators.map((person) => person.department.toLowerCase()));
const previewSize = 6;

export function StudentDirectory() {
  const [department, setDepartment] = useState("All");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const section = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const term = query.trim().toLowerCase();
  const matches = coordinators.filter((person) => {
    if (department !== "All" && person.department !== department) return false;
    // A search for CSE selects that branch. The CSE filter includes all its branches.
    if (branchCodes.has(term)) return person.branch.toLowerCase() === term;
    if (departmentCodes.has(term)) return person.department.toLowerCase() === term;
    return [
      person.name,
      person.email,
      departmentNames[person.department],
      branchNames[person.branch],
    ].some((value) => value?.toLowerCase().includes(term));
  });
  const canExpand = department === "All" && !term && matches.length > previewSize;
  const visible = canExpand && !expanded ? matches.slice(0, previewSize) : matches;

  function filterDepartment(code: string) {
    setDepartment(code);
    // The desktop department list stays visible as the user reads a long list.
    if (section.current && section.current.getBoundingClientRect().top < 0) {
      section.current.scrollIntoView({ block: "start" });
    }
  }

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
      requestAnimationFrame(() => list.current?.children[previewSize]?.querySelector("a")?.focus());
    }
  }

  return (
    <section
      ref={section}
      id="student-coordinators"
      className="student-directory"
      aria-labelledby="coordinators-title"
    >
      <div className="heading-row">
        <h2 id="coordinators-title">Bengaluru student coordinators</h2>
        <div className="directory-search">
          <Search size={19} />
          <input
            ref={search}
            type="search"
            aria-label="Search coordinators by name, branch, department or email"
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
      <div className="directory-layout">
        <div className="directory-filters">
          <span id="department-label">Department</span>
          <div role="group" aria-labelledby="department-label">
            {departments.map(({ code, name, count }) => (
              <button
                key={code}
                type="button"
                aria-pressed={department === code}
                aria-controls="coordinator-results"
                onClick={() => filterDepartment(code)}
              >
                {name}
                <span>{count}</span>
              </button>
            ))}
          </div>
          <div className="department-select">
            <select
              aria-labelledby="department-label"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
            >
              {departments.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </div>
        </div>
        <div className="directory-results">
          <p role="status">
            {visible.length} of {coordinators.length} coordinators
            {department !== "All" &&
              ` · ${departments.find((item) => item.code === department)?.name}`}
          </p>
          <ul className="student-list" id="coordinator-results" ref={list}>
            {visible.map((person) => (
              <li key={person.email}>
                <div className="coordinator-heading">
                  <Portrait photo={person.photo} />
                  <div>
                    <strong>{person.name}</strong>
                    <span className="branch">
                      <span className="sr-only">Branch </span>
                      {branchNames[person.branch]}
                    </span>
                  </div>
                </div>
                <div className="coordinator-links">
                  <a
                    href={`mailto:${person.email}`}
                    aria-label={`Email ${person.name} at ${person.email}`}
                  >
                    <Mail size={16} /> {person.email}
                  </a>
                  <a
                    href={`tel:${person.phone.replaceAll(" ", "")}`}
                    aria-label={`Call ${person.name} on ${person.phone}`}
                  >
                    <Phone size={16} /> {person.phone}
                  </a>
                </div>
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
              {expanded
                ? "Show fewer coordinators"
                : `Show all ${coordinators.length} coordinators`}
              <ChevronDown size={18} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
