import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckIcon, ExternalIcon } from "@/components/Icons";
import PhotoBackdrop from "@/components/PhotoBackdrop";
import { getFounders, getSiteSettings } from "@/lib/data";
import { BRAND_LEGAL_NAME, BRAND_NAME, COMPANY, COMPANY_DOCUMENTS_URL } from "@/lib/config";

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export const metadata: Metadata = {
  title: "About Yatharth Dream Developers Jaipur",
  description: "Learn about Yatharth Dream Developers, a Jaipur-based registered company developing residential villas around Vatika. Meet the founders and explore the company profile.",
  alternates: { canonical: "/about" },
};

const WHY = [
  { title: "One company, plot to villa", text: "We buy the plot, plan it and build the villa ourselves. One team, from the first drawing to the finished home." },
  { title: "Designed around your plot", text: "Every villa is planned for the size and shape of its land, so every square foot is put to use." },
  { title: "See it before you decide", text: "3D elevations, floor plans and walkthrough videos are all on this website." },
  { title: "A registered company", text: "Incorporated under the Companies Act, 2013. Check our CIN yourself on mca.gov.in." },
  { title: "Close to the Ring Road", text: "Vatika is on the Tonk Road side of Jaipur, near the Ring Road that links the city's main highways." },
  { title: "Clear, simple sizes", text: "Plot sizes in gaj and square feet, with free calculators to turn one into the other." },
];

// The three registration facts, then the documents link, shown as four equal boxes.
const REGISTRATION = ["Registered under the Companies Act, 2013", "Ministry of Corporate Affairs, Government of India", `CIN ${COMPANY.cin}`];

export default async function AboutPage() {
  const [founders, { about }] = await Promise.all([getFounders(), getSiteSettings()]);
  const paragraphs = about.text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <section className="wrap section-pad !pb-10">
        <div className="max-w-2xl">
          <h1 className="!text-[2.1rem] sm:!text-[2.6rem]">Registered on record. Built on trust.</h1>
          <p className="lead mt-3">
            {BRAND_NAME} is a registered private limited company in Jaipur, Rajasthan. We buy plots, plan them and build villas on them. Meet the
            founders, read our story and see our registration below.
          </p>
        </div>
      </section>

      {/* Founders (managed in /admin → Founders) */}
      <section className="wrap pb-14" aria-labelledby="founders-heading">
        <h2 id="founders-heading" className="!text-[1.7rem]">
          The founders
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {founders.map((f) => (
            <article key={f.name} className="card flex gap-5 p-5 sm:p-6">
              <div className="arch relative h-36 w-28 flex-none bg-pine sm:h-44 sm:w-36">
                {f.photo.url ? (
                  <Image src={f.photo.url} alt={f.name} fill sizes="160px" className="object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[2rem] font-bold text-brass-light" aria-hidden="true">
                    {f.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h3>{f.name}</h3>
                {f.role && <p className="kicker mt-0.5">{f.role}</p>}
                {f.bio && <p className="mt-3 text-[0.95rem] text-ink/90">{f.bio}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About us: the family photo on the left, the heading, text and points on the right. All of it is set in /admin → About us. */}
      {(about.heading || paragraphs.length > 0 || about.points.length > 0 || about.image.url) && (
        <section className="bg-linear-to-br from-pine to-pine-deep text-on-pine" aria-labelledby="about-us-heading">
          <div className={`wrap section-pad ${about.image.url ? "grid items-center gap-8 lg:grid-cols-[.92fr_1.08fr] lg:gap-14" : ""}`}>
            {/* The photo is shown whole, whatever its shape; a soft blurred copy of it fills the rest of the frame. */}
            {about.image.url && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-white/10 shadow-warm ring-1 ring-white/20">
                <PhotoBackdrop src={about.image.url} />
                <Image
                  src={about.image.url}
                  alt={`A family with ${BRAND_NAME}`}
                  fill
                  sizes="(max-width: 1023px) 92vw, (max-width: 1263px) 43vw, 520px"
                  className="object-contain"
                  unoptimized={!about.image.url.includes("res.cloudinary.com")}
                />
              </div>
            )}
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[0.78rem] font-semibold">About us</span>
              <h2 id="about-us-heading" className={`mt-4 max-w-3xl text-on-pine !text-[1.9rem] sm:!text-[2.4rem] ${about.image.url ? "lg:!text-[2.5rem]" : "lg:!text-[2.8rem]"}`}>
                {about.heading || "About us"}
              </h2>
              {paragraphs.length > 0 && (
                <div className="mt-5 grid max-w-3xl gap-4">
                  {paragraphs.map((p, i) => (
                    <p key={i} className="max-w-none text-[1.02rem] leading-relaxed text-on-pine/90">
                      {p}
                    </p>
                  ))}
                </div>
              )}
              {about.points.length > 0 && (
                <ul className="mt-6 grid gap-2.5">
                  {about.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 font-semibold">
                      <span className="mt-[0.42em] h-0 w-0 flex-none border-y-[5px] border-l-[8px] border-y-transparent border-l-brass-light" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/villas" className="btn btn-light mt-8">
                See our villas
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Company registration: three facts and the documents link */}
      <section className="wrap section-pad" aria-labelledby="reg-heading">
        <h2 id="reg-heading" className="!text-[1.7rem]">
          Company registration
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REGISTRATION.map((t) => (
            <li key={t} className="card flex flex-col gap-3 p-5">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brass-pale text-brass">
                <CheckIcon className="h-5 w-5" />
              </span>
              <span className="break-words font-semibold leading-snug">{t}</span>
            </li>
          ))}
          <li className="card flex flex-col gap-3 border-brass/40 p-5">
            <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brass text-white">
              <ExternalIcon className="h-4 w-4" />
            </span>
            <span>
              <span className="block font-semibold leading-snug">Company documents</span>
              <a href={COMPANY_DOCUMENTS_URL} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-brass underline underline-offset-4">
                Open the folder
              </a>
            </span>
          </li>
        </ul>
      </section>

      {/* Why families choose us */}
      <section className="bg-cream">
        <div className="wrap section-pad" aria-labelledby="why-heading">
          <h2 id="why-heading" className="!text-[1.7rem]">
            A villa you can understand, and trust
          </h2>
          <p className="mt-2 text-muted">Buying a home is a big step. We try to make each part of it clear.</p>
          <div className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="border-t-2 border-brass pt-4">
                <h3>{w.title}</h3>
                <p className="mt-1.5 text-[0.95rem] text-muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
