import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoiceService } from '../services/api';

const InvoiceList = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const data = await invoiceService.getAllInvoices();
      setInvoices(data);
      setError(null);
    } catch (err) {
      setError('Failed to load invoices');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading invoices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Invoices</h1>
        <p className="text-gray-600 text-lg">Manage and track all your invoices</p>
      </div>

      {/* Invoice Grid */}
      {invoices.length === 0 ? (
        <div className="text-center py-20">
          <svg className="mx-auto h-24 w-24 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 text-xl">No invoices found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invoices.map((invoice) => (
            <div
              key={invoice._id}
              onClick={() => navigate(`/invoices/${invoice._id}`)}
              className="card p-6 cursor-pointer hover:-translate-y-1"
            >
              {/* Card Header */}
              <div className="flex justify-between items-start mb-4">
                <span className="text-lg font-semibold text-gray-900">
                  {invoice.invoiceNumber}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                  invoice.isArchived
                    ? 'bg-gray-100 text-gray-600'
                    : invoice.status === 'PAID'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {invoice.isArchived ? 'Archived' : invoice.status}
                </span>
              </div>

              {/* Customer Name */}
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {invoice.customerName}
              </h3>

              {/* Dates */}
              <div className="flex gap-6 mb-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Issued:</span> {formatDate(invoice.issueDate)}
                </div>
                <div>
                  <span className="font-medium">Due:</span> {formatDate(invoice.dueDate)}
                </div>
              </div>

              {/* Amount */}
              <div className="pt-4 border-t border-gray-100">
                <div className="text-3xl font-bold text-gray-900">
                  {formatCurrency(invoice.total)}
                </div>
                {invoice.balanceDue > 0 && (
                  <div className="text-sm text-gray-600 mt-1">
                    Balance: {formatCurrency(invoice.balanceDue)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InvoiceList;
