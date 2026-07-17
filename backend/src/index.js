require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const tenantMiddleware = require('./middlewares/tenantMiddleware');
const invoiceRoutes = require('./routes/invoiceRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Service is running' });
});

app.use('/api/invoices', tenantMiddleware, invoiceRoutes);

app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
