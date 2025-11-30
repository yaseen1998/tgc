"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Row, Col, Card, Typography, message, Spin, Button, Empty } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const API_LIST = "http://localhost:3001/client/products";

export default function ClientProductsPage() {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_LIST);
      const data = await res.json();
      setProducts(data?.data || []);
    } catch (err) {
      message.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div style={{ padding: 16, width: "100%", minHeight: "100vh", background: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>Products</Title>
        <Link href="/client/order">
          <Button type="primary" icon={<ShoppingCartOutlined />} size="large">
            Cart
          </Button>
        </Link>
      </div>
      {loading ? (
        <Spin />
      ) : (products?.length ? (
        <Row gutter={[16, 16]}>
          {(products || []).map((item) => {
            const id = item?.id || item?._id || item?.uuid || item?.product_id;
            const price = Number(item?.price ?? 0);
            const discountPercent = Number(item?.discountAmount ?? 0);
            const discountAmount = (price * discountPercent) / 100;
            const priceAfterDiscount = price - discountAmount;
            return (
              <Col key={id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  hoverable
                  title={item?.name || "Unnamed"}
                  cover={
                    <div style={{ background: "#f5f5f5", height: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Text type="secondary">No Image</Text>
                    </div>
                  }
                  actions={[
                    <Link key="view" href={`/client/products/${id}`}>
                      <Button type="link">View</Button>
                    </Link>,
                  ]}
                >
                  {discountAmount > 0 ? (
                    <div>
                      <Text delete type="secondary">Original: {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(price)}</Text>
                      <br />
                      <Text strong style={{ color: "#52c41a" }}>Discount {discountPercent.toFixed(1)}%: </Text>
                      <Text strong style={{ color: "#52c41a" }}>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(priceAfterDiscount)}</Text>
                    </div>
                  ) : (
                    <div>
                      <Text strong>Price: </Text>
                      <Text>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(price)}</Text>
                    </div>
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        <Empty description="No products found" />
      ))}
    </div>
  );
}
