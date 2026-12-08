/*
 * customer.js — shopper sign-in, cart and orders (backend: Features/Customers/*).
 *
 * Sign-in flow (phone + SMS code, no password):
 *   startSignIn(phone)          → { next: 'code', resendAfterSeconds } SMS sent
 *                                 { next: 'done' }  already signed in with this number here
 *   verifyCode(phone, code)     → { next: 'done', me } known number
 *                                 { next: 'details' } new number: ask name + address
 *   register(name, address)     → { next: 'done', me }
 */
import { apiGet, apiSend } from './client'

export const CUSTOMER_ME_KEY = ['customer', 'me']
export const CART_KEY = ['cart']
export const MY_ORDERS_KEY = ['orders', 'mine']

export const getCustomerMe = () => apiGet('/api/customer/me')
export const startSignIn = (phoneNumber) => apiSend('POST', '/api/customer/start', { phoneNumber })
export const verifyCode = (phoneNumber, code) => apiSend('POST', '/api/customer/verify', { phoneNumber, code })
export const register = (name, address) => apiSend('POST', '/api/customer/register', { name, address })
export const signOutCustomer = () => apiSend('POST', '/api/customer/logout')

// Account page ("حسابي")
export const MY_DEVICES_KEY = ['customer', 'devices']
export const updateCustomerMe = (name) => apiSend('PUT', '/api/customer/me', { name })

// Saved delivery addresses: [{ id, label, text, isDefault }], main one first
export const MY_ADDRESSES_KEY = ['customer', 'addresses']
export const getMyAddresses = () => apiGet('/api/customer/addresses')
export const addAddress = ({ label, text, makeDefault = false }) =>
  apiSend('POST', '/api/customer/addresses', { label, text, makeDefault })
export const updateAddress = (id, { label, text }) => apiSend('PUT', `/api/customer/addresses/${id}`, { label, text })
export const setDefaultAddress = (id) => apiSend('POST', `/api/customer/addresses/${id}/default`)
export const deleteAddress = (id) => apiSend('DELETE', `/api/customer/addresses/${id}`)
export const getMyDevices = () => apiGet('/api/customer/devices') // [{ id, userAgent, createdAt, lastSeenAt, isCurrent }]
export const signOutAllDevices = () => apiSend('POST', '/api/customer/logout-all')

// Cart (every call returns the whole cart: { items, count, total })
export const getCart = () => apiGet('/api/cart')
export const addToCart = (productId, quantity = 1) => apiSend('POST', '/api/cart/items', { productId, quantity })
export const setCartQuantity = (productId, quantity) => apiSend('PUT', `/api/cart/items/${productId}`, { quantity })
export const removeFromCart = (productId) => apiSend('DELETE', `/api/cart/items/${productId}`)

// Orders
export const placeOrder = (addressId) => apiSend('POST', '/api/orders', { addressId })
export const getMyOrders = () => apiGet('/api/orders')

/** Order status → Arabic label (same four statuses as the admin). */
export const ORDER_STATUS_AR = {
  pending: 'قيد التجهيز',
  shipping: 'قيد الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
}
