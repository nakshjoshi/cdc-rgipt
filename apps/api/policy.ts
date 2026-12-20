export type Actor = {
  username: string;
  role: "student" | "staff" | "admin" | "leadership";
  sections: string[];
};
export class Problem extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function requireRole(actor: Actor, ...roles: string[]) {
  if (!roles.includes(actor.role))
    throw new Problem(403, "You do not have permission for this action.");
}
export function checkSection(actor: Actor, section: string) {
  if (
    actor.role === "student" &&
    (!actor.sections.includes(section) ||
      ["contact", "people"].includes(section))
  )
    throw new Problem(403, "This section is not assigned to you.");
}
