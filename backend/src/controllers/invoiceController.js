const InvoiceRepository = require('../repositories/invoiceRepository');
const GstService = require('../services/gstService');

class InvoiceController {
    
    static async list(req, res, next) {
        try {
            const { page, limit } = req.query;
            const result = await InvoiceRepository.getInvoices(req.tenantId, page, limit);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req, res, next) {
        try {
            const { id } = req.params;
            const invoice = await InvoiceRepository.getInvoiceById(req.tenantId, id);
            
            if (!invoice) {
                return res.status(404).json({ error: 'Not Found', message: 'Invoice not found or does not belong to your organization' });
            }

            res.status(200).json(invoice);
        } catch (error) {
            next(error);
        }
    }

    static async create(req, res, next) {
        try {
            const { invoice_number, date, items } = req.body;

            const { header, items: calculatedItems } = GstService.calculateInvoiceTotals(items);

            const invoiceData = {
                invoice_number,
                date,
                ...header
            };

            const newInvoice = await InvoiceRepository.createInvoice(req.tenantId, invoiceData, calculatedItems);

            res.status(201).json({
                message: 'Invoice created successfully',
                invoice: newInvoice
            });

        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: 'Bad Request', message: 'Invoice number already exists for this organization' });
            }
            next(error);
        }
    }
}

module.exports = InvoiceController;
