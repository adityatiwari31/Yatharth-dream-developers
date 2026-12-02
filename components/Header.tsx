"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { HeartIcon, MenuIcon, CloseIcon, WhatsAppIcon, FacebookIcon, InstagramIcon, YouTubeIcon } from "./Icons";
import { FACEBOOK_URL, INSTAGRAM_URL, YOUTUBE_URL, WA_GENERAL } from "@/lib/config";
import { getSaved, SAVED_EVENT } from "@/lib/saved";

// "Home" is a real link, because not everyone knows the logo goes home.
const NAV = [
  { href: "/", label: "Home" },
  { href: "/villas", label: "Villas" },
  { href: "/how-to-buy", label: "How to buy" },
  { href: "/location", label: "Location" },
  { href: "/about", label: "About" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    const update = () => setSaved(getSaved().length);
    update();
    window.addEventListener(SAVED_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(SAVED_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="wrap flex h-16 items-center justify-between gap-1.5 sm:h-[72px] xl:gap-2">
        <Logo />

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`whitespace-nowrap rounded-full px-2 py-2 text-[0.8rem] font-medium no-underline transition hover:bg-cream 2xl:px-2.5 2xl:text-[0.86rem] ${
                isActive(n.href) ? "text-brass" : "text-ink"
              }`}
              aria-current={isActive(n.href) ? "page" : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <div className="flex items-center gap-0.5" aria-label="Social media">
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card text-ink transition hover:border-brass hover:text-brass"><FacebookIcon className="h-4 w-4" /></a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card text-ink transition hover:border-brass hover:text-brass"><InstagramIcon className="h-4 w-4" /></a>
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card text-ink transition hover:border-brass hover:text-brass"><YouTubeIcon className="h-4 w-4" /></a>
          </div>
          <Link
            href="/saved"
            className={`relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card no-underline transition hover:border-brass ${
              isActive("/saved") ? "text-brass" : "text-ink"
            }`}
            aria-label={`Saved villas${saved ? `, ${saved} saved` : ""}`}
          >
            <HeartIcon className="h-4 w-4" filled={saved > 0} />
            {saved > 0 && (
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-brass px-1 text-center text-[0.68rem] font-bold leading-5 text-white">
                {saved}
              </span>
            )}
          </Link>
          <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa hidden !min-h-9 !px-2.5 !py-1.5 text-[0.82rem] sm:inline-flex 2xl:!px-3" aria-label="Message us on WhatsApp">
            <WhatsAppIcon className="h-4 w-4" /> <span className="lg:hidden xl:inline">WhatsApp</span>
          </a>
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        id="mobile-nav"
        className={`xl:hidden ${open ? "block" : "hidden"} absolute inset-x-0 top-full border-b border-line bg-paper shadow-warm`}
      >
        <nav className="wrap flex flex-col py-2" aria-label="Main">
          {[...NAV, { href: "/about#vastu", label: "Vastu" }, { href: "/size-guide", label: "Size guide" }, { href: "/saved", label: "Saved villas" }].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={`border-b border-line/70 py-3.5 text-[1.02rem] font-medium no-underline last:border-0 ${
                n.href.includes("#") ? "text-ink" : isActive(n.href) ? "text-brass" : "text-ink"
              }`}
            >
              {n.label}
            </Link>
          ))}
          <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa my-3">
            <WhatsAppIcon className="h-4 w-4" /> Message us on WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}
