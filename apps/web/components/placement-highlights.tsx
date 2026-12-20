"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { highlights } from "../content/highlights";
import styles from "./highlights.module.css";

const total = highlights.length;
const number = (value: number) => String(value).padStart(2, "0");

export function PlacementHighlights() {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = highlights[index];
  const src = `/images/placements/${slide.id}.jpg`;
  const position = `${index + 1} of ${total}`;

  function select(value: number) {
    const next = (value + total) % total;
    setIndex(next);
    const strip = thumbnails.current;
    const item = strip?.children[next];
    if (!strip || !(item instanceof HTMLElement)) return;
    if (strip.contains(document.activeElement)) item.focus({ preventScroll: true });
    // Keep the selected thumbnail visible without moving the page vertically.
    strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
  }

  function navigate(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    switch (event.key) {
      case "ArrowRight":
        select(index + 1);
        break;
      case "ArrowLeft":
        select(index - 1);
        break;
      case "Home":
        select(0);
        break;
      case "End":
        select(total - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  const swipe = {
    onTouchStart(event: TouchEvent) {
      const point = event.touches[0];
      touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    },
    onTouchEnd(event: TouchEvent) {
      if (!touch.current) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - touch.current.x;
      const dy = point.clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        select(index + (dx < 0 ? 1 : -1));
      }
    },
  };

  const controls = (
    <div className={styles.controls}>
      <button type="button" onClick={() => select(index - 1)} aria-label="Previous poster">
        <ArrowLeft size={20} />
      </button>
      <span aria-hidden="true">
        {number(index + 1)} <span>/</span> {number(total)}
      </span>
      <button type="button" onClick={() => select(index + 1)} aria-label="Next poster">
        <ArrowRight size={20} />
      </button>
    </div>
  );

  return (
    <section
      className={styles.highlights}
      id="placement-highlights"
      aria-labelledby="highlights-title"
      aria-roledescription="carousel"
      onKeyDown={navigate}
    >
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.heading}>
          <p className="eyebrow">Class of 2027</p>
          <h2 id="highlights-title">Placement highlights</h2>
        </div>
        <button
          type="button"
          className={styles.poster}
          onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog"
          {...swipe}
        >
          <span className="sr-only">Enlarge poster. </span>
          <Image
            key={slide.id}
            src={src}
            alt={slide.alt}
            width={800}
            height={800}
            draggable={false}
          />
        </button>
        <div className={styles.info}>
          <div aria-live="polite" aria-atomic="true" className={styles.caption}>
            <span className="sr-only">Poster {position}. </span>
            <p>{slide.category}</p>
            <h3>{slide.company}</h3>
            <p>{slide.programme}</p>
          </div>
          <div className={styles.toolbar}>
            {controls}
            <button
              type="button"
              className="inline-link"
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
            >
              <Maximize2 size={17} /> Enlarge
            </button>
          </div>
        </div>
        <div
          ref={thumbnails}
          role="group"
          aria-label="Choose a placement poster"
          className={styles.thumbs}
        >
          {highlights.map((item, i) => (
            <button
              key={item.id}
              type="button"
              tabIndex={i === index ? 0 : -1}
              aria-current={index === i ? "true" : undefined}
              title={item.company + " · " + item.programme}
              aria-label={`Poster ${i + 1} of ${total}, ${item.company}, ${item.programme}`}
              onClick={() => select(i)}
            >
              <Image
                src={`/images/placements/${item.id}-thumb.webp`}
                width={144}
                height={144}
                alt=""
              />
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-labelledby="poster-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className={styles.viewerHeader}>
            <h3 id="poster-title" aria-live="polite" aria-atomic="true">
              {slide.company}
              <span className="sr-only">, poster {position}</span>
            </h3>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close poster">
              <X size={21} />
            </button>
          </div>
          <Image {...swipe} src={src} alt={slide.alt} width={800} height={800} draggable={false} />
          <div className={styles.toolbar}>
            {controls}
            <a className="inline-link" target="_blank" rel="noopener noreferrer" href={src}>
              Original <ArrowUpRight size={18} />
              <span className="sr-only">in a new tab</span>
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
