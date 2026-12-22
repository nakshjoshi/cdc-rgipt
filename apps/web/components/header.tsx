"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation } from "../content/campus";
import { ThemeToggle } from "./theme-toggle";

// Fragments from the original single-page site never reach the server.
const oldBookmarks = new Map([
  ...navigation
    .filter(({ href }) => href !== "/" && !href.includes("#"))
    .map(({ id, href }) => [id, href] as const),
  ["facilities", "/recruiters#facilities"],
  ["past-recruiters", "/recruiters#past-recruiters"],
  ["placement-highlights", "/placements#placement-highlights"],
  ["student-coordinators", "/students#student-coordinators"],
  ["jais-internships", "/team#jais-internships"],
]);

// Next can preserve the scroll offset when a link targets the current page.
function returnToTop(event: { preventDefault(): void }) {
  event.preventDefault();
  if (window.location.hash) {
    window.history.pushState(null, "", window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0 });
}

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [homeLocation, setHomeLocation] = useState("/");
  const active = pathname === "/" ? homeLocation : pathname;
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    function followBookmark() {
      const destination = oldBookmarks.get(window.location.hash.slice(1));
      if (destination) window.location.replace(destination);
    }
    followBookmark();
    window.addEventListener("hashchange", followBookmark);
    return () => window.removeEventListener("hashchange", followBookmark);
  }, [pathname]);

  useEffect(() => {
    const bar = progress.current!;
    const topBar = header.current!;
    const root = document.documentElement;
    let frame = 0;

    function update() {
      frame = 0;
      const height = root.clientHeight;
      const range = Math.max(0, root.scrollHeight - height);
      const y = Math.max(0, window.scrollY);
      const atBottom = range > 0 && y >= range - 1;
      const fraction = atBottom ? 1 : range ? y / range : 0;
      if (pathname === "/") {
        const headerHeight = topBar.offsetHeight;
        const marker = headerHeight + Math.min(280, (height - headerHeight) * 0.28);
        const about = document.getElementById("about")?.getBoundingClientRect();
        const contact = document.getElementById("contact")?.getBoundingClientRect();
        if (contact && (atBottom || contact.top <= marker)) setHomeLocation("/#contact");
        else if (about && about.top <= marker && about.bottom > marker) setHomeLocation("/#about");
        else setHomeLocation("/");
      }

      // Show the official crest in the sticky bar once the full masthead has left the screen.
      topBar.toggleAttribute("data-pinned", topBar.getBoundingClientRect().top <= 0);
      bar.style.setProperty("--progress", String(fraction));
      bar.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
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
  }, [pathname]);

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
        <Link
          prefetch={false}
          href="/"
          className="brand"
          onNavigate={pathname === "/" ? returnToTop : undefined}
          onClick={() => setOpen(false)}
          aria-label="RGIPT Career Development Cell home"
        >
          <Image src="/images/rgipt.png" width={301} height={332} alt="" loading="eager" />
          <strong>CDC</strong>
        </Link>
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
          {navigation.map(({ id, title, href }) => (
            <Link
              prefetch={false}
              href={href}
              key={id}
              onClick={() => setOpen(false)}
              onNavigate={pathname === href ? returnToTop : undefined}
              aria-current={
                active === href ? (href.includes("#") ? "location" : "page") : undefined
              }
            >
              {title}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
        <Link
          prefetch={false}
          href="/#contact"
          className="contact-button"
          aria-current={active === "/#contact" ? "location" : undefined}
          onClick={() => setOpen(false)}
        >
          <Mail size={17} /> <span>Contact us</span>
        </Link>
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
