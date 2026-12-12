"use client";

import { useEffect, useState } from "react";

type About = { heading: string; text: string; points: string };

/** The "About us" text on the About page: a heading, the story and a few short points. */
export default function ManageAbout({ adminKey }: { adminKey: string }) {
  const [about, setAbout] = useState<About | null>(null);
  const [status, setStatus] = useState("Loading…");
  const [saving, setSaving] = useState(false);
  const headers = { "Content-Type": "application/json", "x-admin-secret": adminKey };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings/site", { headers, cache: "no-store" });
        if (res.status === 401) return setStatus("Admin key not accepted. Lock and unlock again.");
        if (!res.ok) return setStatus(`Could not load (server replied ${res.status}).`);
        const a = (await res.json()).site.about;
        setAbout({ heading: a.heading, text: a.text, points: (a.points ?? []).join("\n") });
        setStatus("");
      } catch {
        setStatus("Network error while loading.");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!about) return;
    setSaving(true);
    setStatus("Saving…");
    try {
      const body = { about: { heading: about.heading, text: about.text, points: about.points.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) } };
      const res = await fetch("/api/settings/site", { method: "PUT", headers, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      setStatus(res.ok ? "Saved. The About page is updated." : json.error || `Could not save (server replied ${res.status}).`);
    } catch {
      setStatus("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  if (!about) return <p className="text-muted">{status}</p>;

  return (
    <form onSubmit={save} aria-label="Manage the About text" className="card grid gap-4 p-5 sm:p-6">
      <p className="max-w-2xl text-[0.92rem] text-muted">Shown on the About page in the blue “About us” section, under the founders.</p>
      <label className="block">
        <span className="label">Heading</span>
        <input className="input" value={about.heading} onChange={(e) => setAbout({ ...about, heading: e.target.value })} maxLength={120} />
      </label>
      <label className="block">
        <span className="label">Text (leave an empty line between paragraphs)</span>
        <textarea className="input resize-y" rows={7} value={about.text} onChange={(e) => setAbout({ ...about, text: e.target.value })} maxLength={3000} />
      </label>
      <label className="block">
        <span className="label">Short points (one per line, up to 8)</span>
        <textarea className="input resize-y" rows={4} value={about.points} onChange={(e) => setAbout({ ...about, points: e.target.value })} placeholder={"5+ years of building homes\nRegistered private limited company"} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save the About text"}
        </button>
        <span className="text-[0.88rem] text-muted" aria-live="polite">
          {status}
        </span>
      </div>
    </form>
  );
}
