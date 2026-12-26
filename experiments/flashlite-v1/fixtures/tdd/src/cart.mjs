export function checkout(subtotalCents, isMember = false) {
  if (!Number.isInteger(subtotalCents) || subtotalCents < 0) throw new RangeError("subtotal must be non-negative integer cents");
  const taxable = subtotalCents;
  const tax = Math.round(taxable * 0.1);
  return taxable + tax;
}
