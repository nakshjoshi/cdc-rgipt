import Image from "next/image";
import type { Recruiter } from "../content/past-recruiters";

export function RecruiterLogos({ recruiters }: { recruiters: Recruiter[] }) {
  return recruiters.map(({ logo, name }) => (
    <li key={name} title={name}>
      {logo ? (
        <Image src={`/images/recruiters/${logo}.webp`} width={132} height={60} alt={name} />
      ) : (
        <span>{name}</span>
      )}
    </li>
  ));
}
