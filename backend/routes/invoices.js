const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get invoice details by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error('Error fetching invoice details:', error);
    res.status(500).json({ error: 'Failed to fetch invoice details' });
  }
});

// Add payment to invoice
router.post('/:id/payments', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, paymentDate } = req.body;

    // Validate input
    if (!amount || !paymentDate) {
      return res.status(400).json({ error: 'Amount and payment date are required' });
    }

    const invoice = await Invoice.findById(id);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Add payment using the model method
    await invoice.addPayment(amount, paymentDate);

    res.json(invoice);
  } catch (error) {
    console.error('Error adding payment:', error);
    res.status(400).json({ error: error.message });
  }
});

// Archive invoice
router.post('/:id/archive', async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    await invoice.archive();
    res.json(invoice);
  } catch (error) {
    console.error('Error archiving invoice:', error);
    res.status(500).json({ error: 'Failed to archive invoice' });
  }
});

// Restore invoice
router.post('/:id/restore', async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    await invoice.restore();
    res.json(invoice);
  } catch (error) {
    console.error('Error restoring invoice:', error);
    res.status(500).json({ error: 'Failed to restore invoice' });
  }
});

module.exports = router;
