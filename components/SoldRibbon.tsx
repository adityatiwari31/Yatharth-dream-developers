/**
 * Gold "Sold out" ribbon across the top-right corner of a card picture.
 * Put it inside the picture's box, which must be `relative` and `overflow-hidden`.
 * The look is in app/globals.css (.sold-ribbon).
 */
export default function SoldRibbon({ label = "Sold out" }: { label?: string }) {
  return (
    <span className="sold-ribbon">
      <span>{label}</span>
    </span>
  );
}
