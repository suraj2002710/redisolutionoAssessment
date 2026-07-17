const BASE_URL = 'http://localhost:5000/api';

export const fetchInvoices = async (tenantId, page = 1) => {
    const res = await fetch(`${BASE_URL}/invoices?page=${page}&limit=10`, {
        headers: {
            'x-tenant-id': tenantId
        }
    });
    if (!res.ok) throw new Error('Failed to fetch invoices');
    return res.json();
};

export const createInvoice = async (tenantId, payload) => {
    const res = await fetch(`${BASE_URL}/invoices`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-tenant-id': tenantId
        },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to create invoice');
    }
    return res.json();
};
