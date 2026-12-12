"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Slide = { url: string; alt: string; widths?: [number, string][] }; // widths: ready-made smaller copies, for a photo that is not on Cloudinary

const onCloudinary = (url: string) => url.includes("res.cloudinary.com") && url.includes("/upload/");

/**
 * The frame is square, so Cloudinary is asked for a square cut of the photo at the width the screen needs
 * (the same kind of request the admin thumbnails already use). The visitor then downloads only the part of
 * the photo that is shown, and it is sharp whatever shape the uploaded photo has.
 */
function squareFromCloudinary({ src, width }: { src: string; width: number }) {
  const side = Math.min(width, 1200); // the frame is never wider than about 520 px, so nothing larger is needed
  return src.replace("/upload/", `/upload/c_fill,w_${side},h_${side},q_auto,f_auto/`);
}

/**
 * The photos beside the headline on the home page. They take turns every few seconds with a soft cross-fade.
 * The owner chooses them in /admin → Home page.
 *
 * Only the first photo is part of the page load (and it is fetched first, because on a phone it is the main
 * thing on the screen). Each following photo is fetched after the page has finished loading, shortly before
 * its turn, so adding more photos does not make the page slower to open.
 */
export default function HeroSlides({ slides, every = 4000 }: { slides: Slide[]; every?: number }) {
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(1); // how many photos have been put on the page so far
  const photos = useRef<(HTMLImageElement | null)[]>([]);
  const current = useRef(0);
  const count = slides.length;

  useEffect(() => {
    current.current = index;
  }, [index]);

  // Take turns (not while the tab is in the background, and not for visitors who ask for less motion).
  // A photo gets its turn only once it has arrived: on a slow connection the current photo simply stays longer.
  // A photo that cannot be downloaded is passed over.
  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      for (let k = 1; k < count; k++) {
        const next = (current.current + k) % count;
        const photo = photos.current[next];
        if (!photo) return setReached((n) => Math.max(n, next + 1)); // not on the page yet: put it there, look again next time
        if (!photo.complete) return; // still arriving
        if (photo.naturalWidth > 0) return setIndex(next);
      }
    }, every);
    return () => window.clearInterval(timer);
  }, [count, every]);

  // Fetch the next photo ahead of its turn, but never before the page itself has finished loading.
  useEffect(() => {
    if (count < 2) return;
    let wait = 0;
    const fetchNext = () => {
      wait = window.setTimeout(() => setReached((n) => Math.max(n, Math.min(count, index + 2))), index === 0 ? 1000 : 0);
    };
    if (document.readyState === "complete") fetchNext();
    else window.addEventListener("load", fetchNext, { once: true });
    return () => {
      window.clearTimeout(wait);
      window.removeEventListener("load", fetchNext);
    };
  }, [index, count]);

  const show = (i: number) => {
    setReached((n) => Math.max(n, i + 1));
    setIndex(i);
  };

  return (
    <>
      {slides.map((s, i) =>
        i < reached ? (
          <Image
            key={s.url + i}
            src={s.url}
            alt={i === index ? s.alt : ""}
            aria-hidden={i === index ? undefined : true}
            fill
            priority={i === 0}
            fetchPriority={i === 0 ? "high" : undefined}
            // On phones this says a little less than the real width (about 92vw). The photo is still shown at about
            // twice the screen's dots, which looks sharp, and it is a quarter to a half lighter to download.
            sizes="(max-width: 500px) 62vw, (max-width: 1023px) 460px, (max-width: 1280px) 42vw, 520px"
            className={`object-cover transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}
            loader={
              onCloudinary(s.url)
                ? squareFromCloudinary
                : s.widths
                  ? ({ width }) => (s.widths!.find(([w]) => w >= width) ?? s.widths![s.widths!.length - 1])[1]
                  : undefined
            }
            unoptimized={!onCloudinary(s.url) && !s.widths}
            ref={(el) => {
              photos.current[i] = el;
            }}
          />
        ) : null,
      )}
      {count > 1 && (
        <div className="absolute inset-x-0 top-0.5 z-10 flex justify-center">
          {/* each dot sits in a button big enough for a thumb */}
          {slides.map((s, i) => (
            <button
              key={s.url + i}
              type="button"
              onClick={() => show(i)}
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === index ? "true" : undefined}
              className="group grid h-7 w-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full shadow-[0_0_0_1px_rgba(16,32,63,.35),0_1px_3px_rgba(16,32,63,.35)] transition-all ${i === index ? "w-5 bg-white" : "w-1.5 bg-white/85 group-hover:bg-white"}`} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
