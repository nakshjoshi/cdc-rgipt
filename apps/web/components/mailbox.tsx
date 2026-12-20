"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./contact.module.css";

export function Mailbox({ email }: { email: string }) {
  const address = useRef<HTMLSpanElement>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(""), 2500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("Copied");
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setFeedback("Copy manually");
    }
  }

  return (
    <div className={styles.mailbox}>
      <a href={`mailto:${email}`}>
        <Mail size={18} /> <span ref={address}>{email}</span>
      </a>
      <button type="button" aria-label={`Copy ${email}`} title="Copy email address" onClick={copy}>
        {feedback === "Copied" ? <Check size={17} /> : <Copy size={17} />}
        <span role="status" className={feedback === "Copied" ? "sr-only" : undefined}>
          {feedback}
        </span>
      </button>
    </div>
  );
}
