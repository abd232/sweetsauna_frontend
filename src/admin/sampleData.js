/*
 * sampleData.js — TEMPORARY sample rows so the admin pages have something to show.
 * Catalog rows are taken from the old Django database. Users and orders are
 * MADE-UP placeholders (not real customers).
 * This file gets deleted when the admin is connected to the backend.
 */

export const SAMPLE_DATA = {
  categories: [
    { id: 1, name: 'Caps', arabicName: 'طواقي', description: 'طواقي' },
    { id: 2, name: 'Shapewear', arabicName: 'مشدات', description: 'مشدات' },
    { id: 3, name: 'Slimming Pants', arabicName: 'بلاطين تنحيف', description: 'بلاطين مخصصة للتنحيف وشد الأرداف والأرجل' },
  ],

  tags: [
    { id: 1, name: 'weight loss', arabicName: 'انقاص الوزن' },
    { id: 2, name: 'caps', arabicName: 'طواقي' },
    { id: 3, name: 'Bags', arabicName: 'شناتي' },
    { id: 4, name: 'accessories', arabicName: 'اكسسوارات' },
    { id: 5, name: 'discount', arabicName: 'عرض' },
    { id: 6, name: 'underwears', arabicName: 'ملابس داخلية' },
  ],

  specialMenus: [
    { id: 1, name: 'Caps', arabicName: 'طواقي', priority: 9, productIds: [1, 2, 3, 4] },
    { id: 2, name: 'Shapewear', arabicName: 'مشدات', priority: 10, productIds: [8, 9] },
  ],

  // Example discount (made up) so the linking can be tried out.
  discounts: [{ id: 1, name: 'Caps sale', arabicName: 'تخفيضات الطواقي', percentage: 10, productIds: [1, 2] }],

  products: [
    { id: 1, name: 'off-white Nike caps', arabicName: 'طاقية نايك الاصلية', price: 20, quantity: 100, description: '', imageUrl: null, categoryIds: [1], tagIds: [2], specialMenuIds: [1], discountIds: [1] },
    { id: 2, name: 'Navy Nike caps', arabicName: 'طاقية نايك الاصلية', price: 20, quantity: 100, description: '', imageUrl: null, categoryIds: [1], tagIds: [2], specialMenuIds: [1], discountIds: [1] },
    { id: 3, name: 'Blue Nike caps', arabicName: 'طاقية نايك الاصلية', price: 20, quantity: 100, description: '', imageUrl: null, categoryIds: [1], tagIds: [], specialMenuIds: [1], discountIds: [] },
    { id: 4, name: 'Khaki Nike caps', arabicName: 'طاقية نايك الاصلية', price: 20, quantity: 100, description: '', imageUrl: null, categoryIds: [1], tagIds: [], specialMenuIds: [1], discountIds: [] },
    { id: 8, name: 'Sauna Pants', arabicName: 'بنطلون ساونا للتنحيف', price: 40, quantity: 100, description: '', imageUrl: null, categoryIds: [3], tagIds: [1], specialMenuIds: [2], discountIds: [] },
    { id: 9, name: 'Posture Corrector', arabicName: 'مشد الظهر والأكتاف', price: 50, quantity: 100, description: '', imageUrl: null, categoryIds: [2], tagIds: [], specialMenuIds: [2], discountIds: [] },
  ],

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
