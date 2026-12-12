"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import VillaCard from "@/components/VillaCard";
import ProjectCard from "@/components/ProjectCard";
import { STATUS_LABEL, VILLA_STATUSES, type VillaJSON, type VillaStatus } from "@/lib/villaTypes";
import type { ProjectJSON } from "@/lib/projectTypes";
import { WA_GENERAL } from "@/lib/config";

// The categories, in the order they appear in the bar and on the page: Ready to Sale, Under Construction, Sold Out.
const SECTION_ORDER: readonly VillaStatus[] = VILLA_STATUSES;
// A listing with a status this page does not know is shown under the first category rather than dropped.
const sectionOf = (status: VillaStatus): VillaStatus => (SECTION_ORDER.includes(status) ? status : SECTION_ORDER[0]);

/**
 * The category bar (All, Ready to Sale, Under Construction, Sold Out) and, under it, one section per category,
 * each with its own heading. A project is listed in the section of its category, before the single villas.
 * Everything is already on the page; choosing a category happens instantly in the browser.
 */
export default function VillaGrid({ villas, projects = [] }: { villas: VillaJSON[]; projects?: ProjectJSON[] }) {
  const [active, setActive] = useState<VillaStatus | "all">("all");
  const sections = useMemo(
    () =>
      SECTION_ORDER.map((status) => {
        const p = projects.filter((x) => sectionOf(x.status) === status);
        const v = villas.filter((x) => sectionOf(x.status) === status);
        return { status, projects: p, villas: v, count: p.length + v.length };
      }),
    [villas, projects],
  );
  const total = villas.length + projects.length;
  const shown = sections.filter((s) => s.count > 0 && (active === "all" || s.status === active));

  return (
    <>
      <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <Chip label={`All (${total})`} active={active === "all"} onClick={() => setActive("all")} />
        {sections.map((s) => (
          <Chip
            key={s.status}
            label={s.count ? `${STATUS_LABEL[s.status]} (${s.count})` : STATUS_LABEL[s.status]}
            active={active === s.status}
            onClick={() => setActive(s.status)}
          />
        ))}
      </div>

      <div aria-live="polite">
        {shown.length ? (
          shown.map((s, n) => (
            <section key={s.status} className="mt-10" aria-labelledby={`list-${s.status}`}>
              <h2 id={`list-${s.status}`} className="border-b-2 border-brass/20 pb-3 !text-[1.45rem] sm:!text-[1.65rem]">
                {STATUS_LABEL[s.status]}
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Only the very first card's photo is fetched ahead of everything else: on a phone it is the one on
                    the first screen. The others load as soon as they are on or near the screen. */}
                {s.projects.map((p, i) => (
                  <ProjectCard key={p._id} project={p} first={n === 0 && i === 0} />
                ))}
                {s.villas.map((v, i) => (
                  <VillaCard key={v._id} villa={v} priority={n === 0 && s.projects.length === 0 && i === 0} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="card mt-8 p-8 text-center">
            <p className="mx-auto text-muted">{active === "all" ? "No villas have been added yet." : `Nothing under “${STATUS_LABEL[active]}” yet.`}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {active !== "all" && (
                <button type="button" className="btn btn-outline" onClick={() => setActive("all")}>
                  Show all villas
                </button>
              )}
              <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa">
                Ask on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>

      <p className="mt-10 text-[0.9rem] text-muted">
        Designs are adjusted to fit the land. To work out your plot size, use the{" "}
        <Link href="/size-guide" className="font-medium text-brass">
          size guide
        </Link>
        .
      </p>
    </>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-[0.9rem] font-medium transition ${
        active ? "border-brass bg-brass text-white" : "border-line-strong bg-card text-ink hover:border-brass hover:text-brass"
      }`}
    >
      {label}
    </button>
  );
}
