import React, { useState, useEffect } from 'react';
import { useTenant } from '../context/TenantContext';
import { createInvoice } from '../utils/api';
import { Plus, Trash2 } from 'lucide-react';

export default function InvoiceForm({ onInvoiceCreated }) {
    const { tenantId } = useTenant();
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState([
        { description: '', quantity: 1, unit_price: 0, gst_rate: 18 }
    ]);
    const [totals, setTotals] = useState({ subtotal: 0, total_gst: 0, grand_total: 0 });

    const roundToTwo = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

    useEffect(() => {
        let subtotal = 0;
        let gst = 0;
        items.forEach(item => {
            const taxAmount = roundToTwo(item.quantity * item.unit_price);
            const itemGst = roundToTwo(taxAmount * (item.gst_rate / 100));
            subtotal += taxAmount;
            gst += itemGst;
        });
        setTotals({
            subtotal: roundToTwo(subtotal),
            total_gst: roundToTwo(gst),
            grand_total: roundToTwo(subtotal + gst)
        });
    }, [items]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { description: '', quantity: 1, unit_price: 0, gst_rate: 18 }]);
    };

    const removeItem = (index) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!tenantId) return alert('Please set a Tenant ID first');
        
        try {
            await createInvoice(tenantId, {
                invoice_number: invoiceNumber,
                date,
                items
            });
            alert('Invoice created successfully!');
            setInvoiceNumber('');
            setItems([{ description: '', quantity: 1, unit_price: 0, gst_rate: 18 }]);
            if (onInvoiceCreated) onInvoiceCreated();
        } catch (error) {
            alert(error.message);
        }
    };

    if (!tenantId) return null;

    return (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
            <h2>Create Invoice</h2>
            
            <div className="flex gap-4" style={{ marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                    <label>Invoice Number</label>
                    <input required type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="INV-2023-001" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                    <label>Date</label>
                    <input required type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>
            </div>

            <div className="table-container" style={{ marginBottom: '1.5rem' }}>
                <table>
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th style={{ width: '100px' }}>Qty</th>
                            <th style={{ width: '150px' }}>Price</th>
                            <th style={{ width: '120px' }}>GST %</th>
                            <th style={{ width: '60px' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={index}>
                                <td>
                                    <input required type="text" value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} style={{ width: '100%' }} />
                                </td>
                                <td>
                                    <input required type="number" min="1" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)} style={{ width: '100%' }} />
                                </td>
                                <td>
                                    <input required type="number" min="0" step="0.01" value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)} style={{ width: '100%' }} />
                                </td>
                                <td>
                                    <select value={item.gst_rate} onChange={e => handleItemChange(index, 'gst_rate', parseInt(e.target.value))} style={{ width: '100%' }}>
                                        <option value={0}>0%</option>
                                        <option value={5}>5%</option>
                                        <option value={12}>12%</option>
                                        <option value={18}>18%</option>
                                        <option value={28}>28%</option>
                                    </select>
                                </td>
                                <td>
                                    <button type="button" className="btn btn-danger" onClick={() => removeItem(index)} style={{ padding: '0.5rem' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <button type="button" className="btn btn-secondary" onClick={addItem} style={{ marginBottom: '2rem' }}>
                <Plus size={16} /> Add Item
            </button>

            <div className="flex justify-between items-center" style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
                <div style={{ color: 'var(--text-muted)' }}>
                    <div>Subtotal: ₹{totals.subtotal}</div>
                    <div>Total GST: ₹{totals.total_gst}</div>
                    <div style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginTop: '0.5rem' }}>Grand Total: <span className="text-gradient">₹{totals.grand_total}</span></div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
                    Save Invoice
                </button>
            </div>
        </form>
    );
}
