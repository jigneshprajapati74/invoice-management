import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import InvoiceList from './components/InvoiceList';
import InvoiceDetails from './components/InvoiceDetails';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<InvoiceList />} />
          <Route path="/invoices/:id" element={<InvoiceDetails />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
