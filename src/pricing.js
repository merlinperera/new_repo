// Pricing rules for a booking.
// Groups of GROUP_DISCOUNT_MIN passengers or more get a 10% discount.
export const GROUP_DISCOUNT_MIN = 4;
const GROUP_DISCOUNT = 0.1;

export function calculateTotal(unitPrice, passengers) {
  let total = unitPrice * passengers;
  if (passengers >= GROUP_DISCOUNT_MIN) {
    total = total * (1 - GROUP_DISCOUNT);
  }
  return Math.round(total * 100) / 100;
}
