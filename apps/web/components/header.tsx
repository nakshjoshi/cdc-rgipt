"use client";

import Image from "next/image";
import { Mail, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation } from "../content/campus";

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = [
      ...navigation.map(({ id }) => document.getElementById(id)!),
      document.getElementById("contact")!,
    ];
    function update() {
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        setActive("contact");
        return;
      }
      const current = sections.filter((el) => el.getBoundingClientRect().top <= 125).at(-1);
      setActive(current?.id ?? "home");
    }
    const compact = window.matchMedia("(max-width: 990px), (max-width: 61.875rem)");
    const closeMenu = () => setOpen(false);
    compact.addEventListener("change", closeMenu);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      compact.removeEventListener("change", closeMenu);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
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
          <span className="brand-name">
            <strong>RGIPT</strong>
            <span>Career Development Cell</span>
          </span>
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
    </header>
  );
}
