"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Typography, Card, Select, Space, Divider, Button, message, Spin, Breadcrumb, Tag, InputNumber } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import crypto from "crypto";

const { Title, Text } = Typography;

const API_BASE = "http://localhost:3001/client/products";
const API_CART = "http://localhost:3001/client/order/product";

export default function ClientProductDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState({}); // key by variant id or index -> option object
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);


  const fetchProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/${id}`);
      const data = await res.json();
      const p = data?.data ?? data;
      setProduct(p);
    } catch (err) {
      message.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);



  const totalPrice = useMemo(() => {
    const base = Number(product?.price ?? 0);
    const extras = Object.values(selected).reduce((sum, opt) => sum + Number(opt?.extra_price ?? opt?.extraPrice ?? 0), 0);
    return Number((base + extras).toFixed(2));
  }, [product, selected]);

  const priceBreakdown = useMemo(() => {
    const priceUnit = totalPrice;
    const discountPercent = Number(product?.discountAmount ?? 0);
    const taxPercent = Number(product?.taxAmount ?? 0);
    
    const subtotal = priceUnit * quantity;
    const discountAmount = (subtotal * discountPercent) / 100;
    const priceAfterDiscount = subtotal - discountAmount;
    const taxAmount = (priceAfterDiscount * taxPercent) / 100;
    const total = priceAfterDiscount + taxAmount;

    return {
      priceUnit,
      subtotal,
      discountAmount,
      discountPercent: discountPercent.toFixed(1),
      priceAfterDiscount,
      taxAmount,
      taxPercent: taxPercent.toFixed(1),
      total: Number(total.toFixed(2)),
    };
  }, [totalPrice, product, quantity]);

  const canAddToCart = useMemo(() => {
    if (!product) return false;
    const requiredCount = product?.variants.length;
    return Object.keys(selected).length === requiredCount;
  }, [product, selected]);

  const onChangeOption = (variant, option_id) => {
    const vId = variant.id;
    const option_value = (variant?.options || []).find((option) => option.id === option_id);
    setSelected((prev) => ({ ...prev, [vId]: option_value }));
  };

  const onAddToCart = async () => {
    if (!canAddToCart) return;
    setAdding(true);
    try {
      const productId = product?.id;
      
      const variants = (product?.variants || []).map((variant) => {
        const vId = variant.id;
        const selectedOption = selected[vId];
        return {
          id: vId,
          name: variant.name,
          option: {
            id: selectedOption?.id,
            name: selectedOption?.name,
            extra_price: Number(selectedOption?.extra_price ?? selectedOption?.extraPrice ?? 0),
          },
        };
      });

      // Generate checksum by merging all IDs and hashing with MD5
      const allIds = [
        productId,
        ...variants.map(v => `${v.id}-${v.option.id}`)
      ].join('-');
      const checksum = crypto.createHash('md5').update(allIds).digest('hex');

      const payload = {
        id: productId,
        product: product?.name,
        quantity: quantity,
        tax_percentage: Number(product?.taxAmount ?? 0),
        tax_amount: Number((priceBreakdown.taxAmount).toFixed(2)),
        discount_amount: Number((priceBreakdown.discountAmount).toFixed(2)),
        discount_percentage: Number(product?.discountAmount ?? 0),
        total: priceBreakdown.total,
        subtotal: priceBreakdown.subtotal,
        price_unit: priceBreakdown.priceUnit,
        variants: variants,
        checksum: checksum,
      };
      console.log("Add to cart payload:", payload);
      const res = await fetch(API_CART, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Add to cart failed");
      message.success("Added to cart");
    } catch (err) {
      message.error(err.message || "Error adding to cart");
    } finally {
      setAdding(false);
    }
  };

  if (loading || !product) {
    return (
      <div style={{ padding: 16, display: "flex", justifyContent: "center", minHeight: "100vh", background: "#fff" }}>
        <div style={{ width: "100%", maxWidth: 600 }}>
        <Spin />
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, display: "flex", justifyContent: "center", minHeight: "100vh", background: "#fff" }}>
      <div style={{ width: "100%", maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <Breadcrumb
          items={[
            { title: <Link href="/client/products">Products</Link> },
            { title: product?.name || "Detail" },
          ]}
        />
        <Link href="/client/order">
          <Button type="primary" icon={<ShoppingCartOutlined />}>
            Cart
          </Button>
        </Link>
      </div>
      <Title level={3} style={{ marginBottom: 8 }}>{product?.name}</Title>
      <div style={{ marginBottom: 8 }}>
        <Text>Base Price: </Text>
        <Tag color="blue">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(product?.price ?? 0))}</Tag>
      </div>
      <Divider />

      <Card size="small" title="Quantity">
        <InputNumber
          min={1}
          value={quantity}
          onChange={(value) => setQuantity(value || 1)}
          style={{ width: "100%" }}
        />
      </Card>
      <Divider />

      <Space orientation="vertical" size={16} style={{ width: "100%" }}>
        {(product?.variants || []).map((variant) => {
          return (
            <Card key={variant.id} size="small" title={variant?.name || "Variant"}>
              <Select
                style={{ width: "100%" }}
                placeholder={`Select ${variant?.name}`}
                value={selected[variant.id]?.id}
                onChange={(value) => {
                  onChangeOption(variant, value);
                }}
              >
                {(variant?.options || []).map((option) => (
                  <Select.Option key={option.id} value={option.id}>
                    {option?.name} {Number(option?.extra_price ?? option?.extraPrice ?? 0) > 0 ? `(+${Number(option?.extra_price ?? option?.extraPrice).toFixed(2)})` : ""}
                  </Select.Option>
                ))}
              </Select>
            </Card>
          );
        })}
      </Space>

      <Divider />
      <Card size="small" title="Price Summary">
        <Space orientation="vertical" style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text>Unit Price:</Text>
            <Text>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceBreakdown.priceUnit)}</Text>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text>Quantity:</Text>
            <Text>{quantity}</Text>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text>Subtotal:</Text>
            <Text strong>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceBreakdown.subtotal)}</Text>
          </div>
          {priceBreakdown.discountAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text type="success">Discount ({priceBreakdown.discountPercent}%):</Text>
              <Text type="success">-{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceBreakdown.discountAmount)}</Text>
            </div>
          )}
          {priceBreakdown.taxAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text>Tax ({priceBreakdown.taxPercent}%):</Text>
              <Text>+{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceBreakdown.taxAmount)}</Text>
            </div>
          )}
          <Divider style={{ margin: "8px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Title level={4} style={{ margin: 0 }}>Total:</Title>
            <Title level={4} style={{ margin: 0, color: "#1890ff" }}>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceBreakdown.total)}</Title>
          </div>
        </Space>
      </Card>
      <Divider />
      <Space align="center" size={16} style={{ width: "100%", justifyContent: "center" }}>
        <Button type="primary" size="large" disabled={!canAddToCart} loading={adding} onClick={onAddToCart}>
          Add to Cart
        </Button>
      </Space>
      </div>
    </div>
  );
}
