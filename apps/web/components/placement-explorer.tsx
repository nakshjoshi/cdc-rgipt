"use client";

import {
  ArrowUpRight,
  CalendarDays,
  ChartBar,
  ChevronDown,
  FileText,
  Info,
  Table2,
} from "lucide-react";
import { useState } from "react";
import { percentage, placementReports, type PlacementReport } from "../content/placements";
import styles from "./placements.module.css";

function ReportSummary({ report }: { report: PlacementReport }) {
  const historical = report.basis === "Employer rows";
  const placed = historical
    ? report.fields.reduce((total, row) => total + row.placed, 0)
    : report.placed;
  const management = report.fields.find((row) => row.field === "MBA")?.placed;
  const stats = historical
    ? [
        { label: "Engineering placements", value: management == null ? null : placed - management },
        { label: "MBA placements", value: management },
      ]
    : [
        { label: "Recruiters listed", value: report.recruitersListed },
        { label: "Multiple offers", value: report.multipleOffers },
      ];

  return (
    <div className={styles.summary}>
      <p className={styles.date}>
        {report.date.startsWith("Graduating") ? report.date : `As of ${report.date}`}
      </p>
      <div className={styles.figures}>
        <div>
          <strong>{placed}</strong>
          <p>{historical ? "Reported placements" : "Students placed"}</p>
        </div>
        {!historical && (
          <div className={styles.rate}>
            <svg viewBox="0 0 104 104" aria-hidden="true">
              <circle cx="52" cy="52" r="47" />
              <circle
                cx="52"
                cy="52"
                r="47"
                pathLength="100"
                strokeDasharray={`${(placed / report.cohort) * 100} 100`}
              />
            </svg>
            <span>
              {percentage(placed, report.cohort)}
              <small>{report.publishedRate == null ? "Placed" : "Calculated"}</small>
            </span>
          </div>
        )}
      </div>
      <p className={styles.basis}>
        {historical
          ? "Sum of the placement counts in the report’s employer tables."
          : report.basis === "Opted in"
            ? `${report.cohort} students opted for jobs`
            : `${report.cohort} students were eligible`}
      </p>
      <dl className={styles.metrics}>
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function FieldChart({ report }: { report: PlacementReport }) {
  const max = Math.max(
    ...report.fields.map((row) => ("cohort" in row ? row.cohort : row.placed)),
    1,
  );
  return (
    <div className={styles.plot}>
      <div className={styles.legend}>
        <span>{report.basis === "Employer rows" ? "Reported placements" : "Placed"}</span>
        {report.basis !== "Employer rows" && <span>{report.basis}</span>}
      </div>
      <ul className={styles.bars}>
        {report.fields.map((row) => (
          <li key={row.field}>
            <span>{row.field}</span>
            <div className={styles.track} aria-hidden="true">
              {"cohort" in row && <i style={{ width: `${(100 * row.cohort) / max}%` }} />}
              <b style={{ width: `${(100 * row.placed) / max}%` }} />
            </div>
            <span className={styles.barValue}>
              <strong>{row.placed}</strong>
              <span className="sr-only"> placed</span>
              {"cohort" in row && (
                <>
                  <span aria-hidden="true"> / </span>
                  <span className="sr-only"> out of </span>
                  {row.cohort}
                  <span className="sr-only"> {report.basis.toLowerCase()}</span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FieldTable({ report }: { report: PlacementReport }) {
  const historical = report.basis === "Employer rows";
  const median = historical && report.fields.some((row) => row.medianCTC != null);
  return (
    <div className={styles.tableView}>
      <table>
        <caption className="sr-only">{report.season} placements by field</caption>
        <thead>
          <tr>
            <th scope="col">Field</th>
            <th scope="col">Placed</th>
            {historical ? (
              <>
                <th scope="col">Avg. CTC</th>
                {median && <th scope="col">Median CTC</th>}
              </>
            ) : (
              <th scope="col">{report.basis}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {report.fields.map((row) => (
            <tr key={row.field}>
              <th scope="row">{row.field}</th>
              <td>{row.placed}</td>
              {"cohort" in row ? (
                <td>{row.cohort}</td>
              ) : (
                <>
                  <td>{row.averageCTC?.toFixed(2) ?? "—"}</td>
                  {median && <td>{row.medianCTC?.toFixed(2) ?? "—"}</td>}
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {historical && (
        <p>
          Cost to company (CTC) in ₹ lakh per year.
          {report.season === "2021–22" &&
            " Engineering counts include B.Tech and M.Tech. Engineering CTC covers B.Tech only."}
          {median && " A dash marks a group with fewer than ten reported placements."}
        </p>
      )}
    </div>
  );
}

function ReportNote({ report }: { report: PlacementReport }) {
  if (report.basis === "Employer rows") {
    return (
      <>
        {report.season === "2023–24" && "Placements were in progress on the report date. "}
        RGIPT gives no cohort total or unique student count for this batch, so no rate is shown.
      </>
    );
  }
  if (report.publishedRate != null) {
    return (
      <>
        The PDF reports {report.publishedRate}%. Dividing {report.placed} by {report.cohort} gives{" "}
        {percentage(report.placed, report.cohort)}. The report does not explain the difference.
      </>
    );
  }
  return (
    <>
      {report.offCampusOffers != null &&
        `The total includes ${report.offCampusOffers} off-campus offers. `}
      {report.basis === "Opted in"
        ? "The rate uses students who opted for jobs. Earlier reports used all eligible students."
        : "The rate uses all eligible students listed in the report."}
    </>
  );
}

export function PlacementExplorer() {
  const [season, setSeason] = useState(placementReports[0].season);
  const [table, setTable] = useState(false);
  const report = placementReports.find((item) => item.season === season)!;
  const historical = report.basis === "Employer rows";

  return (
    <>
      <div className={styles.header}>
        <div>
          <p className="eyebrow">Career outcomes</p>
          <h1 id="placements-title">Placement statistics</h1>
        </div>
        <div className={styles.actions}>
          <label className={styles.year}>
            <CalendarDays size={18} />
            <select
              aria-label="Placement year"
              value={season}
              onChange={(event) => setSeason(event.target.value)}
            >
              {placementReports.map((item) => (
                <option key={item.season} value={item.season}>
                  {item.season}
                </option>
              ))}
            </select>
            <ChevronDown size={17} />
          </label>
          <a
            className="button primary"
            href={report.pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View PDF for ${season}, ${report.sizeKB} KB, opens in a new tab`}
          >
            <FileText /> View PDF <ArrowUpRight />
          </a>
        </div>
      </div>
      <p className="sr-only" role="status">
        {report.season} data, {report.date}.{" "}
        {historical ? "Employer totals." : `${report.placed} of ${report.cohort} placed.`}
      </p>
      <div className={styles.explorer}>
        <ReportSummary report={report} />
        <div className={styles.analysis}>
          <div className={styles.chartHeader}>
            <h2>Placements by field</h2>
            <div className={styles.switcher} role="group" aria-label="View placements by field">
              <button
                type="button"
                aria-label="Chart"
                aria-pressed={!table}
                onClick={() => setTable(false)}
              >
                <ChartBar size={17} />
                <span>Chart</span>
              </button>
              <button
                type="button"
                aria-label="Table"
                aria-pressed={table}
                onClick={() => setTable(true)}
              >
                <Table2 size={17} />
                <span>Table</span>
              </button>
            </div>
          </div>
          {table ? <FieldTable report={report} /> : <FieldChart report={report} />}
          <p className={styles.note}>
            <Info size={17} />
            <span>
              <ReportNote report={report} />
            </span>
          </p>
        </div>
      </div>
      <details className={styles.methods}>
        <summary>
          How to read these figures <ChevronDown size={18} />
        </summary>
        <div>
          {historical ? (
            <p>
              RGIPT lists placement counts by employer and programme. We add the rows within each
              field. A student with more than one placement may appear more than once. The table
              shows published programme averages where at least ten placements are listed.
            </p>
          ) : (
            <>
              <p>
                We divide students placed by the number{" "}
                {report.basis === "Opted in" ? "who opted for a job" : "eligible for placement"} and
                round to one decimal place. The figures cover the programmes in the RGIPT report.
                They do not separate campuses.
              </p>
              <p>
                Computer science and IT includes design and dual-degree tracks where listed.
                Chemical engineering includes its specialisations. Electrical and electronics
                combines the electrical and communication tracks where both are listed.
              </p>
              <p>
                The recruiter count comes from the numbered list in the PDF. RGIPT reports multiple
                offers separately from students placed.
                {report.season === "2024–25" &&
                  " The 13 multiple offers are the sum of the numeric entries in that column."}
              </p>
            </>
          )}
        </div>
      </details>
    </>
  );
}
