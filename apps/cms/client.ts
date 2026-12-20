export type Actor = {
  username: string;
  role: string;
  sections: string[];
  expires?: string;
  active?: boolean;
};
export type Draft = {
  id: number;
  key: string;
  section: string;
  version: number;
  state: string;
  author: string;
  data: Record<string, any>;
  updated: string;
  previous?: Record<string, any>;
  comment?: string;
  earliest?: string;
  schedule: number;
  due?: string;
  verified?: string;
  activated?: string;
  current?: boolean;
  reviewer?: string;
  checked_at?: string;
  clearance?: string;
};
export const date = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " IST";
export async function api(path: string, data?: unknown) {
  const file = data instanceof File;
  const res = await fetch("/api/v1/" + path, {
    method: data ? "POST" : "GET",
    headers: file
      ? { "Content-Type": "application/octet-stream" }
      : { "Content-Type": "application/json" },
    body: file ? data : JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    if (res.status === 401 && path !== "login")
      window.dispatchEvent(new Event("session-ended"));
    throw Error(result.error || "Request failed");
  }
  return result;
}
export type Run = (work: () => Promise<void>, success?: string) => void;
