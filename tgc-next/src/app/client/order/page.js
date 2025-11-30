"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Typography, Card, Button, message, Spin, Divider, Space, InputNumber, Popconfirm, Empty, Tag, Row, Col } from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const API_ORDER = "http://localhost:3001/client/order";
const API_UPDATE_QUANTITY = "http://localhost:3001/client/order/product";
const API_DELETE_PRODUCT = "http://localhost:3001/client/order/product";

export default function ClientOrderPage() {
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_ORDER);
      const data = await res.json();
      setOrder(data?.data ?? data);
    } catch (err) {
      message.error("Failed to load order");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, []);

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setLoading(true);
    try {
      const res = await fetch(`${API_UPDATE_QUANTITY}/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (!res.ok) throw new Error("Update failed");
      const data = await res.json();
      setOrder(data?.data ?? data);
      message.success("Quantity updated");
    } catch (err) {
      message.error(err.message || "Error updating quantity");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_DELETE_PRODUCT}/${productId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      const data = await res.json();
      setOrder(data?.data ?? data);
      message.success("Product removed from order");
    } catch (err) {
      message.error(err.message || "Error removing product");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 16, width: "100%", minHeight: "100vh", background: "#fff", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!order || !order?.products?.length) {
    return (
      <div style={{ padding: 16, width: "100%", minHeight: "100vh", background: "#fff" }}>
        <Title level={3} style={{ marginBottom: 16 }}>
          <ShoppingCartOutlined /> My Order
        </Title>
        <Empty description="No items in your order">
          <Link href="/client/products">
            <Button type="primary">Browse Products</Button>
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, width: "100%", minHeight: "100vh", background: "#fff" }}>
      <Title level={3} style={{ marginBottom: 16 }}>
        <ShoppingCartOutlined /> My Order
      </Title>
      
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space orientation="vertical" style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text strong>Order Number:</Text>
            <Tag color="blue">#{order.number}</Tag>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text strong>Total Items:</Text>
            <Text>{order.total_quantity}</Text>
          </div>
        </Space>
      </Card>

      <Space orientation="vertical" size={16} style={{ width: "100%" }}>
        {(order.products || []).map((item) => {
          return (
            <Card
              key={item.id}
              style={{ width: "100%" }}
              title={
                  <Space style={{ width: "100%", justifyContent: "space-between" }}>
                    <Text strong>{item.product}</Text>
                    <Popconfirm
                      title="Remove this item?"
                      onConfirm={() => handleDeleteProduct(item.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        loading={loading}
                      >
                        Remove
                      </Button>
                    </Popconfirm>
                  </Space>
                }
              >
                <Space orientation="vertical" style={{ width: "100%" }} size="small">
                  {/* Variants */}
                  {item.variants?.length > 0 && (
                    <div>
                      <Text type="secondary">Options: </Text>
                      {item.variants.map((variant, idx) => (
                        <Tag key={idx} color="default">
                          {variant.name}: {variant.option.name}
                          {variant.option.extra_price > 0 && ` (+$${variant.option.extra_price.toFixed(2)})`}
                        </Tag>
                      ))}
                    </div>
                  )}

                  <Divider style={{ margin: "8px 0" }} />

                  {/* Quantity */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Text>Quantity:</Text>
                    <InputNumber
                      min={1}
                      value={item.quantity}
                      onChange={(value) => handleUpdateQuantity(item.id, value)}
                      disabled={loading}
                      style={{ width: 100 }}
                    />
                  </div>

                  {/* Price Details */}
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text>Unit Price:</Text>
                    <Text>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.price_unit)}</Text>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text>Subtotal:</Text>
                    <Text strong>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.subtotal)}</Text>
                  </div>

                  {item.discount_amount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text type="success">Discount ({item.discount_percentage}%):</Text>
                      <Text type="success">-{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.discount_amount)}</Text>
                    </div>
                  )}

                  {item.tax_amount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text>Tax ({item.tax_percentage}%):</Text>
                      <Text>+{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.tax_amount)}</Text>
                    </div>
                  )}

                  <Divider style={{ margin: "8px 0" }} />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text strong>Item Total:</Text>
                    <Text strong style={{ color: "#1890ff", fontSize: 16 }}>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.total)}</Text>
                  </div>
                </Space>
              </Card>
          );
        })}
      </Space>

      <Divider />

      {/* Order Summary */}
      <Card title="Order Summary" style={{ maxWidth: 400, marginLeft: "auto" }}>
        <Space orientation="vertical" style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text>Subtotal:</Text>
            <Text strong>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(order.subtotal)}</Text>
          </div>
          {order.total_discount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text type="success">Total Discount:</Text>
              <Text type="success">-{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(order.total_discount)}</Text>
            </div>
          )}
          {order.total_tax > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text>Total Tax:</Text>
              <Text>+{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(order.total_tax)}</Text>
            </div>
          )}
          <Divider style={{ margin: "8px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Title level={4} style={{ margin: 0 }}>Total:</Title>
            <Title level={4} style={{ margin: 0, color: "#1890ff" }}>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(order.total)}</Title>
          </div>
        </Space>
      </Card>

      <Divider />

      <Space style={{ width: "100%", justifyContent: "center" }}>
        <Link href="/client/products">
          <Button>Continue Shopping</Button>
        </Link>
        <Button type="primary" size="large">
          Proceed to Checkout
        </Button>
      </Space>
    </div>
  );
}
