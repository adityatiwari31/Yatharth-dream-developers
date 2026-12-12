"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import cloudinaryLoader from "@/lib/cloudinaryLoader";
import { CloseIcon } from "./Icons";

const SEEN_KEY = "ydd:popup-seen";
const WIDTHS = [640, 960, 1200, 1600]; // the sizes Cloudinary is asked for; the browser picks the one that fits the screen
const PAUSE_MS = 1200; // the visitor sees the page first, then the picture opens
const GIVE_UP_MS = 8000; // on a very slow connection it is better to skip the picture than to interrupt someone who is already reading

/**
 * The picture that opens when someone arrives on the site, like an announcement. It takes up to 80% of the
 * screen, the page behind is dimmed and blurred, and it closes with the ×, a tap outside or the Esc key.
 * The owner chooses the picture and switches it on or off in /admin → Home page.
 *
 * It opens once per visit, a moment after the page has finished loading. Its picture is fetched only then, and
 * at low priority, so it never competes with the page's own text and photos; the popup opens when the picture
 * has arrived, so it is never an empty box. It does not open on /admin.
 */
export default function SitePopup({ image }: { image: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!image || pathname.startsWith("/admin")) return;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY) === "1") return;
    } catch {
      /* private mode: show it */
    }
    let stopped = false;
    let timer = 0;
    const start = () => {
      if (stopped) return;
      const began = Date.now();
      const ahead = new window.Image();
      ahead.fetchPriority = "low";
      ahead.onload = () => {
        if (stopped || Date.now() - began > GIVE_UP_MS) return; // too late for this page; the next page tries again
        timer = window.setTimeout(() => {
          setOpen(true);
          try {
            window.sessionStorage.setItem(SEEN_KEY, "1");
          } catch {
            /* ignore */
          }
        }, Math.max(0, PAUSE_MS - (Date.now() - began)));
      };
      // The same addresses the popup itself uses below, so the browser shows the copy it has just fetched.
      if (image.includes("res.cloudinary.com")) {
        ahead.sizes = "80vw";
        ahead.srcset = WIDTHS.map((w) => `${cloudinaryLoader({ src: image, width: w })} ${w}w`).join(", ");
      }
      ahead.src = cloudinaryLoader({ src: image, width: 1200 });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [image, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const fromCloudinary = image.includes("res.cloudinary.com");
  const at = (width: number) => cloudinaryLoader({ src: image, width });

  return (
    <div
      className="fixed inset-0 z-[95] grid place-items-center bg-[#0b1a3d]/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Announcement"
      onClick={() => setOpen(false)}
    >
      <div className="pop relative" onClick={(e) => e.stopPropagation()}>
        {/* A plain <img>: its box is exactly the picture, so the × sits on the picture's corner whatever its shape. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={at(1200)}
          srcSet={fromCloudinary ? WIDTHS.map((w) => `${at(w)} ${w}w`).join(", ") : undefined}
          sizes="80vw"
          alt="Announcement"
          className="block h-auto max-h-[80vh] w-auto max-w-[80vw] rounded-2xl bg-white shadow-warm"
        />
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute -right-3 -top-3 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-warm ring-1 ring-line transition hover:text-brass"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
