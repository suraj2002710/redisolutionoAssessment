const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validateMiddleware');
const { createInvoiceSchema, getInvoicesQuerySchema } = require('../models/invoiceSchema');
const InvoiceController = require('../controllers/invoiceController');


router.get('/', validate(getInvoicesQuerySchema), InvoiceController.list);


router.get('/:id', InvoiceController.getById);


router.post('/', validate(createInvoiceSchema), InvoiceController.create);

module.exports = router;
