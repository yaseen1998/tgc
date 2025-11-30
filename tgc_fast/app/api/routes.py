from fastapi import APIRouter, HTTPException
from sqlmodel import select, Session
from sqlalchemy.orm import selectinload

from app.core.database import SessionDep
from app.models.tables import Order as OrderTable, Product as ProductTable
from app.models.tables import Variant as VariantTable, Option as OptionTable
from app.models.schemas import (
    Product, ProductUpdate, Order,
)

router = APIRouter()



@router.post("/order/product/", response_model=Product, status_code=201, tags=["product"])
def create_product(product_data: Product, session: SessionDep):
    """
    Create a new product with variants and options.
    If product with same checksum exists, update its quantity.
    Otherwise create a new product.
    """
    order = session.exec(select(OrderTable)).first()
    # Check if order exists or create new one
    if not order:
        # Create new order
        order = OrderTable(
            total=0,
            subtotal=0,
            total_tax=0,
            total_discount=0,
            total_quantity=0,
            number=1
        )
        session.add(order)
        session.flush()
    
    # Check if product with same checksum already exists in this order
    existing_product = session.exec(
        select(ProductTable).where(
            ProductTable.order_id == order.id,
            ProductTable.checksum == product_data.checksum
        )
    ).first()
    
    if existing_product:
        # Update quantity of existing product
        existing_product.quantity += product_data.quantity
        existing_product.calculate()
        
        # Update order totals
        order.calculate_totals()
        
        session.commit()
        session.refresh(existing_product)
        
        return existing_product
    
    # Create new product
    product = ProductTable(
        order_id=order.id,
        product=product_data.product,
        quantity=product_data.quantity,
        price_unit=product_data.price_unit,
        subtotal=product_data.subtotal,
        tax_percentage=product_data.tax_percentage,
        tax_amount=product_data.tax_amount,
        discount_percentage=product_data.discount_percentage,
        discount_amount=product_data.discount_amount,
        total=product_data.total,
        checksum=product_data.checksum
    )
    session.add(product)
    session.flush()  # Get product.id
    # Create variants and options
    for variant_data in product_data.variants:
        variant = VariantTable(
            product_id=product.id,
            name=variant_data.name
        )
        session.add(variant)
        session.flush()  # Get variant.id
        # Create option for this variant
        option = OptionTable(
            variant_id=variant.id,
            name=variant_data.option.name,
            extra_price=variant_data.option.extra_price
        )
        session.add(option)
    
    # Update order totals
    product.calculate()
    order.calculate_totals()
    
    session.commit()
    session.refresh(product)
    
    return product


@router.put("/order/product/{product_id}", response_model=Order, tags=["product"])
def update_product(product_id: str, product_data: ProductUpdate, session: SessionDep):
    """
    Update product quantity and recalculate all pricing. Returns the full order.
    """
    # Find product
    product = session.get(ProductTable, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Update quantity and recalculate
    product.quantity = product_data.quantity
    product.calculate()
        
    # Update order totals
    order_id = product.order_id
    order = session.get(OrderTable, order_id)
    order.calculate_totals()
    
    session.commit()
    
    # Load order with all relationships
    statement = select(OrderTable).where(OrderTable.id == order_id).options(
        selectinload(OrderTable.products).selectinload(ProductTable.variants).selectinload(VariantTable.option)
    )
    order = session.exec(statement).first()
    
    return order


@router.delete("/order/product/{product_id}", response_model=Order, tags=["product"])
def delete_product(product_id: str, session: SessionDep):
    """
    Delete a product by ID and return the updated order.
    """
    # Find product
    product = session.get(ProductTable, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    order_id = product.order_id
    order = session.get(OrderTable, order_id)
    
    # Delete product (will cascade to variants and options)
    session.delete(product)
    
    # Update order totals
    order.calculate_totals()
    
    session.commit()
    
    # Load order with all relationships
    statement = select(OrderTable).where(OrderTable.id == order_id).options(
        selectinload(OrderTable.products).selectinload(ProductTable.variants).selectinload(VariantTable.option)
    )
    order = session.exec(statement).first()
    
    return order


@router.get("/order", response_model=dict | Order, tags=["order"])
def get_first_order(session: SessionDep):
    """
    Get the first order with all data if exists, otherwise return empty object
    """
    statement = select(OrderTable).options(
        selectinload(OrderTable.products).selectinload(ProductTable.variants).selectinload(VariantTable.option)
    ).limit(1)
    order = session.exec(statement).first()
    
    if not order:
        return {}
    
    return order

