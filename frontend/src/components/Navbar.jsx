import React, { useState } from 'react';
import { useTenant } from '../context/TenantContext';

export default function Navbar() {
  const { tenantId, switchTenant } = useTenant();
  const [customId, setCustomId] = useState('');

  const handleSwitch = (e) => {
    switchTenant(e.target.value);
  };

  const applyCustom = () => {
    if (customId) switchTenant(customId);
  };

  return (
    <nav className="navbar glass-panel">
      <div className="nav-brand text-gradient">InvoiceSystem</div>
      
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <label>Active Tenant UUID</label>
          <input 
             type="text" 
             value={tenantId} 
             readOnly 
             placeholder="No tenant selected"
             style={{ width: '300px', fontSize: '0.8rem', color: 'var(--accent-blue)' }}
          />
        </div>
        
        <div className="flex items-center gap-2 mt-4">
            <input 
                type="text" 
                placeholder="Enter custom UUID..." 
                value={customId}
                onChange={(e) => setCustomId(e.target.value)}
            />
            <button className="btn btn-secondary" onClick={applyCustom}>Set</button>
        </div>
      </div>
    </nav>
  );
}
