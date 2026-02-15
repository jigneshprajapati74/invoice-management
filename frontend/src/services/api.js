import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const invoiceService = {
  // Get all invoices
  getAllInvoices: async () => {
    const response = await api.get('/invoices');
    return response.data;
  },

  // Get invoice details
  getInvoiceDetails: async (id) => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  // Add payment
  addPayment: async (id, paymentData) => {
    const response = await api.post(`/invoices/${id}/payments`, paymentData);
    return response.data;
  },

  // Archive invoice
  archiveInvoice: async (id) => {
    const response = await api.post(`/invoices/${id}/archive`);
    return response.data;
  },

  // Restore invoice
  restoreInvoice: async (id) => {
    const response = await api.post(`/invoices/${id}/restore`);
    return response.data;
  },
};

export default api;
