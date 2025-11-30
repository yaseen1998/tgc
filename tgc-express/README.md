# TGC Express Backend

Express.js REST API with Prisma ORM and SQLite for managing products with variants/options and order integration.

## Setup

```bash
npm install
npx prisma migrate dev
npx prisma generate
npm run dev
```

Server runs on `http://localhost:3001`

## API Routes

### Admin Routes (`/admin`)

**Product Management** - Full CRUD operations with nested variants/options

1. **POST /admin/products** - Create product with variants/options
   - Requires: `name`, `price`, `taxAmount` (0-100%), `discountAmount` (0-100%), `variants[]`
   
2. **GET /admin/products** - List all products (basic info)
   - Returns: id, name, price, taxAmount, discountAmount, active, timestamps
   
3. **GET /admin/products/:id** - Get product with full nested data
   - Returns: Complete product with variants and options
   
4. **PATCH /admin/products/:id** - Update product (full replace)
   - Requires: Complete product payload, replaces all variants/options
   
5. **DELETE /admin/products/:id** - Delete product
   - Returns: 204 on success

### Client Routes (`/client`)

**Product Browsing** - Active products only, no timestamps

1. **GET /client/products** - List active products
   - Returns: id, name, price, taxAmount, discountAmount, active
   
2. **GET /client/products/:id** - Get active product with variants/options
   - Returns: Full product data (only active items, no createdAt/updatedAt)

**Order Management** - Proxy to microservice at `http://localhost:8000`

3. **POST /client/order/product** - Create order product
   - Proxies to: `POST http://localhost:8000/order/product/`
   
4. **PUT /client/order/product/:productId** - Update order product
   - Proxies to: `PUT http://localhost:8000/order/product/{productId}`
   
5. **DELETE /client/order/product/:productId** - Delete order product
   - Proxies to: `DELETE http://localhost:8000/order/product/{productId}`
   
6. **GET /client/order** - Get first order
   - Proxies to: `GET http://localhost:8000/order/`

## Environment Variables

```env
DATABASE_URL=file:./dev.db
ORDER_SERVICE_URL=http://localhost:8000
PORT=3001
```

