"use client";
import { useState } from "react";
import { Form, Input, InputNumber, Switch, Button, Space, Divider, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const API_BASE = "http://localhost:3001/admin/products";

export default function ProductForm({ onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onCreate = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        price: Number(values.price ?? 0),
        active: !!values.active,
        discountAmount: Number(values.discountAmount ?? 0),
        taxAmount: Number(values.taxAmount ?? 0),
        variants: (values.variants || []).map((v) => ({
          name: v.name,
          active: !!v.active,
          options: (v.options || []).map((o) => ({
            name: o.name,
            extra_price: Number(o.extra_price ?? 0),
            active: !!o.active,
          })),
        })),
      };
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Create failed");
      message.success("Product created");
      form.resetFields();
      onSuccess?.();
    } catch (err) {
      message.error(err.message || "Error creating product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={onCreate} disabled={loading}>
      <Form.Item name="name" label="Name" rules={[{ required: true }]}> 
        <Input placeholder="Burger" />
      </Form.Item>
      <Form.Item name="price" label="Price" rules={[{ required: true }]}> 
        <InputNumber style={{ width: "100%" }} min={0} step={0.01} placeholder={9.99} />
      </Form.Item>
      <Form.Item name="active" label="Active" valuePropName="checked" initialValue={true}> 
        <Switch />
      </Form.Item>
      <Form.Item name="discountAmount" label="Discount (%)" rules={[{ type: 'number', min: 0, max: 100, message: 'Must be between 0-100' }]}> 
        <InputNumber style={{ width: "100%" }} min={0} max={100} step={0.1} placeholder={0} />
      </Form.Item>
      <Form.Item name="taxAmount" label="Tax (%)" rules={[{ type: 'number', min: 0, max: 100, message: 'Must be between 0-100' }]}> 
        <InputNumber style={{ width: "100%" }} min={0} max={100} step={0.1} placeholder={0} />
      </Form.Item>

      <Divider titlePlacement="left">Variants</Divider>
      <Form.List name="variants">
        {(fields, { add, remove }) => (
          <div>
            {fields.map(({ key, name }) => (
              <div key={key} style={{ border: "1px solid #eee", padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <Space style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 500 }}>Variant</span>
                  <Button danger onClick={() => remove(name)}>Remove</Button>
                </Space>
                <Form.Item name={[name, "name"]} label="Name" rules={[{ required: true }]}> 
                  <Input placeholder="Size" />
                </Form.Item>
                <Form.Item name={[name, "active"]} label="Active" valuePropName="checked" initialValue={true}> 
                  <Switch />
                </Form.Item>

                <Divider titlePlacement="left">Options</Divider>
                <Form.List name={[name, "options"]}>
                  {(optFields, { add: addOpt, remove: remOpt }) => (
                    <div>
                      {optFields.map(({ key: oKey, name: oName }) => (
                        <div key={oKey} style={{ background: "#fafafa", padding: 8, borderRadius: 8, marginBottom: 8 }}>
                          <Space style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Option</span>
                            <Button danger size="small" onClick={() => remOpt(oName)}>Remove</Button>
                          </Space>
                          <Form.Item name={[oName, "name"]} label="Name" rules={[{ required: true }]}> 
                            <Input placeholder="Large" />
                          </Form.Item>
                          <Form.Item name={[oName, "extra_price"]} label="Extra Price" rules={[{ required: true }]}> 
                            <InputNumber style={{ width: "100%" }} min={0} step={0.01} placeholder={1.5} />
                          </Form.Item>
                          <Form.Item name={[oName, "active"]} label="Active" valuePropName="checked" initialValue={true}> 
                            <Switch />
                          </Form.Item>
                        </div>
                      ))}
                      <Button type="dashed" icon={<PlusOutlined />} onClick={() => addOpt()}>Add Option</Button>
                    </div>
                  )}
                </Form.List>
              </div>
            ))}
            <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()}>Add Variant</Button>
          </div>
        )}
      </Form.List>

      <Space>
        <Button type="primary" htmlType="submit">Create</Button>
        <Button htmlType="button" onClick={() => form.resetFields()}>Reset</Button>
      </Space>
    </Form>
  );
}
