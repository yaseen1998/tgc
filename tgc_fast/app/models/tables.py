from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship
from uuid import uuid4


def generate_uuid() -> str:
    """Generate UUID string"""
    return str(uuid4())


# ============================================
# TABLE MODELS
# ============================================

class Order(SQLModel, table=True):
    """Order table - stores order totals and summary"""
    __tablename__ = "orders"
    
    id: str = Field(default_factory=generate_uuid, primary_key=True)
    number: Optional[int] = Field(default=None, sa_column_kwargs={"autoincrement": True}, index=True)
    total: float 
    subtotal: float
    total_tax: float
    total_discount: float
    total_quantity: int
    
    # Relationship with products
    products: List["Product"] = Relationship(back_populates="order", cascade_delete=True)

    def calculate_totals(self):
        total, subtotal, total_tax, total_discount, total_quantity = 0, 0, 0, 0, 0
        for product in self.products:
            total += product.total
            subtotal += product.subtotal
            total_tax += product.tax_amount
            total_discount += product.discount_amount
            total_quantity += product.quantity
        self.total, self.subtotal, self.total_tax, self.total_discount, self.total_quantity = (
            total, subtotal, total_tax, total_discount, total_quantity
        )

class Product(SQLModel, table=True):
    """Product table - stores individual products in an order"""
    __tablename__ = "products"
    
    id: str = Field(default_factory=generate_uuid, primary_key=True)
    order_id: str = Field(foreign_key="orders.id")
    product: str = Field(index=True)
    quantity: int
    price_unit: float
    subtotal: float
    tax_percentage: float
    tax_amount: float
    discount_percentage: float
    discount_amount: float
    total: float
    checksum: str
    
    # Relationships
    order: Optional[Order] = Relationship(back_populates="products")
    variants: List["Variant"] = Relationship(back_populates="product", cascade_delete=True)

    def calculate(self):
        """Recalculate product pricing based on quantity and variants"""
        # Calculate base subtotal
        
        # Calculate subtotal
        self.subtotal = round(self.price_unit * self.quantity, 2)
        
        # Calculate discount
        self.discount_amount = round(self.subtotal * (self.discount_percentage / 100), 2)
        
        # Calculate tax on subtotal after discount
        taxable_amount = self.subtotal - self.discount_amount
        self.tax_amount = round(taxable_amount * (self.tax_percentage / 100), 2)
        
        # Calculate total
        self.total = round(self.subtotal - self.discount_amount + self.tax_amount, 2)


class Variant(SQLModel, table=True):
    """Variant table - stores product variants"""
    __tablename__ = "variants"
    
    id: str = Field(default_factory=generate_uuid, primary_key=True)
    product_id: str = Field(foreign_key="products.id")
    name: str
    
    # Relationships
    product: Optional[Product] = Relationship(back_populates="variants")
    option: Optional["Option"] = Relationship(back_populates="variant", cascade_delete=True, sa_relationship_kwargs={"uselist": False})


class Option(SQLModel, table=True):
    """Option table - stores variant options with extra pricing"""
    __tablename__ = "options"
    
    id: str = Field(default_factory=generate_uuid, primary_key=True)
    variant_id: str = Field(foreign_key="variants.id")
    name: str
    extra_price: float
    
    # Relationship
    variant: Optional[Variant] = Relationship(back_populates="option")
