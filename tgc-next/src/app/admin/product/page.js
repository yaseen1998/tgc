"use client";

import { useEffect, useState } from "react";
import { Layout, Typography, message, Divider, Button, Modal } from "antd";
import ProductForm from "./components/ProductForm.jsx";
import ProductTable from "./components/ProductTable.jsx";
import UpdateModal from "./components/UpdateModal.jsx";

const { Header, Content } = Layout;
const { Title } = Typography;

const API_BASE = "http://localhost:3001/admin/products";

export default function AdminProductPage() {
  const [products, setProducts] = useState([]);
  const [detail, setDetail] = useState(null);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();
      console.log("Fetched products:", data);
      setProducts(data?.data || []);
    } catch (err) {
      message.error("Failed to load products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      message.success("Product deleted");
      fetchProducts();
    } catch (err) {
      message.error(err.message || "Error deleting product");
    }
  };


  const onOpenUpdate = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`);
      const data_json = await res.json()
      const data = data_json.data;
      setDetail(data);
      setUpdateOpen(true);
    } catch (err) {
      message.error("Failed to open update");
    }
  };

  const handleUpdateSuccess = () => {
    setUpdateOpen(false);
    setDetail(null);
    fetchProducts();
  };

  const handleCreateSuccess = () => {
    setCreateOpen(false);
    fetchProducts();
  };


  return (
    <Layout style={{ minHeight: "100vh", background: "#fff" }}>
      <Header style={{ background: "#fff", padding: 0 }}>
        <div style={{ padding: 16 }}>
          <Title level={3} style={{ margin: 0 }}>Admin · Products</Title>
        </div>
      </Header>
      <Content>
        <div style={{ padding: 16, width: "100%" }}>
          <Button type="primary" onClick={() => setCreateOpen(true)}>Create Product</Button>

          <Divider />

          <Title level={4} style={{ marginTop: 24 }}>Products</Title>
          <ProductTable products={products} onEdit={(id) => onOpenUpdate(id)} onDelete={(id) => onDelete(id)} />
        </div>
      </Content>

      <Modal
        open={createOpen}
        title="Create Product"
        onCancel={() => setCreateOpen(false)}
        footer={null}
        width={720}
      >
        <ProductForm onSuccess={handleCreateSuccess} />
      </Modal>


      <UpdateModal open={updateOpen} detail={detail} onSuccess={handleUpdateSuccess} onCancel={() => setUpdateOpen(false)} />
    </Layout>
  );
}
