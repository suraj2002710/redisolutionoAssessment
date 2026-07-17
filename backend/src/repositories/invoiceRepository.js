const db = require('../utils/db');

class InvoiceRepository {
    
    static async getInvoices(tenantId, page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        
        const countResult = await db.query(
            'SELECT COUNT(*) FROM invoices WHERE organization_id = $1',
            [tenantId]
        );
        const total = parseInt(countResult.rows[0].count, 10);

        const { rows } = await db.query(
            `SELECT id, invoice_number, date, grand_total, created_at 
             FROM invoices 
             WHERE organization_id = $1 
             ORDER BY date DESC, created_at DESC 
             LIMIT $2 OFFSET $3`,
            [tenantId, limit, offset]
        );

        return {
            data: rows,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    static async getInvoiceById(tenantId, invoiceId) {
        const headerResult = await db.query(
            `SELECT * FROM invoices 
             WHERE id = $1 AND organization_id = $2`,
            [invoiceId, tenantId]
        );

        if (headerResult.rows.length === 0) {
            return null;
        }

        const invoice = headerResult.rows[0];

        const itemsResult = await db.query(
            `SELECT * FROM invoice_items WHERE invoice_id = $1`,
            [invoiceId]
        );

        invoice.items = itemsResult.rows;
        return invoice;
    }

    static async createInvoice(tenantId, invoiceData, itemsData) {
        const client = await db.pool.connect();
        
        try {
            await client.query('BEGIN');

            const headerRes = await client.query(
                `INSERT INTO invoices (
                    organization_id, invoice_number, date, 
                    subtotal, total_cgst, total_sgst, total_gst, grand_total
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
                [
                    tenantId, 
                    invoiceData.invoice_number, 
                    invoiceData.date, 
                    invoiceData.subtotal, 
                    invoiceData.total_cgst, 
                    invoiceData.total_sgst, 
                    invoiceData.total_gst, 
                    invoiceData.grand_total
                ]
            );

            const newInvoice = headerRes.rows[0];

            for (const item of itemsData) {
                await client.query(
                    `INSERT INTO invoice_items (
                        invoice_id, description, quantity, unit_price, gst_rate,
                        taxable_amount, cgst_amount, sgst_amount, gst_amount, line_total
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                    [
                        newInvoice.id,
                        item.description,
                        item.quantity,
                        item.unit_price,
                        item.gst_rate,
                        item.taxable_amount,
                        item.cgst_amount,
                        item.sgst_amount,
                        item.gst_amount,
                        item.line_total
                    ]
                );
            }

            await client.query('COMMIT');
            return newInvoice;
            
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = InvoiceRepository;
