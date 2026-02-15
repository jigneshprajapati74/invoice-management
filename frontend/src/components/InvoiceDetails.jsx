import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { invoiceService } from '../services/api';

const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const fetchInvoiceDetails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await invoiceService.getInvoiceDetails(id);
      setInvoice(data);
      setError(null);
    } catch (err) {
      setError('Failed to load invoice details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchInvoiceDetails();
  }, [fetchInvoiceDetails]);

  const handleAddPayment = async (e) => {
    e.preventDefault();
    setPaymentError('');

    try {
      await invoiceService.addPayment(id, {
        amount: parseFloat(paymentAmount),
        paymentDate: paymentDate,
      });

      setShowPaymentModal(false);
      setPaymentAmount('');
      setPaymentDate('');
      fetchInvoiceDetails();
    } catch (err) {
      setPaymentError(err.response?.data?.error || 'Failed to add payment');
    }
  };

  const handleArchive = async () => {
    if (window.confirm('Are you sure you want to archive this invoice?')) {
      try {
        await invoiceService.archiveInvoice(id);
        fetchInvoiceDetails();
      } catch (err) {
        alert('Failed to archive invoice');
      }
    }
  };

  const handleRestore = async () => {
    try {
      await invoiceService.restoreInvoice(id);
      fetchInvoiceDetails();
    } catch (err) {
      alert('Failed to restore invoice');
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
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading invoice details...</p>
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

  if (!invoice) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-600 text-lg">Invoice not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Invoices
      </button>

      {/* Invoice Card */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-500 to-purple-600 text-white p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">{invoice.customerName}</h1>
              <p className="text-primary-100 text-lg">{invoice.invoiceNumber}</p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold uppercase tracking-wide ${
              invoice.isArchived
                ? 'bg-white/20 text-white'
                : invoice.status === 'PAID'
                ? 'bg-green-500 text-white'
                : 'bg-white/20 text-white'
            }`}>
              {invoice.isArchived ? 'Archived' : invoice.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-primary-100 text-sm uppercase tracking-wider mb-2">Issue Date</h3>
              <p className="text-lg font-semibold">{formatDate(invoice.issueDate)}</p>
            </div>
            <div>
              <h3 className="text-primary-100 text-sm uppercase tracking-wider mb-2">Due Date</h3>
              <p className="text-lg font-semibold">{formatDate(invoice.dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-8">
          {/* Line Items */}
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">
              Line Items
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Unit Price
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Line Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {invoice.lineItems?.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Summary */}
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200">
                <div className="text-sm font-medium text-gray-600 mb-2">Total Amount</div>
                <div className="text-3xl font-bold text-gray-900">{formatCurrency(invoice.total)}</div>
              </div>
              <div className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200">
                <div className="text-sm font-medium text-gray-600 mb-2">Amount Paid</div>
                <div className="text-3xl font-bold text-gray-900">{formatCurrency(invoice.amountPaid)}</div>
              </div>
              <div className="bg-gradient-to-r from-primary-500 to-purple-600 p-6 rounded-xl text-white">
                <div className="text-sm font-medium mb-2">Balance Due</div>
                <div className="text-3xl font-bold">{formatCurrency(invoice.balanceDue)}</div>
              </div>
            </div>
          </section>

          {/* Payment History */}
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">
              Payment History
            </h2>
            {invoice.payments && invoice.payments.length > 0 ? (
              <div className="space-y-3">
                {invoice.payments.map((payment) => (
                  <div
                    key={payment._id}
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <span className="text-gray-700">{formatDate(payment.paymentDate)}</span>
                    <span className="text-lg font-semibold text-green-600">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p className="text-gray-500">No payments recorded yet</p>
              </div>
            )}

            {parseFloat(invoice.balanceDue) > 0 && !invoice.isArchived && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="btn-primary w-full mt-6"
              >
                Add Payment
              </button>
            )}
          </section>

          {/* Actions */}
          <div className="flex gap-4 pt-8 border-t-2 border-gray-200">
            {invoice.isArchived ? (
              <button
                onClick={handleRestore}
                className="flex-1 bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors"
              >
                Restore Invoice
              </button>
            ) : (
              <button
                onClick={handleArchive}
                className="flex-1 bg-red-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-red-700 transition-colors"
              >
                Archive Invoice
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Payment</h2>
            
            {paymentError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                {paymentError}
              </div>
            )}

            <form onSubmit={handleAddPayment}>
              <div className="mb-6">
                <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2">
                  Payment Amount
                </label>
                <input
                  type="number"
                  id="amount"
                  step="0.01"
                  min="0.01"
                  max={invoice.balanceDue}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder={`Max: ${formatCurrency(invoice.balanceDue)}`}
                  className="input-field"
                  required
                />
              </div>

              <div className="mb-6">
                <label htmlFor="date" className="block text-sm font-semibold text-gray-700 mb-2">
                  Payment Date
                </label>
                <input
                  type="date"
                  id="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="input-field"
                  required
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Add Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceDetails;
