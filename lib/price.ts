/**
 * Which price to show for a villa or a project category.
 * `price` is what the buyer pays: the offer price when one is set, otherwise the actual price.
 * `was` is the higher original price, shown struck through before it; 0 when there is no offer,
 * so a listing with only one price shows that price plainly and never crossed out.
 */
export function priceToShow(actualPrice: number, discountedPrice: number) {
  const price = discountedPrice > 0 ? discountedPrice : actualPrice;
  const was = discountedPrice > 0 && actualPrice > discountedPrice ? actualPrice : 0;
  return { price, was };
}
