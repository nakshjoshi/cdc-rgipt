"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CampusMedia } from "../content/campus";

export function CampusGallery({ media }: { media: CampusMedia }) {
  const gallery = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(true);
  const [inView, setInView] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const photos = media.kind === "slideshow" ? media.photos : [media.poster];
  const multiple = photos.length > 1;
  const playing = inView && !paused;
  const label = media.kind === "video" ? "campus video" : "slideshow";

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(motion.matches);
    const respectMotion = () => {
      if (motion.matches) setPaused(true);
    };
    let visible = false;
    const update = () => setInView(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(gallery.current!);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", respectMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", respectMotion);
    };
  }, []);

  useEffect(() => {
    if (media.kind === "slideshow") {
      if (!playing || !multiple) return;
      const timer = window.setInterval(
        () => setIndex((current) => (current + 1) % media.photos.length),
        media.intervalMs,
      );
      return () => window.clearInterval(timer);
    }

    const player = video.current;
    if (!player || !playing) return;
    let cancelled = false;
    player.play().catch(() => {
      if (!cancelled) setPaused(true);
    });
    return () => {
      cancelled = true;
      player.pause();
    };
  }, [media, multiple, playing]);

  function move(direction: number) {
    setPaused(true);
    setIndex((current) => (current + direction + photos.length) % photos.length);
  }

  return (
    <figure
      ref={gallery}
      className="gallery"
      aria-label="RGIPT campuses"
      onKeyDown={(event) => {
        if (!multiple) return;
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
    >
      <div className="gallery-media">
        {photos.map((photo, i) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            aria-hidden={i !== index}
            style={{ objectPosition: photo.position }}
          />
        ))}
        {media.kind === "video" && !videoFailed && (
          <video
            ref={video}
            src={media.src}
            poster={media.poster.src}
            muted
            playsInline
            loop
            preload="none"
            aria-hidden="true"
            onError={() => setVideoFailed(true)}
          />
        )}
      </div>
      <figcaption className="wrap">
        <span className="photo-caption" aria-live={paused ? "polite" : "off"}>
          <MapPin size={17} aria-hidden />
          {photos[index].caption}
        </span>
        {multiple && (
          <span className="slide-markers" aria-hidden="true">
            {photos.map((photo, i) => (
              <span key={photo.src} className={i === index ? "current" : ""} />
            ))}
          </span>
        )}
        <div className="gallery-controls">
          {(multiple || (media.kind === "video" && !videoFailed)) && (
            <button
              type="button"
              aria-label={`${paused ? "Play" : "Pause"} ${label}`}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={16} fill="currentColor" />
              ) : (
                <Pause size={16} fill="currentColor" />
              )}
            </button>
          )}
          {multiple && (
            <>
              <button type="button" aria-label="Previous campus photo" onClick={() => move(-1)}>
                <ChevronLeft size={21} />
              </button>
              <button type="button" aria-label="Next campus photo" onClick={() => move(1)}>
                <ChevronRight size={21} />
              </button>
            </>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
