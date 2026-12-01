/*
 * CartProvider.jsx — holds the shopping cart.
 *
 * For now the cart is saved in the browser (localStorage), so it survives a refresh
 * but is not shared between devices. When auth is added, the same functions here
 * will call the backend cart API instead, and the components won't need to change.
 *
 * Each cart item: { id, name, arabicName, price, imageUrl, quantity }
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './CartContext'

const STORAGE_KEY = 'sweetSauna.cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return [] // broken or missing data: start with an empty cart
  }
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [isOpen, setIsOpen] = useState(false) // is the cart drawer showing?

  // Save to localStorage every time the cart changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  /** Add a product, or increase its quantity if it's already in the cart. */
  const addItem = useCallback((product, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      const { id, name, arabicName, price, imageUrl } = product
      return [...current, { id, name, arabicName, price, imageUrl, quantity }]
    })
  }, [])

  /** Set an exact quantity; 0 or less removes the item. */
  const setQuantity = useCallback((productId, quantity) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((item) => item.id !== productId)
        : current.map((item) => (item.id === productId ? { ...item, quantity } : item)),
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((current) => current.filter((item) => item.id !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }),
    [items, isOpen, addItem, setQuantity, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
