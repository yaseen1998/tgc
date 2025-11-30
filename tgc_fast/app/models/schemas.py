from typing import Optional, List
from sqlmodel import SQLModel


# ============================================
# REQUEST/RESPONSE MODELS
# ============================================

class Option(SQLModel):
    """Option model"""
    name: str
    extra_price: float


class Variant(SQLModel):
    """Variant model"""
    name: str
    option: Option


class Product(SQLModel):
    """Product model for create and response"""
    id: Optional[str] = None
    order_id: Optional[str] = None  # Optional - will create new order if not provided
    product: str
    quantity: int
    price_unit: float
    subtotal: float
    tax_percentage: float
    tax_amount: float
    discount_percentage: float
    discount_amount: float
    total: float
    checksum: str
    variants: List[Variant] = []


class ProductUpdate(SQLModel):
    """Model for updating a product"""
    quantity: int


class Order(SQLModel):
    """Order model for response"""
    id: Optional[str] = None
    number: Optional[int] = None
    total: Optional[float] = None
    subtotal: Optional[float] = None
    total_tax: Optional[float] = None
    total_discount: Optional[float] = None
    total_quantity: Optional[int] = None
    products: List[Product] = []
