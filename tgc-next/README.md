# TGC Next.js Frontend

Next.js 14+ application with App Router and Ant Design v5 for managing products with variants/options and order integration.

## Setup

```bash
npm install
npm run dev
```

Server runs on `http://localhost:3000`

## Pages

### Landing Page (`/`)
- Hero section for "The Grace Collection" women's dress store
- Navigation to Shop and Admin Panel

### Admin Routes (`/admin`)

1. **GET /admin/product** - Product management dashboard
   - Create/Update/Delete products with variants/options
   - Tax & discount as percentages (0-100%)

### Client Routes (`/client`)

1. **GET /client/products** - Product catalog with cart icon
   
2. **GET /client/products/:id** - Product detail
   - Variant selection, quantity input, price breakdown
   - Add to cart with MD5 checksum
   
3. **GET /client/order** - Shopping cart
   - Update quantity, remove products, order summary

## API Integration

Backend: `http://localhost:3001`

**Admin:** `/admin/products` - GET, POST, GET/:id, PATCH/:id, DELETE/:id

**Client:** 
- `/client/products` - GET, GET/:id
- `/client/order/product` - POST, PATCH/:id, DELETE/:id
- `/client/order` - GET

## Data Models

### Product
```javascript
{
  name, price, active,
  discountAmount: number,    // Percentage (0-100)
  taxAmount: number,         // Percentage (0-100)
  variants: [{ name, active, options: [{ name, extra_price, active }] }]
}
```

### Order Product Payload
```javascript
{
  id, product, quantity,
  tax_percentage, tax_amount, discount_amount, discount_percentage,
  total, subtotal, price_unit,
  variants: [{ id, name, option: { id, name, extra_price } }],
  checksum  // MD5 hash of productId + variant/option IDs
}
```

## Technologies

- Next.js 14+ (App Router)
- Ant Design v5
- Tailwind CSS
- crypto (MD5 checksum)

