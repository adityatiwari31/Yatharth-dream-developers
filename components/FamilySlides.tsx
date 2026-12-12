"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, StarIcon } from "./Icons";
import type { StoryJSON } from "@/lib/villaTypes";

/**
 * "What families say" on the home page: a photo with a few words, one family at a time.
 * The slides move on by themselves every few seconds; the arrows and dots also work.
 * Everything here is written and uploaded by the owner in /admin → Home page. It does not read the customer reviews.
 */
export default function FamilySlides({ stories, every = 6000 }: { stories: StoryJSON[]; every?: number }) {
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(1); // photos put on the page so far (the rest wait for their turn)
  const [paused, setPaused] = useState(false);
  const count = stories.length;
  const go = (i: number) => setIndex(((i % count) + count) % count);

  useEffect(() => {
    if (count < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, every);
    return () => window.clearInterval(timer);
  }, [count, paused, every]);

  useEffect(() => setReached((n) => Math.max(n, Math.min(count, index + 2))), [index, count]);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {/* All slides share one grid cell, so the box is as tall as the tallest slide and never jumps. */}
      <div className="card grid overflow-hidden">
        {stories.map((s, i) => {
          const current = i === index;
          return (
            <figure
              key={i}
              aria-hidden={current ? undefined : true}
              className={`col-start-1 row-start-1 m-0 grid items-center gap-5 p-5 transition duration-700 ease-out sm:grid-cols-[1.15fr_.85fr] sm:gap-10 sm:p-8 ${
                current ? "opacity-100" : "pointer-events-none translate-x-6 opacity-0"
              }`}
            >
              <div className="order-2 sm:order-1">
                {s.rating > 0 && (
                  <span className="inline-flex gap-0.5 text-star" role="img" aria-label={`${s.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} className="h-4 w-4" filled={n <= s.rating} />
                    ))}
                  </span>
                )}
                {s.text && <blockquote className="mt-3 text-[1rem] leading-relaxed text-ink/90 sm:text-[1.08rem]">“{s.text}”</blockquote>}
                {(s.name || s.detail) && (
                  <figcaption className="mt-4">
                    {s.name && <span className="block font-semibold">{s.name}</span>}
                    {s.detail && <span className="block text-[0.9rem] text-muted">{s.detail}</span>}
                  </figcaption>
                )}
              </div>
              <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-2xl bg-cream sm:order-2 sm:aspect-square">
                {s.image.url && i < reached && (
                  <Image src={s.image.url} alt={s.name ? `Photo of ${s.name}` : ""} fill sizes="(max-width: 639px) 82vw, (max-width: 1263px) 36vw, 440px" className="object-cover" unoptimized={!s.image.url.includes("res.cloudinary.com")} />
                )}
              </div>
            </figure>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous family" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brass hover:text-brass">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center">
            {/* each dot sits in a button big enough for a thumb */}
            {stories.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show family ${i + 1} of ${count}`}
                aria-current={i === index ? "true" : undefined}
                className="group grid h-8 w-6 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all ${i === index ? "w-5 bg-brass" : "w-2 bg-line-strong group-hover:bg-brass/60"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next family" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brass hover:text-brass">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
