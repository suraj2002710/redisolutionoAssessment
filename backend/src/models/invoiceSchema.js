const { z } = require('zod');

const invoiceItemSchema = z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().int().positive('Quantity must be positive'),
    unit_price: z.number().nonnegative('Unit price cannot be negative'),
    gst_rate: z.union([
        z.literal(0),
        z.literal(5),
        z.literal(12),
        z.literal(18),
        z.literal(28)
    ], { errorMap: () => ({ message: 'Invalid GST rate. Must be 0, 5, 12, 18, or 28' }) })
});

const createInvoiceSchema = z.object({
    body: z.object({
        invoice_number: z.string().min(1, 'Invoice number is required'),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid date format"
        }),
        items: z.array(invoiceItemSchema).min(1, 'At least one line item is required')
    })
});

const getInvoicesQuerySchema = z.object({
    query: z.object({
        page: z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
        limit: z.string().regex(/^\d+$/).transform(Number).optional().default("10")
    })
});

module.exports = {
    createInvoiceSchema,
    getInvoicesQuerySchema
};
