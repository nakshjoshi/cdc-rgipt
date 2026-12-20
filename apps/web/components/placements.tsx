import { ArrowUpRight, FileText, MapPin } from "lucide-react";
import { bengaluruReport } from "../content/campus";
import { placementIndex, placementReports, percentage } from "../content/placements";
import { PlacementExplorer } from "./placement-explorer";
import styles from "./placements.module.css";

export function Placements() {
  const campus = bengaluruReport;

  return (
    <section
      id="placements"
      className={`wrap section ${styles.placements}`}
      aria-labelledby="placements-title"
    >
      <PlacementExplorer />
      <div className={styles.archive}>
        <div className={styles.archiveHeader}>
          <h3>Placement reports</h3>
          <a href={placementIndex} className="inline-link">
            RGIPT archive <ArrowUpRight />
          </a>
        </div>
        <ul>
          {placementReports.map(({ season, pdf, sizeKB }) => (
            <li key={season}>
              <a href={pdf} target="_blank" rel="noopener noreferrer">
                <FileText size={21} />
                <span>
                  {season}
                  <small>PDF · {sizeKB} KB</small>
                </span>
                <ArrowUpRight size={16} />
                <span className="sr-only">Opens in a new tab</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <aside className={styles.campus} aria-label="Separate Bengaluru campus report">
        <MapPin size={21} />
        <div>
          <h3>Bengaluru campus · {campus.season}</h3>
          <p>
            RGIPT’s annual report records{" "}
            <strong>
              {campus.placed} of {campus.eligible}
            </strong>{" "}
            eligible students placed at Bengaluru ({percentage(campus.placed, campus.eligible)}).
          </p>
        </div>
        <a href={campus.source} target="_blank" rel="noopener noreferrer">
          <span>
            Annual report, p. {campus.printedPage}
            <small>PDF · {campus.size}</small>
          </span>
          <ArrowUpRight size={17} />
          <span className="sr-only">Opens in a new tab</span>
        </a>
      </aside>
    </section>
  );
}
