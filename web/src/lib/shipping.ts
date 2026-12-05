// Copy of the rule in server/src/orders/orders.service.ts (FREE_SHIPPING_FROM, SHIPPING_FEE).
// Used only to PREVIEW the fee: the server computes the real one when the order is placed.
// Change both places together.
export const FREE_SHIPPING_FROM = 2_000_000
export const SHIPPING_FEE = 30_000

export function shippingFeeFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
}
