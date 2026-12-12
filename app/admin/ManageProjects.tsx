"use client";

import { useEffect, useState } from "react";
import ImageUploader, { type AdminImage } from "./ImageUploader";
import type { ProjectJSON } from "@/lib/projectTypes";
import { slugify } from "@/lib/units";
import { STATUS_LABEL, VILLA_STATUSES, type VillaStatus } from "@/lib/villaTypes";

type CategoryForm = {
  slug: string; name: string; tagline: string; frontRoad: string; description: string; plotLength: string; plotWidth: string; plotGaj: string;
  floors: string; bedrooms: string; actualPrice: string; discountedPrice: string; offers: string; highlights: string;
  images: AdminImage[]; videoUrl: string; pdfUrl: string;
};
type UnitForm = { unitNumber: string; categorySlug: string; status: "available" | "reserved" | "sold"; note: string };
type Form = { name: string; slug: string; tagline: string; description: string; location: string; mapUrl: string; featured: boolean; status: VillaStatus; order: string; images: AdminImage[]; categories: CategoryForm[]; units: UnitForm[] };
const emptyCategory = (n: number): CategoryForm => ({ slug: `category-${String.fromCharCode(96 + n)}`, name: `Category ${String.fromCharCode(64 + n)}`, tagline: "", frontRoad: "", description: "", plotLength: "", plotWidth: "", plotGaj: "", floors: "", bedrooms: "", actualPrice: "", discountedPrice: "", offers: "", highlights: "", images: [], videoUrl: "", pdfUrl: "" });
function nextCategory(categories: CategoryForm[]) { let n = 1; while (categories.some((c) => c.slug === `category-${String.fromCharCode(96 + n)}`)) n += 1; return emptyCategory(n); }
const EMPTY: Form = { name: "", slug: "", tagline: "", description: "", location: "", mapUrl: "", featured: false, status: "ongoing", order: "0", images: [], categories: [emptyCategory(1), emptyCategory(2), emptyCategory(3), emptyCategory(4)], units: [] };
function toForm(p: ProjectJSON): Form {
  return { name: p.name, slug: p.slug, tagline: p.tagline, description: p.description, location: p.location, mapUrl: p.mapUrl, featured: p.featured, status: p.status, order: String(p.order),
    images: p.images.map((i) => ({ ...i })),
    categories: p.categories.map((c) => ({ ...c, plotLength: String(c.plotLength || ""), plotWidth: String(c.plotWidth || ""), plotGaj: String(c.plotGaj || ""), bedrooms: String(c.bedrooms || ""), actualPrice: String(c.actualPrice || ""), discountedPrice: String(c.discountedPrice || ""), offers: c.offers.join("\n"), highlights: c.highlights.join("\n") })),
    units: p.units.map((u) => ({ ...u })) };
}
export default function ManageProjects({ adminKey }: { adminKey: string }) {
  const [projects, setProjects] = useState<ProjectJSON[]>([]);
  const [editing, setEditing] = useState<{ id: string | null; form: Form } | null>(null);
  const [message, setMessage] = useState(""); const [saving, setSaving] = useState(false);
  const headers = { "Content-Type": "application/json", "x-admin-secret": adminKey };
  async function load() { const r = await fetch("/api/projects", { cache: "no-store" }); if (r.ok) setProjects((await r.json()).projects ?? []); else setMessage("Could not load projects."); }
  useEffect(() => { load(); }, []);
  function update<K extends keyof Form>(key: K, value: Form[K]) { setEditing((e) => e ? { ...e, form: { ...e.form, [key]: value } } : e); }
  // Works from the latest form every time, so a photo that finishes uploading in one category never undoes a photo or a change made meanwhile in another.
  function updateCategory(i: number, patch: Partial<CategoryForm>) { setEditing((e) => e ? { ...e, form: { ...e.form, categories: e.form.categories.map((c, k) => k === i ? { ...c, ...patch } : c) } } : e); }
  function updateUnit(i: number, patch: Partial<UnitForm>) { if (!editing) return; update("units", editing.form.units.map((u, k) => k === i ? { ...u, ...patch } : u)); }
  function startNew() { setEditing({ id: null, form: { ...EMPTY, order: String(projects.length + 1) } }); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function startEdit(p: ProjectJSON) { setEditing({ id: p._id, form: toForm(p) }); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return;
    const f = editing.form;
    if (!f.name.trim()) return setMessage("Enter a project name.");
    if (!f.categories.length || f.categories.some((c) => !c.name.trim())) return setMessage("Every category needs a name.");
    if (f.units.some((u) => !u.unitNumber.trim() || !u.categorySlug)) return setMessage("Every villa unit needs a unit number and category.");
    const body = { ...f, order: Number(f.order) || 0,
      categories: f.categories.map((c) => ({ ...c, plotLength: Number(c.plotLength) || 0, plotWidth: Number(c.plotWidth) || 0, plotGaj: Number(c.plotGaj) || 0, bedrooms: Number(c.bedrooms) || 0, actualPrice: Number(c.actualPrice) || 0, discountedPrice: Number(c.discountedPrice) || 0, offers: c.offers.split(/\r?\n/).map((x) => x.trim()).filter(Boolean), highlights: c.highlights.split(/\r?\n/).map((x) => x.trim()).filter(Boolean), rooms: [] })) };
    setSaving(true); setMessage("Saving project…");
    try {
      const r = await fetch(editing.id ? `/api/projects/${editing.id}` : "/api/projects", { method: editing.id ? "PUT" : "POST", headers, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) setMessage(data.error || `Could not save (server ${r.status}).`);
      else { setMessage("Project saved. Public project pages have been refreshed."); setEditing(null); await load(); }
    } catch { setMessage("Network error while saving."); } finally { setSaving(false); }
  }
  async function remove(p: ProjectJSON) {
    if (!window.confirm(`Delete project “${p.name}” and its category/unit records? This cannot be undone.`)) return;
    const r = await fetch(`/api/projects/${p._id}`, { method: "DELETE", headers });
    setMessage(r.ok ? "Project deleted." : "Could not delete project."); if (r.ok) load();
  }
  return <section aria-label="Manage projects">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="!text-xl">Projects & villa categories</h2><p className="mt-1 text-sm text-muted">Manage a project, its shared category pricing and every individual villa unit.</p></div><button className="btn btn-primary !min-h-10 !px-4 !py-2 text-sm" onClick={startNew}>Add project</button></div>
    {message && <p className="mt-4 rounded-xl bg-cream px-4 py-3 text-sm" role="status">{message}</p>}
    {editing && <form onSubmit={save} className="mt-6 rounded-2xl border border-line bg-card p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3"><h3 className="!text-xl">{editing.id ? "Edit project" : "New project"}</h3><button type="button" className="text-sm text-muted" onClick={() => setEditing(null)}>Close</button></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Project name"><input className="input" value={fval(editing.form.name)} onChange={(e) => update("name", e.target.value)} placeholder="Krishna Vatika"/></Field>
        <Field label="URL slug"><input className="input" value={editing.form.slug} onChange={(e) => update("slug", slugify(e.target.value))} placeholder="krishna-vatika"/></Field>
        <Field label="Short tagline"><input className="input" value={editing.form.tagline} onChange={(e) => update("tagline", e.target.value)}/></Field>
        <Field label="Location"><input className="input" value={editing.form.location} onChange={(e) => update("location", e.target.value)}/></Field>
        <Field label="Google Maps link"><input className="input" value={editing.form.mapUrl} onChange={(e) => update("mapUrl", e.target.value)}/></Field>
        <Field label="Display order"><input className="input" type="number" value={editing.form.order} onChange={(e) => update("order", e.target.value)}/></Field>
        <Field label="Category (where it is listed on the Villas page; “Sold Out” also puts the gold ribbon on it)"><select className="input" value={editing.form.status} onChange={(e) => update("status", e.target.value as VillaStatus)}>{VILLA_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></Field>
      </div>
      <Field label="Project description"><textarea className="input mt-1 resize-y" rows={3} value={editing.form.description} onChange={(e) => update("description", e.target.value)}/></Field>
      <div className="mt-4"><Group label="Project photos"><ImageUploader images={editing.form.images} onChange={(images) => update("images", images)} adminKey={adminKey}/></Group></div>
      <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.form.featured} onChange={(e) => update("featured", e.target.checked)}/> Feature this project</label>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><div><h3 className="!text-lg">Villa categories</h3><p className="text-xs text-muted">Each category owns one common price, layout, feature list and photos.</p></div><button type="button" className="btn btn-outline !min-h-9 !px-3 !py-1.5 text-sm" onClick={() => update("categories", [...editing.form.categories, nextCategory(editing.form.categories)])}>+ Add category</button></div>
      {editing.form.categories.map((c, i) => <div key={c.slug} className="mt-4 rounded-xl border border-line p-4">
        <div className="flex items-center justify-between gap-3"><strong>{c.name || `Category ${i + 1}`}</strong><button type="button" className="text-xs font-medium text-danger" onClick={() => { const assigned = editing.form.units.filter((u) => u.categorySlug === c.slug).length; if (assigned) { setMessage(`Move or remove the ${assigned} unit(s) assigned to this category before deleting it.`); return; } update("categories", editing.form.categories.filter((_, k) => k !== i)); }}>Remove category</button></div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Category name"><input className="input" value={c.name} onChange={(e) => updateCategory(i, { name: e.target.value })}/></Field>
          <Field label="Category ID (managed automatically)"><input className="input" value={c.slug} readOnly/></Field>
          <Field label="One-line tagline (shown on the card)"><input className="input" value={c.tagline} onChange={(e) => updateCategory(i, { tagline: e.target.value })}/></Field>
          <Field label="Front road (width of the road in front, e.g. 30 ft)"><input className="input" value={c.frontRoad} onChange={(e) => updateCategory(i, { frontRoad: e.target.value })} placeholder="30 ft"/></Field>
          <Field label="Plot length (ft)"><input className="input" type="number" value={c.plotLength} onChange={(e) => updateCategory(i, { plotLength: e.target.value })}/></Field>
          <Field label="Plot width (ft)"><input className="input" type="number" value={c.plotWidth} onChange={(e) => updateCategory(i, { plotWidth: e.target.value })}/></Field>
          <Field label="Plot area (gaj)"><input className="input" type="number" value={c.plotGaj} onChange={(e) => updateCategory(i, { plotGaj: e.target.value })}/></Field>
          <Field label="Floors"><input className="input" value={c.floors} onChange={(e) => updateCategory(i, { floors: e.target.value })}/></Field>
          <Field label="Bedrooms"><input className="input" type="number" value={c.bedrooms} onChange={(e) => updateCategory(i, { bedrooms: e.target.value })}/></Field>
          <Field label="Actual price (₹)"><input className="input" type="number" value={c.actualPrice} onChange={(e) => updateCategory(i, { actualPrice: e.target.value })}/></Field>
          <Field label="Discounted price (₹)"><input className="input" type="number" value={c.discountedPrice} onChange={(e) => updateCategory(i, { discountedPrice: e.target.value })}/></Field>
          <Field label="Category video URL"><input className="input" value={c.videoUrl} onChange={(e) => updateCategory(i, { videoUrl: e.target.value })}/></Field>
          <Field label="Floor plan / brochure PDF URL"><input className="input" value={c.pdfUrl} onChange={(e) => updateCategory(i, { pdfUrl: e.target.value })}/></Field>
        </div>
        <Field label="Category description"><textarea className="input mt-1 resize-y" rows={2} value={c.description} onChange={(e) => updateCategory(i, { description: e.target.value })}/></Field>
        <div className="mt-3 grid gap-3 sm:grid-cols-2"><Field label="Features (one per line)"><textarea className="input resize-y" rows={3} value={c.highlights} onChange={(e) => updateCategory(i, { highlights: e.target.value })}/></Field><Field label="Offers (one per line)"><textarea className="input resize-y" rows={3} value={c.offers} onChange={(e) => updateCategory(i, { offers: e.target.value })}/></Field></div>
        <div className="mt-3"><Group label="Category photos"><ImageUploader images={c.images} onChange={(images) => updateCategory(i, { images })} adminKey={adminKey}/></Group></div>
        <p className="mt-2 text-xs text-muted">This category's price and features are shared by all units assigned to it.</p>
      </div>)}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><div><h3 className="!text-lg">Individual villa units</h3><p className="text-xs text-muted">Add a unique unit number, choose its category and update availability. Reassigning a unit changes category counts automatically.</p></div><button type="button" disabled={!editing.form.categories.length} className="btn btn-outline !min-h-9 !px-3 !py-1.5 text-sm disabled:opacity-40" onClick={() => update("units", [...editing.form.units, { unitNumber: "", categorySlug: editing.form.categories[0]?.slug || "", status: "available", note: "" }])}>+ Add villa unit</button></div>
      {editing.form.units.map((u, i) => <div key={i} className="mt-3 grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <input className="input" placeholder="Unit no. e.g. KV-01" value={u.unitNumber} onChange={(e) => updateUnit(i, { unitNumber: e.target.value })}/>
        <select className="input" value={u.categorySlug} onChange={(e) => updateUnit(i, { categorySlug: e.target.value })}>{editing.form.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select className="input" value={u.status} onChange={(e) => updateUnit(i, { status: e.target.value as UnitForm["status"] })}><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select>
        <input className="input" placeholder="Optional note" value={u.note} onChange={(e) => updateUnit(i, { note: e.target.value })}/>
        <button type="button" className="text-sm font-medium text-danger" onClick={() => update("units", editing.form.units.filter((_, k) => k !== i))}>Remove</button>
      </div>)}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{editing.form.categories.map((c) => <div key={c.slug} className="rounded-lg bg-cream p-3 text-center"><strong className="block">{editing.form.units.filter((u) => u.categorySlug === c.slug).length}</strong><span className="text-xs text-muted">{c.name}</span></div>)}</div>
      <div className="mt-7 flex flex-wrap gap-3"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save project"}</button><button className="btn btn-outline" type="button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}

    <ul className="mt-6 grid gap-3">{projects.map((p) => <li key={p._id} className="card flex flex-wrap items-center justify-between gap-4 p-4"><div><strong>{p.name}</strong><p className="mt-1 text-sm text-muted">{STATUS_LABEL[p.status]} · {p.categories.length} categories · {p.units.length} villa units · {p.units.filter((u) => u.status === "available").length} available</p><div className="mt-2 flex flex-wrap gap-2">{p.categories.map((c) => <span key={c.slug} className="rounded-full bg-cream px-2.5 py-1 text-xs">{c.name}: {p.units.filter((u) => u.categorySlug === c.slug).length}</span>)}</div></div><div className="flex gap-3 text-sm font-semibold"><a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-ink">View</a><button type="button" className="text-brass" onClick={() => startEdit(p)}>Edit</button><button type="button" className="text-danger" onClick={() => remove(p)}>Delete</button></div></li>)}</ul>
    {!projects.length && !editing && <p className="mt-5 text-sm text-muted">No projects yet. Add Krishna Vatika here. Four category forms are ready; add the individual villa numbers and assign each to its category.</p>}
  </section>;
}
function fval(v: string) { return v; }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="label">{label}</span>{children}</label>; }
// For the photo uploaders. Not a <label>: a label around the uploader opens the file chooser on any click inside it, even on a photo.
function Group({ label, children }: { label: string; children: React.ReactNode }) { return <div><span className="label">{label}</span>{children}</div>; }
