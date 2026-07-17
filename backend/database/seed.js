const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function runSeed() {
    const client = await pool.connect();
    try {
        console.log('Starting seed...');
        await client.query('BEGIN');

        console.log('Seeding organizations...');
        const orgsResult = await client.query(`
            INSERT INTO organizations (name) VALUES 
            ('Org A'), 
            ('Org B')
            RETURNING id, name;
        `);
        const orgA_id = orgsResult.rows.find(o => o.name === 'Org A').id;
        const orgB_id = orgsResult.rows.find(o => o.name === 'Org B').id;

        console.log('Seeding invoices for Org A...');
        const invoiceAResult = await client.query(`
            INSERT INTO invoices (organization_id, invoice_number, date, subtotal, total_cgst, total_sgst, total_gst, grand_total) 
            VALUES ($1, 'INV-A-001', '2023-10-01', 1000.00, 90.00, 90.00, 180.00, 1180.00)
            RETURNING id;
        `, [orgA_id]);
        
        await client.query(`
            INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, gst_rate, taxable_amount, cgst_amount, sgst_amount, gst_amount, line_total)
            VALUES ($1, 'Web Development Services', 1, 1000.00, 18, 1000.00, 90.00, 90.00, 180.00, 1180.00)
        `, [invoiceAResult.rows[0].id]);

        console.log('Seeding invoices for Org B...');
        const invoiceBResult = await client.query(`
            INSERT INTO invoices (organization_id, invoice_number, date, subtotal, total_cgst, total_sgst, total_gst, grand_total) 
            VALUES ($1, 'INV-B-001', '2023-10-02', 2000.00, 180.00, 180.00, 360.00, 2360.00)
            RETURNING id;
        `, [orgB_id]);

        await client.query(`
            INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, gst_rate, taxable_amount, cgst_amount, sgst_amount, gst_amount, line_total)
            VALUES ($1, 'SEO Services', 2, 1000.00, 18, 2000.00, 180.00, 180.00, 360.00, 2360.00)
        `, [invoiceBResult.rows[0].id]);

        await client.query('COMMIT');
        console.log('Seeding completed successfully.');
        console.log(`Org A ID: ${orgA_id}`);
        console.log(`Org B ID: ${orgB_id}`);

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Seeding failed:', error);
    } finally {
        client.release();
        await pool.end();
    }
}

runSeed();
