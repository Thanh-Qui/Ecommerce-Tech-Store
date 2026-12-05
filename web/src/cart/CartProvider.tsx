import { useEffect, useState, type ReactNode } from 'react'
import { CartContext, maxQuantity, type CartItem, type CartState } from './cart-context.ts'

const STORAGE_KEY = 'techstore_cart'

// Read the saved cart. localStorage only holds strings, and the value may be
// missing or broken (edited by hand, old format...), so never trust it blindly.
function loadCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? (saved as CartItem[]) : []
  } catch {
    return []
  }
}

// Keep quantity between 1 and maxQuantity(stock)
const clamp = (quantity: number, stock: number) => Math.max(1, Math.min(quantity, maxQuantity(stock)))

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  // Save after every change, so the cart survives a reload or closing the tab
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value: CartState = {
    items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),

    addItem: (item, quantity) => {
      const existing = items.find((i) => i.variantId === item.variantId)
      const newQuantity = clamp((existing?.quantity ?? 0) + quantity, item.stock)
      // Never change state in place: build a new array so React sees the change
      setItems(
        existing
          ? items.map((i) => (i.variantId === item.variantId ? { ...item, quantity: newQuantity } : i))
          : [...items, { ...item, quantity: newQuantity }],
      )
      return newQuantity
    },

    updateQuantity: (variantId, quantity) =>
      setItems(items.map((i) => (i.variantId === variantId ? { ...i, quantity: clamp(quantity, i.stock) } : i))),

    removeItem: (variantId) => setItems(items.filter((i) => i.variantId !== variantId)),

    clear: () => setItems([]),
  }

  return <CartContext value={value}>{children}</CartContext>
}
