"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Testimonial } from "@/lib/testimonials";
import styles from "./TestimonialCarousel.module.css";

const GAP = 18;

type Props = {
  heading: string;
  marker: string;
  items: Testimonial[];
};

export default function TestimonialCarousel({ heading, marker, items }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [index, setIndex] = useState(0);
  const [dotCount, setDotCount] = useState(Math.max(1, items.length - 1));

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const step = card ? card.getBoundingClientRect().width + GAP : 1;
    const visible = Math.max(1, Math.round((track.clientWidth + GAP) / step));
    const count = Math.max(1, items.length - visible + 1);
    const start = track.scrollLeft < 6;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 6;
    let i = Math.round(track.scrollLeft / step);
    if (end) i = count - 1;
    setAtStart(start);
    setAtEnd(end);
    setDotCount(count);
    setIndex(Math.min(Math.max(i, 0), count - 1));
  }, [items.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    track.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => measure());
    ro.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [measure]);

  const scrollByCard = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const step = card ? card.getBoundingClientRect().width + GAP : track.clientWidth;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className={styles.root}>
      <div className={styles.head}>
        <h2 className="h2">{heading}</h2>
        <div className={styles.controls}>
          <div className={`marker ${styles.marker}`}>{marker}</div>
          <div className={styles.buttons}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollByCard(-1)}
              aria-label="Previous testimonials"
              aria-disabled={atStart}
              data-off={atStart ? "true" : undefined}
            >
              ←
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollByCard(1)}
              aria-label="Next testimonials"
              aria-disabled={atEnd}
              data-off={atEnd ? "true" : undefined}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div ref={trackRef} className={styles.track} aria-label="Client testimonials">
        {items.map((t, i) => (
          <figure key={i} className={styles.card}>
            <blockquote className={styles.quote}>
              <p>“{t.quote}”</p>
            </blockquote>
            <figcaption className={styles.who}>
              <strong>{t.role}</strong>
              {t.industry}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: dotCount }).map((_, i) => (
          <span key={i} className={`${styles.dot} ${i === index ? styles.dotActive : ""}`} />
        ))}
      </div>
    </div>
  );
}
