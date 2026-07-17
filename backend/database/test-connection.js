// Quick connection diagnostic script
const { Client } = require('pg');
require('dotenv').config();

console.log('DATABASE_URL:', process.env.DATABASE_URL ? process.env.DATABASE_URL.replace(/:([^:@]+)@/, ':****@') : 'NOT SET');

const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 10000,
});

async function testConnection() {
    try {
        console.log('Attempting connection...');
        await client.connect();
        const res = await client.query('SELECT NOW()');
        console.log('✅ Connected successfully! Server time:', res.rows[0].now);
        await client.end();
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        console.error('Error code:', err.code);
    }
}

testConnection();
