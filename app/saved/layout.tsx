import type { Metadata } from "next";

// "Saved villas" is different on every phone and empty for a search engine, so it is kept out of search results.
export const metadata: Metadata = { title: "Saved villas", robots: { index: false, follow: true } };

export default function SavedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
