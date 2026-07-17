class GstService {
    static roundToTwo(value) {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }

    static calculateInvoiceTotals(items) {
        let subtotal = 0;
        let total_cgst = 0;
        let total_sgst = 0;
        let total_gst = 0;
        let grand_total = 0;

        const calculatedItems = items.map(item => {
            const rawTaxable = item.quantity * item.unit_price;
            const taxable_amount = this.roundToTwo(rawTaxable);

            const rawGst = taxable_amount * (item.gst_rate / 100);
            const gst_amount = this.roundToTwo(rawGst);

            const cgst_amount = this.roundToTwo(gst_amount / 2);
            const sgst_amount = this.roundToTwo(gst_amount - cgst_amount);

            const line_total = this.roundToTwo(taxable_amount + gst_amount);

            subtotal += taxable_amount;
            total_cgst += cgst_amount;
            total_sgst += sgst_amount;
            total_gst += gst_amount;
            grand_total += line_total;

            return {
                ...item,
                taxable_amount,
                cgst_amount,
                sgst_amount,
                gst_amount,
                line_total
            };
        });

        return {
            header: {
                subtotal: this.roundToTwo(subtotal),
                total_cgst: this.roundToTwo(total_cgst),
                total_sgst: this.roundToTwo(total_sgst),
                total_gst: this.roundToTwo(total_gst),
                grand_total: this.roundToTwo(grand_total)
            },
            items: calculatedItems
        };
    }
}

module.exports = GstService;
