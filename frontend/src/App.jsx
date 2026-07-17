import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InvoiceList from './components/InvoiceList';
import InvoiceForm from './components/InvoiceForm';
import { TenantProvider } from './context/TenantContext';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleInvoiceCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <TenantProvider>
      <div className="app-container">
        <Navbar />
        <InvoiceForm onInvoiceCreated={handleInvoiceCreated} />
        <InvoiceList key={refreshKey} />
      </div>
    </TenantProvider>
  );
}

export default App;
