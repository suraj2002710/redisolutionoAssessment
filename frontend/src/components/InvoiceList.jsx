import React, { useEffect, useState } from 'react';
import { useTenant } from '../context/TenantContext';
import { fetchInvoices } from '../utils/api';

export default function InvoiceList() {
    const { tenantId } = useTenant();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    useEffect(() => {
        if (!tenantId) return;
        loadInvoices();
    }, [tenantId, page]);

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const res = await fetchInvoices(tenantId, page);
            setInvoices(res.data);
            setPagination(res.pagination);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (!tenantId) return <div className="glass-panel" style={{padding: '2rem'}}>Please set a Tenant UUID to view invoices.</div>;

    return (
        <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
                <h2>Invoices</h2>
                <button className="btn btn-secondary" onClick={loadInvoices}>Refresh</button>
            </div>
            
            {loading ? (
                <p>Loading isolated tenant data...</p>
            ) : (
                <>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Date</th>
                                    <th>Grand Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.length === 0 ? (
                                    <tr><td colSpan="3">No invoices found for this tenant.</td></tr>
                                ) : (
                                    invoices.map(inv => (
                                        <tr key={inv.id}>
                                            <td>{inv.invoice_number}</td>
                                            <td>{new Date(inv.date).toLocaleDateString()}</td>
                                            <td style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>₹{inv.grand_total}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {pagination && (
                        <div className="flex justify-between items-center mt-4">
                            <span>Page {pagination.page} of {pagination.totalPages || 1}</span>
                            <div className="flex gap-2">
                                <button 
                                    className="btn btn-secondary" 
                                    disabled={page === 1}
                                    onClick={() => setPage(p => p - 1)}
                                >
                                    Prev
                                </button>
                                <button 
                                    className="btn btn-secondary"
                                    disabled={page >= pagination.totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
