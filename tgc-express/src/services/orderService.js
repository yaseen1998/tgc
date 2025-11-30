const axios = require('axios');

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:8000';

async function createOrderProduct(productData) {
  try {
    const response = await axios.post(`${ORDER_SERVICE_URL}/order/product/`, productData);
    return response.data;
  } catch (error) {
    const err = new Error(error.response?.data?.message || 'Failed to create order product');
    err.status = error.response?.status || 500;
    throw err;
  }
}

async function updateOrderProduct(productId, productData) {
  try {
    const response = await axios.put(`${ORDER_SERVICE_URL}/order/product/${productId}`, productData);
    return response.data;
  } catch (error) {
    const err = new Error(error.response?.data?.message || 'Failed to update order product');
    err.status = error.response?.status || 500;
    throw err;
  }
}

async function deleteOrderProduct(productId) {
  try {
    const response = await axios.delete(`${ORDER_SERVICE_URL}/order/product/${productId}`);
    return response.data;
  } catch (error) {
    const err = new Error(error.response?.data?.message || 'Failed to delete order product');
    err.status = error.response?.status || 500;
    throw err;
  }
}

async function getFirstOrder() {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/order/`);
    return response.data;
  } catch (error) {
    const err = new Error(error.response?.data?.message || 'Failed to get order');
    err.status = error.response?.status || 500;
    throw err;
  }
}

module.exports = { createOrderProduct, updateOrderProduct, deleteOrderProduct, getFirstOrder };
