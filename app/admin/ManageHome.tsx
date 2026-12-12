"use client";

import { useEffect, useState } from "react";
import ImageUploader, { PhotoUploader } from "./ImageUploader";
import type { SiteSettingsJSON, StoryJSON } from "@/lib/villaTypes";

const EMPTY_STORY: StoryJSON = { image: { url: "", publicId: "" }, name: "", detail: "", text: "", rating: 5 };

/**
 * Everything on the home page that the owner controls: the photos beside the headline, the running line,
 * the picture that opens with the site, and the "What families say" slides.
 */
export default function ManageHome({ adminKey }: { adminKey: string }) {
  const [site, setSite] = useState<SiteSettingsJSON | null>(null);
  const [status, setStatus] = useState("Loading…");
  const [saving, setSaving] = useState(false);
  const headers = { "Content-Type": "application/json", "x-admin-secret": adminKey };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings/site", { headers, cache: "no-store" });
        if (res.status === 401) return setStatus("Admin key not accepted. Lock and unlock again.");
        if (!res.ok) return setStatus(`Could not load (server replied ${res.status}).`);
        setSite((await res.json()).site);
        setStatus("");
      } catch {
        setStatus("Network error while loading.");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Every change works from the latest form, so a photo that finishes uploading never undoes something typed meanwhile.
  function set<K extends keyof SiteSettingsJSON>(key: K, value: (old: SiteSettingsJSON[K]) => SiteSettingsJSON[K]) {
    setSite((s) => (s ? { ...s, [key]: value(s[key]) } : s));
  }
  const setStory = (i: number, patch: Partial<StoryJSON>) => set("stories", (list) => list.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const moveStory = (i: number, to: number) =>
    set("stories", (list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [item] = next.splice(i, 1);
      next.splice(to, 0, item);
      return next;
    });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!site) return;
    setSaving(true);
    setStatus("Saving…");
    try {
      const { heroImages, stories, ticker, popup } = site;
      const res = await fetch("/api/settings/site", { method: "PUT", headers, body: JSON.stringify({ heroImages, stories, ticker, popup }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setStatus(json.error || `Could not save (server replied ${res.status}).`);
      else {
        setSite(json.site);
        setStatus("Saved. The home page shows it straight away.");
      }
    } catch {
      setStatus("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  if (!site) return <p className="text-muted">{status}</p>;

  return (
    <form onSubmit={save} aria-label="Manage the home page" className="grid gap-5">
      <Part title="Photos beside the headline" hint="These photos take turns every few seconds next to “Your Plot. Your Villa. Your Dream.” The first one is shown first, and it is the one the page waits for, so the page opens just as fast with one photo as with several. The frame is square: a square photo fits exactly, and a wider or taller one is trimmed evenly at its edges.">
        <ImageUploader images={site.heroImages} onChange={(imgs) => set("heroImages", () => imgs)} adminKey={adminKey} />
      </Part>

      <Part title="Running line" hint="The line that moves from right to left across the top of the home page. Put a | between separate points.">
        <input
          className="input"
          value={site.ticker.text}
          onChange={(e) => set("ticker", (t) => ({ ...t, text: e.target.value }))}
          placeholder="5+ years of building homes in Jaipur | Registered private limited company"
          maxLength={400}
        />
        <label className="mt-3 flex items-center gap-2 text-[0.92rem] font-medium">
          <input type="checkbox" className="h-4 w-4 accent-[#1d4ed8]" checked={site.ticker.active} onChange={(e) => set("ticker", (t) => ({ ...t, active: e.target.checked }))} />
          Show the running line
        </label>
      </Part>

      <Part title="Opening picture" hint="One picture that opens over the page when someone arrives on the site. They close it with the ×. It is shown once per visit.">
        <PhotoUploader
          value={site.popup.image}
          onChange={(image) => set("popup", (p) => ({ ...p, image }))}
          adminKey={adminKey}
          folder="popup"
          shape="square"
          hint="A tall picture (like a phone screen) fits phones best. Keep the writing on it large."
        />
        <label className="mt-3 flex items-center gap-2 text-[0.92rem] font-medium">
          <input type="checkbox" className="h-4 w-4 accent-[#1d4ed8]" checked={site.popup.active} onChange={(e) => set("popup", (p) => ({ ...p, active: e.target.checked }))} />
          Show the opening picture
        </label>
      </Part>

      <Part
        title="What families say"
        hint="A photo with a few words, one family at a time; the slides change by themselves. These are separate from the customer reviews. Add only what a family really said, with their permission."
      >
        <div className="grid gap-4">
          {site.stories.map((s, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong>{s.name || `Family ${i + 1}`}</strong>
                <div className="flex gap-3 text-sm font-medium">
                  <button type="button" className="text-ink disabled:opacity-40" disabled={i === 0} onClick={() => moveStory(i, i - 1)}>
                    ↑ Up
                  </button>
                  <button type="button" className="text-ink disabled:opacity-40" disabled={i === site.stories.length - 1} onClick={() => moveStory(i, i + 1)}>
                    ↓ Down
                  </button>
                  <button type="button" className="text-danger" onClick={() => set("stories", (list) => list.filter((_, k) => k !== i))}>
                    Remove
                  </button>
                </div>
              </div>
              <PhotoUploader value={s.image} onChange={(image) => setStory(i, { image })} adminKey={adminKey} folder="families" shape="square" hint="A photo of the family, or of their villa." />
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="label">Name</span>
                  <input className="input" value={s.name} onChange={(e) => setStory(i, { name: e.target.value })} placeholder="e.g. Mr. and Mrs. Sharma" />
                </label>
                <label className="block">
                  <span className="label">What they bought (optional)</span>
                  <input className="input" value={s.detail} onChange={(e) => setStory(i, { detail: e.target.value })} placeholder="e.g. Krishna Vatika, East facing" />
                </label>
                <label className="block">
                  <span className="label">Stars</span>
                  <select className="input" value={s.rating} onChange={(e) => setStory(i, { rating: Number(e.target.value) })}>
                    {[5, 4, 3, 2, 1, 0].map((n) => (
                      <option key={n} value={n}>
                        {n === 0 ? "No stars" : `${n} star${n === 1 ? "" : "s"}`}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="label">Their words</span>
                <textarea className="input resize-y" rows={3} value={s.text} onChange={(e) => setStory(i, { text: e.target.value })} maxLength={600} />
              </label>
            </div>
          ))}
          {site.stories.length === 0 && <p className="text-[0.9rem] text-muted">No families yet. Until one is added, this section is not shown on the home page.</p>}
          {site.stories.length < 12 && (
            <button type="button" className="btn btn-outline !min-h-10 justify-self-start !px-4 !py-2 text-sm" onClick={() => set("stories", (list) => [...list, { ...EMPTY_STORY }])}>
              + Add a family
            </button>
          )}
        </div>
      </Part>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save the home page"}
        </button>
        <span className="text-[0.88rem] text-muted" aria-live="polite">
          {status}
        </span>
      </div>
    </form>
  );
}

function Part({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="!text-[1.2rem]">{title}</h2>
      <p className="mt-1 max-w-2xl text-[0.88rem] text-muted">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
