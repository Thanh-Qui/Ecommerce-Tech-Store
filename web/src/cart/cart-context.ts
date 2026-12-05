import { createContext, useContext } from 'react'

// One line of the cart. variantId is the key: Part 11 sends [{ variantId, quantity }] to the API.
// Name, price and image are copies taken when the item was added, only for display:
// the server re-reads the real price and stock when the order is placed.
export type CartItem = {
  variantId: number
  productSlug: string
  productName: string
  variantName: string // e.g. "256GB - Cam vũ trụ"
  unitPrice: number // price after discount
  thumbnailUrl: string | null
  quantity: number
  stock: number // upper limit for quantity
}

// Same limit as CreateOrderDto on the server: "Mỗi sản phẩm mua tối đa 10 chiếc"
export const MAX_PER_ITEM = 10

// Most a line can hold: what is in stock, but never more than the per-order limit
export const maxQuantity = (stock: number) => Math.min(stock, MAX_PER_ITEM)

export type CartState = {
  items: CartItem[]
  totalQuantity: number // number on the header badge
  subtotal: number
  // Adds (or increases) a line; quantity is capped by stock. Returns the quantity now in the cart.
  addItem: (item: Omit<CartItem, 'quantity'>, quantity: number) => number
  updateQuantity: (variantId: number, quantity: number) => void
  removeItem: (variantId: number) => void
  clear: () => void
}

export const CartContext = createContext<CartState | null>(null)

export function useCart(): CartState {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart() must be used inside <CartProvider>')
  return value
}
