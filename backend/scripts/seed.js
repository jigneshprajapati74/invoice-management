const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/invoice_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await Invoice.deleteMany({});
    console.log('Cleared existing invoices');

    // Sample Invoice 1
    const invoice1 = new Invoice({
      invoiceNumber: 'INV-001',
      customerName: 'Acme Corporation',
      issueDate: new Date('2025-12-15'),
      dueDate: new Date('2026-01-15'),
      status: 'DRAFT',
      lineItems: [
        {
          description: 'Web Development Services',
          quantity: 40,
          unitPrice: 75.00
        },
        {
          description: 'UI/UX Design',
          quantity: 20,
          unitPrice: 60.00
        },
        {
          description: 'Hosting Services (Monthly)',
          quantity: 1,
          unitPrice: 50.00
        }
      ],
      payments: [
        {
          amount: 1500.00,
          paymentDate: new Date('2025-12-25')
        }
      ]
    });

    await invoice1.save();
    console.log('Created Invoice 1: INV-001');

    // Sample Invoice 2
    const invoice2 = new Invoice({
      invoiceNumber: 'INV-002',
      customerName: 'Tech Solutions Ltd',
      issueDate: new Date('2025-12-20'),
      dueDate: new Date('2026-01-20'),
      status: 'DRAFT',
      lineItems: [
        {
          description: 'Software Development',
          quantity: 60,
          unitPrice: 85.00
        },
        {
          description: 'Project Management',
          quantity: 30,
          unitPrice: 70.00
        }
      ],
      payments: []
    });

    await invoice2.save();
    console.log('Created Invoice 2: INV-002');

    // Sample Invoice 3 (Fully Paid)
    const invoice3 = new Invoice({
      invoiceNumber: 'INV-003',
      customerName: 'Global Innovations Inc',
      issueDate: new Date('2026-01-10'),
      dueDate: new Date('2026-02-10'),
      status: 'DRAFT',
      lineItems: [
        {
          description: 'Consulting Services',
          quantity: 20,
          unitPrice: 150.00
        }
      ],
      payments: [
        {
          amount: 3000.00,
          paymentDate: new Date('2026-01-15')
        }
      ]
    });

    await invoice3.save();
    console.log('Created Invoice 3: INV-003');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nSample invoices created:');
    console.log('- INV-001: Acme Corporation ($4,250.00 total, $1,500.00 paid)');
    console.log('- INV-002: Tech Solutions Ltd ($7,200.00 total, $0.00 paid)');
    console.log('- INV-003: Global Innovations Inc ($3,000.00 total, $3,000.00 paid - PAID status)');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
