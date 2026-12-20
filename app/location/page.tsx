import type { Metadata } from "next";
import { PinIcon } from "@/components/Icons";
import StatusBadge from "@/components/StatusBadge";
import { getVillas } from "@/lib/data";
import { AMENITIES, AREA_DIRECTIONS_URL, AREA_MAPS_URL, DISTANCES, NEARBY_PROJECTS } from "@/lib/config";
import Link from "next/link";
import DistanceMap from "@/components/DistanceMap";

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export const metadata: Metadata = {
  title: "Villa Location in Vatika, Jaipur | Nearby Places",
  description: "Explore the location of our villas in Vatika, Sanganer, Jaipur. See approximate distances to Vatika Stadium, Jaipur Airport, Pratap Nagar, hospitals, schools and the Ring Road.",
  alternates: { canonical: "/location" },
};

export default async function LocationPage() {
  const villas = (await getVillas()).filter((v) => v.mapUrl);

  return (
    <>
      <section className="wrap section-pad" aria-labelledby="loc-heading">
        <div className="max-w-2xl">
          <h1 id="loc-heading" className="!text-[2.1rem] sm:!text-[2.6rem]">Know exactly where your villa will be</h1>
          <p className="lead mt-3">
            Our upcoming project is at Village Vatika, Tehsil Sanganer, on the Tonk Road side of Jaipur. Our villa under construction is at Khedi
            Gokulpura, near the Ring Road. The map shows how far some popular places are.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_.95fr]">
          <DistanceMap places={DISTANCES.map((d) => ({ name: d.short ?? d.place, km: d.km, angle: d.angle }))} />
          <div>
            <h2 className="!text-[1.5rem]">Distances from Vatika</h2>
            <dl className="mt-3 divide-y divide-line">
              {DISTANCES.map((d) => (
                <div key={d.place} className="flex justify-between gap-4 py-2.5">
                  <dt>{d.place}</dt>
                  <dd className="whitespace-nowrap font-medium">About {d.km} km</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[0.85rem] text-muted">Distances are approximate.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={AREA_MAPS_URL} target="_blank" rel="noopener" className="btn btn-primary">
                <PinIcon className="h-4 w-4" /> Open in Google Maps
              </a>
              <a href={AREA_DIRECTIONS_URL} target="_blank" rel="noopener" className="btn btn-outline">
                Get directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {villas.length > 0 && (
        <section className="bg-cream">
          <div className="wrap section-pad" aria-labelledby="sites-heading">
            <h2 id="sites-heading" className="!text-[1.7rem]">Our sites on the map</h2>
            <p className="mt-2 text-muted">Each listing has its own Google Maps link.</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {villas.map((v) => (
                <li key={v._id} className="card flex flex-col p-5">
                  <StatusBadge status={v.status} className="self-start" />
                  <h3 className="mt-3">
                    <Link href={`/villas/${v.slug}`} className="no-underline hover:text-brass">
                      {v.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-[0.92rem] text-muted">{v.location}</p>
                  <a href={v.mapUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 font-medium text-brass">
                    <PinIcon className="h-4 w-4" /> Open in Google Maps
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="wrap section-pad" aria-labelledby="amen-heading">
        <h2 id="amen-heading" className="!text-[1.7rem]">Amenities nearby</h2>
        <p className="mt-2 text-muted">What is around your villa, from schools and hospitals to markets and buses.</p>
        <div className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {AMENITIES.map((a) => (
            <div key={a.title} className="border-t-2 border-brass pt-4">
              <h3>{a.title}</h3>
              <p className="mt-1.5 text-[0.95rem] text-muted">{a.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-[0.85rem] text-muted">Names and distances are approximate and come from public property portals. Please confirm them when you visit.</p>
      </section>

      <section className="bg-pine text-on-pine">
        <div className="wrap section-pad" aria-labelledby="near-heading">
          <h2 id="near-heading" className="!text-[1.7rem] text-on-pine">What is growing around Vatika and the Ring Road</h2>
          <p className="mt-2 max-w-2xl text-on-pine/85">The Tonk Road and Vatika Road belt is filling up with approved colonies and plot schemes. These are some of the developments in the area.</p>
          <ul className="mt-5 flex flex-wrap gap-2 text-[0.88rem]">
            {["Tonk Road", "Vatika Road", "Jaipur Ring Road (NH 148C)", "Sanganer"].map((t) => (
              <li key={t} className="rounded-full border border-brass-light/60 px-3 py-1 text-brass-light">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NEARBY_PROJECTS.map((p) => (
              <article key={p.name} className="rounded-2xl border border-brass-light/30 bg-pine-deep/50 p-5">
                <h3 className="text-on-pine">{p.name}</h3>
                <p className="mt-0.5 text-[0.88rem] font-medium text-brass-light">{p.by}</p>
                <p className="mt-2 text-[0.93rem] text-on-pine/85">{p.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-[0.85rem] text-on-pine/70">Details are taken from public property listings and may change. These projects belong to other developers.</p>
        </div>
      </section>
    </>
  );
}
