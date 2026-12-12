"use client";

import { useEffect } from "react";

/**
 * Marks the moment the page itself (its text and its first photo) has finished loading, by putting the class
 * "page-loaded" on <html>. Until then, the photos further down a page wait (see ".later-photo" in globals.css),
 * so the connection is free for what the visitor sees first. This matters most on a slow phone connection.
 * If this never runs, those photos simply load when they are scrolled into view.
 */
export default function AfterLoad() {
  useEffect(() => {
    let timer = 0;
    const done = () => {
      timer = window.setTimeout(() => document.documentElement.classList.add("page-loaded"), 250);
    };
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", done);
    };
  }, []);
  return null;
}
