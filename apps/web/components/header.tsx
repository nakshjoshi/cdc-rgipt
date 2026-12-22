"use client";

import Image from "next/image";
import { Mail, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation } from "../content/campus";
import { ThemeToggle } from "./theme-toggle";

const sectionIds = [...navigation.map(({ id }) => id), "contact"];

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const bar = progress.current!;
    const topBar = header.current!;
    const root = document.documentElement;
    let frame = 0;
    let currentId = "";

    function update() {
      frame = 0;
      const height = root.clientHeight;
      const range = Math.max(0, root.scrollHeight - height);
      const y = Math.max(0, window.scrollY);
      const atBottom = range > 0 && y >= range - 1;
      const fraction = atBottom ? 1 : range ? y / range : 0;
      const headerHeight = topBar.offsetHeight;
      const marker = headerHeight + Math.min(280, (height - headerHeight) * 0.28);

      // A live refresh can replace section nodes. Read their current positions,
      // including when a short final section can't reach the header.
      let next = "home";
      if (atBottom) {
        next = "contact";
      } else if (y > 0) {
        for (const id of sectionIds) {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= marker) next = id;
        }
      }

      // Show the official crest in the sticky bar once the full masthead has left the screen.
      topBar.toggleAttribute("data-pinned", topBar.getBoundingClientRect().top <= 0);
      bar.style.setProperty("--progress", String(fraction));
      bar.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
      if (currentId !== next) {
        currentId = next;
        setActive(next);
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(topBar);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, []);

  useEffect(() => {
    const compact = window.matchMedia("(max-width: 990px), (max-width: 61.875rem)");
    const closeMenu = () => setOpen(false);
    compact.addEventListener("change", closeMenu);
    return () => compact.removeEventListener("change", closeMenu);
  }, []);

  return (
    <header
      ref={header}
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap header-inner">
        <a
          href="#home"
          className="brand"
          onClick={() => setOpen(false)}
          aria-label="RGIPT Career Development Cell home"
        >
          <Image src="/images/rgipt.png" width={301} height={332} alt="" loading="eager" />
          <strong>CDC</strong>
        </a>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="main-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" aria-label="Main navigation" className={open ? "expanded" : ""}>
          {navigation.map(({ id, title }) => (
            <a
              href={"#" + id}
              key={id}
              onClick={() => setOpen(false)}
              aria-current={active === id ? "location" : undefined}
            >
              {title}
            </a>
          ))}
          <ThemeToggle />
        </nav>
        <a
          href="#contact"
          className="contact-button"
          aria-current={active === "contact" ? "location" : undefined}
          onClick={() => setOpen(false)}
        >
          <Mail size={17} /> <span>Contact us</span>
        </a>
      </div>
      <div
        ref={progress}
        className="scroll-progress"
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuenow={0}
      />
    </header>
  );
}
