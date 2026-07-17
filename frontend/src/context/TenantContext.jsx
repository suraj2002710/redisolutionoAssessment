import React, { createContext, useState, useContext } from 'react';

const TenantContext = createContext();

export const TenantProvider = ({ children }) => {
  const [tenantId, setTenantId] = useState('');

  const switchTenant = (id) => {
    setTenantId(id);
  };

  return (
    <TenantContext.Provider value={{ tenantId, switchTenant }}>
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => useContext(TenantContext);
