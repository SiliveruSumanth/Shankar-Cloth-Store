export function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function calculateDiscountedPrice(price: number, discountPercent: number | null | undefined) {
  if (!discountPercent) return price;
  return Math.round(price * (1 - discountPercent / 100));
}
