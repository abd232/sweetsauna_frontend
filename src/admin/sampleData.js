/*
 * sampleData.js — TEMPORARY preview data for the parts of the admin that don't have a backend yet:
 * users, blocked phone numbers and orders. These are MADE-UP placeholders (not real customers).
 * The catalog (products, categories, tags, special menus, discounts) now comes from the backend.
 * This file gets deleted when auth and orders are built.
 */

export const PREVIEW_DATA = {
  // Made-up placeholder users (users sign up themselves; the admin only views them).
  users: [
    { id: 1, name: 'Sample Customer A', address: 'Example Street 1, Haifa', phoneNumber: '050-000-0001', isAuthenticated: true, isBlocked: false },
    { id: 2, name: 'Sample Customer B', address: 'Example Street 2, Nazareth', phoneNumber: '050-000-0002', isAuthenticated: true, isBlocked: false },
    { id: 3, name: 'Sample Customer C', address: 'Example Street 3, Akko', phoneNumber: '050-000-0003', isAuthenticated: false, isBlocked: false },
  ],

  // Phone numbers that can't register (filled by "Block", emptied by "Unblock").
  // Kept separately from users, so the ban stays even if the user is deleted.
  blockedPhoneNumbers: [],

  // Made-up placeholder orders.
  orders: [
    {
      id: 101,
      userId: 1,
      createdAt: '2026-11-28T10:15:00Z',
      status: 'pending',
      items: [
        { productId: 1, name: 'off-white Nike caps', quantity: 2, price: 18 },
        { productId: 8, name: 'Sauna Pants', quantity: 1, price: 40 },
      ],
    },
    {
      id: 102,
      userId: 2,
      createdAt: '2026-11-25T16:40:00Z',
      status: 'shipping',
      items: [{ productId: 9, name: 'Posture Corrector', quantity: 1, price: 50 }],
    },
    {
      id: 103,
      userId: 1,
      createdAt: '2026-11-20T09:05:00Z',
      status: 'delivered',
      items: [{ productId: 3, name: 'Blue Nike caps', quantity: 3, price: 20 }],
    },
  ],
}
