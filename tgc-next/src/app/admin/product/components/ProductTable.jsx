"use client";
import { Button, Space, Table } from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

export default function ProductTable({ products, onEdit, onDelete }) {
  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Price", dataIndex: "price" },
    { title: "Discount (%)", dataIndex: "discountAmount", render: (val) => val ? `${Number(val).toFixed(1)}%` : "0%" },
    { title: "Tax (%)", dataIndex: "taxAmount", render: (val) => val ? `${Number(val).toFixed(1)}%` : "0%" },
    { title: "Active", dataIndex: "active", render: (val) => (val ? "Yes" : "No") },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => {
        const id = record.id || record._id || record.uuid || record.product_id;
        return (
          <Space>
            <Button icon={<EditOutlined />} onClick={() => onEdit(id)}>Edit</Button>
            <Button danger icon={<DeleteOutlined />} onClick={() => onDelete(id)}>Delete</Button>
          </Space>
        );
      },
    },
  ];

  return (
    <Table
      rowKey={(r) => r.id}
      dataSource={products}
      columns={columns}
      pagination={false}
    />
  );
}
