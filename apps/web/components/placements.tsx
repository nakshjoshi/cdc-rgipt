import { ArrowUpRight, FileText } from "lucide-react";
import { placementIndex, placementReports } from "../content/placements";
import { PlacementExplorer } from "./placement-explorer";
import styles from "./placements.module.css";

export function Placements() {
  return (
    <section
      id="placements"
      className={`wrap section ${styles.placements}`}
      aria-labelledby="placements-title"
    >
      <PlacementExplorer />
      <div className={styles.archive}>
        <div className={styles.archiveHeader}>
          <h2>Placement reports</h2>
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
    </section>
  );
}
