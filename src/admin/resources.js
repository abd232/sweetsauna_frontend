/*
 * resources.js — describes every table the admin shows.
 *
 * The list page and the form page are generic: they read this config to know
 * which columns to show and which inputs to draw. To add a field, add it here.
 *
 * Catalog tables (products, categories, ...) are created by the ADMIN: add / edit / delete.
 * Users are created by shoppers: the admin can only VIEW them (readOnly).
 * Orders have their own pages (OrdersList.jsx / OrderDetail.jsx).
 *
 * Field types:
 *   text      single-line text           (maxLength, required)
 *   textarea  multi-line text            (required)
 *   number    number input               (min, max, step, suffix)
 *   select    dropdown                   (options)
 *   image     image upload with preview
 *   relation  checkbox list of rows from another table (resource = which one).
 *   dualList  two-box picker (Available ⇄ Selected) for products, grouped by category,
 *             so a whole category or single products can be added (DualListInput.jsx).
 *             "inverse" = the matching field on the other table, so linking from
 *             either side keeps both in sync (e.g. product.discountIds ↔ discount.productIds).
 *
 * Column formats: price (₪), percent, count (length of a list), bool (Yes/No badge),
 *                 blocked (Active/Blocked badge).
 *
 * The field names match the backend (Data/Entities in the ASP.NET project).
 */

const nameFields = [
  { name: 'name', label: 'Name', type: 'text', required: true, maxLength: 100 },
  { name: 'arabicName', label: 'Arabic name', type: 'text', maxLength: 100, dir: 'rtl', help: 'Shown to shoppers on the site.' },
]

export const RESOURCES = {
  products: {
    title: 'Products',
    singular: 'product',
    description: 'Items sold in the store.',
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'arabicName', label: 'Arabic name' },
      { name: 'price', label: 'Price', format: 'price' },
      { name: 'quantity', label: 'Stock' },
    ],
    fields: [
      ...nameFields,
      { name: 'price', label: 'Price', type: 'number', required: true, min: 0, step: 0.01, suffix: '₪' },
      { name: 'quantity', label: 'Stock quantity', type: 'number', required: true, min: 0, step: 1 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, dir: 'rtl' },
      { name: 'image', label: 'Image', type: 'image', help: 'JPG, PNG or WebP, up to 5 MB.' },
      { name: 'categoryIds', label: 'Categories', type: 'relation', resource: 'categories' },
      { name: 'tagIds', label: 'Tags', type: 'relation', resource: 'tags' },
      {
        name: 'specialMenuIds',
        label: 'Special menus',
        type: 'relation',
        resource: 'specialMenus',
        inverse: 'productIds',
        help: 'Rows on the home page this product appears in.',
      },
      { name: 'discountIds', label: 'Discounts', type: 'relation', resource: 'discounts', inverse: 'productIds' },
    ],
  },

  categories: {
    title: 'Categories',
    singular: 'category',
    description: 'Groups used by the store filter.',
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'arabicName', label: 'Arabic name' },
      { name: 'description', label: 'Description' },
    ],
    fields: [...nameFields, { name: 'description', label: 'Description', type: 'textarea', required: true, dir: 'rtl' }],
  },

  tags: {
    title: 'Tags',
    singular: 'tag',
    description: 'Labels shoppers can filter by.',
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'arabicName', label: 'Arabic name' },
    ],
    fields: nameFields,
  },

  specialMenus: {
    title: 'Special menus',
    singular: 'special menu',
    description: 'Product rows on the home page.',
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'arabicName', label: 'Arabic name' },
      { name: 'priority', label: 'Priority' },
      { name: 'productIds', label: 'Products', format: 'count' },
    ],
    fields: [
      ...nameFields,
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        required: true,
        options: Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) })),
        defaultValue: 1,
        help: '1 shows first on the home page, 10 shows last.',
      },
      { name: 'productIds', label: 'Products', type: 'relation', resource: 'products', inverse: 'specialMenuIds', searchable: true },
    ],
  },

  discounts: {
    title: 'Discounts',
    singular: 'discount',
    description: 'Percentage discounts and the products they apply to.',
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'arabicName', label: 'Arabic name' },
      { name: 'percentage', label: 'Percentage', format: 'percent' },
      { name: 'productIds', label: 'Products', format: 'count' },
    ],
    fields: [
      ...nameFields,
      { name: 'percentage', label: 'Percentage', type: 'number', required: true, min: 0, max: 100, step: 0.01, suffix: '%' },
      {
        name: 'productIds',
        label: 'Products',
        type: 'dualList',
        resource: 'products',
        inverse: 'discountIds',
        help: 'The discount applies to every product in the Selected list.',
      },
    ],
  },

  users: {
    title: 'Users',
    singular: 'user',
    description: 'Customer accounts (created by shoppers when they sign up).',
    readOnly: true,
    blockable: true, // each row gets a "Block" button (see ResourceList.jsx)
    columns: [
      { name: 'name', label: 'Name' },
      { name: 'phoneNumber', label: 'Phone number' },
      { name: 'address', label: 'Address' },
      { name: 'isAuthenticated', label: 'Authenticated', format: 'bool' },
      { name: 'isBlocked', label: 'Status', format: 'blocked' },
    ],
    fields: [],
  },
}

/** True for fields that link to rows of another table (checkbox list or dual list). */
export const isLinkField = (field) => field.type === 'relation' || field.type === 'dualList'

/** Tables stored in the backend (the rest of the admin is still preview data). */
export const CATALOG_KEYS = ['products', 'categories', 'tags', 'specialMenus', 'discounts']

/** Sidebar / dashboard sections, in order. Orders has its own pages but is listed here too. */
export const SECTIONS = [
  { title: 'Catalog', keys: ['products', 'categories', 'tags', 'specialMenus', 'discounts'] },
  { title: 'Customers', keys: ['users', 'orders'] },
]

/** Order statuses — the same four as the Django app. */
export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'shipping', label: 'Shipping' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

/** Title/description for orders (not a generic resource, but shown in the sidebar and dashboard). */
export const ORDERS_INFO = { title: 'Orders', description: 'Customer orders and their status.' }

/** Title of any sidebar entry. */
export const titleOf = (key) => (key === 'orders' ? ORDERS_INFO.title : RESOURCES[key].title)

/** URL segment for a resource: specialMenus → special-menus */
export const toSlug = (key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
export const fromSlug = (slug) => slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
