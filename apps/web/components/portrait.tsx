import Image from "next/image";
import { UserRound } from "lucide-react";

export function Portrait({ photo }: { photo?: string }) {
  return (
    <span className="portrait" aria-hidden="true">
      {photo ? (
        <Image src={`/images/${photo}.webp`} alt="" fill />
      ) : (
        <UserRound size={30} strokeWidth={1.4} />
      )}
    </span>
  );
}
