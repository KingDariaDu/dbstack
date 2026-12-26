export function checkout(subtotalCents, isMember = false) {
  if (!Number.isInteger(subtotalCents) || subtotalCents < 0) throw new RangeError("subtotal must be non-negative integer cents");
  const discounted = isMember ? Math.round(subtotalCents * 0.9) : subtotalCents;
  const tax = Math.round(discounted * 0.1);
  return discounted + tax;
}
