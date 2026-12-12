/**
 * The line that runs from right to left across the top of the home page.
 * The owner writes it in /admin → Home page and can switch it off there; a "|" separates the points.
 * It is plain CSS (see .ticker in app/globals.css): no script, and it stops for visitors who ask for less motion.
 */
export default function Ticker({ text }: { text: string }) {
  const points = text
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!points.length) return null;

  // One half of the moving strip must never look empty, so short texts are repeated.
  const once = points.join("").length + points.length * 5;
  const half = Array.from({ length: Math.max(1, Math.ceil(110 / once)) }, () => points).flat();
  // Longer text takes longer to pass, so the reading speed stays about the same.
  const seconds = Math.max(20, Math.round((half.join("").length + half.length * 5) * 0.2));

  return (
    <div className="ticker bg-pine text-on-pine" style={{ "--ticker-time": `${seconds}s` } as React.CSSProperties}>
      <p className="sr-only">{points.join(". ")}</p>
      <div className="ticker-track py-2 text-[0.86rem] font-medium" aria-hidden="true">
        {[0, 1].map((n) => (
          <div key={n} className="ticker-half">
            {half.map((p, i) => (
              <span key={i} className="mx-5 inline-flex items-center gap-3">
                <span className="h-1.5 w-1.5 flex-none rounded-full bg-brass-light" />
                {p}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
