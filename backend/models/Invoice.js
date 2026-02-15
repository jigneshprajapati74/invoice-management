const mongoose = require('mongoose');

// InvoiceLine Schema (subdocument)
const invoiceLineSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  lineTotal: {
    type: Number,
    default: 0
  }
});

// Calculate line total before saving
invoiceLineSchema.pre('save', function(next) {
  this.lineTotal = this.quantity * this.unitPrice;
  next();
});

// Payment Schema (subdocument)
const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  paymentDate: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// Invoice Schema
const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true
  },
  customerName: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['DRAFT', 'PAID'],
    default: 'DRAFT'
  },
  lineItems: [invoiceLineSchema],
  payments: [paymentSchema],
  total: {
    type: Number,
    default: 0
  },
  amountPaid: {
    type: Number,
    default: 0
  },
  balanceDue: {
    type: Number,
    default: 0
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Calculate totals before saving
invoiceSchema.pre('save', function(next) {
  // Calculate line totals
  this.lineItems.forEach(item => {
    item.lineTotal = item.quantity * item.unitPrice;
  });

  // Calculate invoice total
  this.total = this.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

  // Calculate amount paid
  this.amountPaid = this.payments.reduce((sum, payment) => sum + payment.amount, 0);

  // Calculate balance due
  this.balanceDue = this.total - this.amountPaid;

  // Update status if fully paid
  if (this.balanceDue === 0 && this.total > 0) {
    this.status = 'PAID';
  }

  next();
});

// Method to add payment
invoiceSchema.methods.addPayment = function(amount, paymentDate) {
  // Validate payment amount
  if (amount <= 0) {
    throw new Error('Payment amount must be greater than 0');
  }

  if (amount > this.balanceDue) {
    throw new Error('Payment amount exceeds balance due');
  }

  // Add payment
  this.payments.push({
    amount: parseFloat(amount),
    paymentDate: new Date(paymentDate)
  });

  return this.save();
};

// Method to archive
invoiceSchema.methods.archive = function() {
  this.isArchived = true;
  return this.save();
};

// Method to restore
invoiceSchema.methods.restore = function() {
  this.isArchived = false;
  return this.save();
};

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;
