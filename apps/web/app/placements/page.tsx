import type { Metadata } from "next";
import { Placements } from "../../components/placements";
import { PlacementHighlights } from "../../components/placement-highlights";

export const metadata: Metadata = {
  title: "Placement statistics",
  description:
    "Explore RGIPT placement figures by season and field, read the institute reports and see student placement highlights.",
};

export default function PlacementsPage() {
  return (
    <>
      <Placements />
      <PlacementHighlights />
    </>
  );
}
