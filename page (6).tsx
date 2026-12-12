import type { Metadata } from "next";
import Link from "next/link";
import VillaCard from "@/components/VillaCard";
import ProjectCard from "@/components/ProjectCard";
import PaymentPlan from "@/components/PaymentPlan";
import VastuSection from "@/components/VastuSection";
import SectionHeading from "@/components/SectionHeading";
import UpcomingBar from "@/components/UpcomingBar";
import Ticker from "@/components/Ticker";
import HeroSlides from "@/components/HeroSlides";
import FamilySlides from "@/components/FamilySlides";
import { WhatsAppIcon, CheckIcon, InstagramIcon } from "@/components/Icons";
import { getHomeVillas, getActiveNotices, getProjects, getSiteSettings } from "@/lib/data";
import { BRAND_ALSO_KNOWN_AS, BRAND_NAME, BRAND_SLOGAN, BRAND_TAGLINE, BRAND_TAGLINE_HI, DISTANCES, HERO_IMAGE, HERO_IMAGE_LIGHT, HOME_VILLA_COUNT, INSTAGRAM_URL, WA_GENERAL } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: `${BRAND_NAME} | Villas for sale in Vatika, Jaipur` },
  description: `${BRAND_NAME} (${BRAND_ALSO_KNOWN_AS[0]}) builds villas in Vatika, Jaipur. See villas that are ready to sale or under construction, with photos, floor plans, prices and current offers.`,
  alternates: { canonical: "/" },
};

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export default async function HomePage() {
  const [villas, notices, projects, site] = await Promise.all([getHomeVillas(HOME_VILLA_COUNT), getActiveNotices(), getProjects(2), getSiteSettings()]);

  return (
    <>
      {/* ── Running line (text and on/off in /admin → Home page) ─────────── */}
      {site.ticker.active && <Ticker text={site.ticker.text} />}

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-linear-to-b from-cream to-paper">
        <div className="wrap grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:pb-20 lg:pt-16">
          <div>
            <h1 className="rise">{BRAND_TAGLINE}</h1>
            <p className="rise rise-2 mt-3 font-hindi text-[1.3rem] text-brass sm:text-[1.5rem]">{BRAND_TAGLINE_HI}</p>
            <p className="rise rise-3 lead mt-5">
              We buy plots in and around Vatika, Jaipur, plan them and build villas on them. One company from the first drawing to the
              finished home, with every plan sized for its plot.
            </p>
            <div className="rise rise-4 mt-7 flex flex-wrap gap-3">
              <Link href="/villas" className="btn btn-primary">
                See the villas
              </Link>
              <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa">
                <WhatsAppIcon className="h-4 w-4" /> Message on WhatsApp
              </a>
            </div>
          </div>

          {/* Photos that take turns (chosen in /admin → Home page) */}
          <div className="relative mx-auto w-full max-w-[460px] lg:max-w-none">
            <div className="arch relative aspect-square bg-cream shadow-warm ring-1 ring-line">
              <HeroSlides slides={site.heroImages.map((i) => ({ url: i.url, alt: i.alt || `Villa by ${BRAND_NAME}`, widths: i.url === HERO_IMAGE ? HERO_IMAGE_LIGHT : undefined }))} />
            </div>
            <div className="absolute -bottom-4 left-1/2 w-[86%] -translate-x-1/2 rounded-2xl border border-line bg-card px-5 py-3 text-center shadow-soft">
              <span className="whitespace-nowrap text-[0.9rem] font-bold sm:text-[1.05rem]">{BRAND_SLOGAN}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Villas ───────────────────────────────────────────────────────── */}
      <section className="wrap section-pad" aria-labelledby="villas-heading">
        <SectionHeading
          id="villas-heading"
          title="Our villas and designs"
          text="Tap a villa to see every picture, the floor plans and room sizes."
          link={{ href: "/villas", label: "See all villas" }}
        />
        {projects.length > 0 && <div className="mb-7 grid gap-6 sm:grid-cols-2">{projects.map((project) => <ProjectCard key={project._id} project={project} wide />)}</div>}
        {villas.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {villas.map((v) => (
              <VillaCard key={v._id} villa={v} />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center text-muted">
            Villas will appear here once they are added in the admin page.{" "}
            <a href={WA_GENERAL} target="_blank" rel="noopener" className="font-medium text-brass">
              Ask us on WhatsApp
            </a>{" "}
            in the meantime.
          </div>
        )}
      </section>

      {/* ── Payment plan ─────────────────────────────────────────────────── */}
      <PaymentPlan />

      {/* ── Vastu (on the home page only) ────────────────────────────────── */}
      <VastuSection />

      {/* ── What families say: photos and words the owner uploads in /admin → Home page (not the customer reviews) ── */}
      {site.stories.length > 0 && (
        <section className="bg-cream" aria-labelledby="families-heading">
          <div className="wrap section-pad">
            <div className="mb-8">
              <span className="pill">Happy families</span>
              <h2 id="families-heading" className="mt-3">
                What families say
              </h2>
            </div>
            <FamilySlides stories={site.stories} />
          </div>
        </section>
      )}

      {/* ── Location teaser ──────────────────────────────────────────────── */}
      <section className="wrap section-pad" aria-labelledby="loc-heading">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="loc-heading">Where we build</h2>
            <p className="mt-3 text-muted">
              Vatika is on the Tonk Road side of Jaipur, next to the Ring Road that links the city&apos;s main highways. Schools, hospitals and
              markets are a short drive away.
            </p>
            <Link href="/location" className="btn btn-outline mt-6">
              See the map and amenities
            </Link>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DISTANCES.map((d) => (
              <div key={d.place} className="fact">
                <dt className="text-[0.82rem] text-muted">{d.short ?? d.place}</dt>
                <dd className="text-[1.2rem] font-bold leading-tight">about {d.km} km</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      <section className="border-t border-line bg-cream">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
          <div>
            <h2>Ready to find your villa?</h2>
            <ul className="mt-3 grid gap-1.5 text-muted">
              {["Vastu friendly layouts, adjusted to your family", "See the plans before you decide", "A registered company you can verify on mca.gov.in"].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckIcon className="mt-1 h-4 w-4 flex-none text-brass" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa">
              <WhatsAppIcon className="h-4 w-4" /> Message us on WhatsApp
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="btn btn-outline">
              <InstagramIcon className="h-4 w-4" /> Follow on Instagram
            </a>
          </div>
        </div>
      </section>

      {/* ── Upcoming projects bar (floats at the bottom, closable; managed in /admin) ── */}
      <UpcomingBar items={notices} />
    </>
  );
}
