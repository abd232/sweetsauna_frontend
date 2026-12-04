/*
 * CartContext.js — lets any component read or change the cart.
 *
 * Usage inside a component:
 *   const { items, count, total, addItem, setQuantity, removeItem, openCart, isSaving, error } = useCart()
 *
 * The data itself is managed by <CartProvider> (CartProvider.jsx).
 */
import { createContext, useContext } from 'react'

export const CartContext = createContext(null)

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart must be used inside <CartProvider>')
  return cart
}
