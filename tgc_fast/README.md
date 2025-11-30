# TGC FastAPI Backend

FastAPI REST API with SQLModel ORM and SQLite for order management with products, variants, and options.

## Setup

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
fastapi dev main.py
```

Server runs on `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

## API Routes

**Order Management** - Manages orders with products, variants, and options

1. **POST /product/** - Create order product
   - Creates product or updates quantity if checksum exists
   - Requires: `product`, `quantity`, `price_unit`, `subtotal`, `tax_percentage`, `tax_amount`, `discount_percentage`, `discount_amount`, `total`, `checksum`, `variants[]`
   - Returns: Created/updated product object

2. **PUT /product/:productId** - Update product quantity
   - Updates quantity and recalculates all pricing automatically
   - Requires: `quantity`
   - Returns: Complete order with all products

3. **DELETE /order/product/:productId** - Delete order product
   - Removes product from order, recalculates totals
   - Returns: Updated order after deletion

4. **GET /order** - Get first order
   - Retrieves order with full nested data (products, variants, options)
   - Returns: Complete order object or `{}` if no order exists

---

## Environment Variables

```env
DATABASE_URL=sqlite:///./tgc.db
```
