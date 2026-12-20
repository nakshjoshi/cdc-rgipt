"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useState } from "react";
import { photos } from "../content/campus";

export function CampusGallery() {
  const [index, setIndex] = useState(0);
  const move = (direction: number) =>
    setIndex((i) => (i + direction + photos.length) % photos.length);
  return (
    <figure
      className="gallery"
      aria-label="Bengaluru campus photographs"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
    >
      <div className="gallery-photos">
        {photos.map((photo, i) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            preload={i === 0}
            aria-hidden={i !== index}
            className={i === index ? "visible" : ""}
          />
        ))}
      </div>
      <figcaption>
        <span aria-live="polite">
          <MapPin size={17} />
          {photos[index].caption}, Bengaluru
        </span>
        <div className="controls">
          <button aria-label="Previous campus photo" onClick={() => move(-1)}>
            <ChevronLeft size={20} />
          </button>
          <button aria-label="Next campus photo" onClick={() => move(1)}>
            <ChevronRight size={20} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
