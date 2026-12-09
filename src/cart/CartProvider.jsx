/*
 * CartProvider.jsx — the shopping cart, saved on the server (/api/cart).
 *
 * The cart belongs to a signed-in shopper, so:
 *   addItem(product)  → signs in first if needed (pop-up), then adds the product
 *   openCart()        → signs in first if needed, then opens the cart drawer
 * Prices always come from the server (discounts included).
 *
 * Each cart item: { id (product id), name, arabicName, price, originalPrice, imageUrl, quantity, stock }
 * The server caps quantities at the stock; when it does, it answers with an error (shown as a toast)
 * and the cart is reloaded, so the shopper sees the real amount.
 * The functions keep the same names as before, so components didn't need to change.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CART_KEY, addToCart, getCart, removeFromCart, setCartQuantity } from '../api/customer'
import { useCustomer } from '../customer/CustomerContext'
import { displayName } from '../utils/format'
import { CartContext } from './CartContext'

const EMPTY = { items: [], count: 0, total: 0 }

/** Backend cart line → the shape the components use. */
const toItem = (line) => ({
  id: line.productId,
  name: line.name,
  arabicName: line.arabicName,
  price: line.price,
  originalPrice: line.originalPrice,
  imageUrl: line.imageUrl,
  quantity: line.quantity,
  stock: line.stock, // pieces left now; quantity > stock must be lowered before ordering
})

export default function CartProvider({ children }) {
  const queryClient = useQueryClient()
  const { isSignedIn, requireCustomer, markSignedOut } = useCustomer()
  const [isOpen, setIsOpen] = useState(false)

  // The cart used to live in the browser; it's on the server now. Clear the old copy once.
  useEffect(() => {
    localStorage.removeItem('sweetSauna.cart')
  }, [])

  const cart = useQuery({
    queryKey: CART_KEY,
    queryFn: getCart,
    enabled: isSignedIn,
    retry: false,
  })

  // Signed out by the server (e.g. the number was blocked) → forget the cart.
  useEffect(() => {
    if (cart.error?.status === 401) markSignedOut()
  }, [cart.error, markSignedOut])

  /** Runs a cart call; the server answers with the whole cart, which we store. Errors show as a toast. */
  const mutation = useMutation({
    mutationFn: (call) => call(),
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
    onError: (err) => {
      if (err.status === 401) markSignedOut()
      toast.error(err.message, { id: 'cart-error' }) // same id: a burst of errors shows one toast
      queryClient.invalidateQueries({ queryKey: CART_KEY })
    },
  })
  const run = mutation.mutate

  /** Add a product (sign in first if needed). The card's +/− buttons use setQuantity, so this is the first add. */
  const addItem = useCallback(
    (product, quantity = 1) =>
      requireCustomer(() =>
        run(() => addToCart(product.id, quantity), {
          onSuccess: () => toast.success(`تمت إضافة «${displayName(product)}» إلى السلة`, { id: `cart-add-${product.id}` }),
        }),
      ),
    [requireCustomer, run],
  )

  /** Set an exact quantity; 0 removes the item. Shown immediately, then confirmed by the server. */
  const setQuantity = useCallback(
    (productId, quantity) => {
      const line = queryClient.getQueryData(CART_KEY)?.items.find((i) => i.productId === productId)
      const name = line ? `«${displayName(line)}» ` : ''
      queryClient.setQueryData(CART_KEY, (current) => {
        if (!current) return current
        const items = current.items
          .map((i) => (i.productId === productId ? { ...i, quantity } : i))
          .filter((i) => i.quantity > 0)
        return {
          items,
          count: items.reduce((s, i) => s + i.quantity, 0),
          total: items.reduce((s, i) => s + i.price * i.quantity, 0),
        }
      })
      run(() => (quantity < 1 ? removeFromCart(productId) : setCartQuantity(productId, quantity)), {
        // Same id per product: clicking + several times updates one toast instead of stacking many.
        onSuccess: () =>
          quantity < 1
            ? toast.success(`تم حذف ${name}من السلة`, { id: `cart-qty-${productId}` })
            : toast.success(`تم تعديل كمية ${name}إلى ${quantity}`, { id: `cart-qty-${productId}` }),
      })
    },
    [queryClient, run],
  )

  const removeItem = useCallback((productId) => setQuantity(productId, 0), [setQuantity])

  /** After placing an order the server empties the cart; mirror that here. */
  const clearCart = useCallback(() => queryClient.setQueryData(CART_KEY, EMPTY), [queryClient])

  const openCart = useCallback(() => requireCustomer(() => setIsOpen(true)), [requireCustomer])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const data = isSignedIn ? (cart.data ?? EMPTY) : EMPTY

  const value = useMemo(
    () => ({
      items: data.items.map(toItem),
      count: data.count,
      total: data.total,
      isLoading: isSignedIn && cart.isLoading,
      isSaving: mutation.isPending,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      isOpen: isOpen && isSignedIn,
      openCart,
      closeCart,
    }),
    [data, isSignedIn, cart.isLoading, mutation.isPending, addItem, setQuantity, removeItem, clearCart, isOpen, openCart, closeCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
