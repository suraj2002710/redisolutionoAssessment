const db = require('../utils/db');
const { z } = require('zod');

const uuidSchema = z.string().uuid();

const tenantMiddleware = async (req, res, next) => {
    try {
        const tenantId = req.headers['x-tenant-id'];

        if (!tenantId) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Missing x-tenant-id header'
            });
        }

        const uuidValidation = uuidSchema.safeParse(tenantId);
        if (!uuidValidation.success) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid x-tenant-id format'
            });
        }

        const { rows } = await db.query('SELECT id FROM organizations WHERE id = $1', [tenantId]);

        if (rows.length === 0) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Tenant not found'
            });
        }

        req.tenantId = rows[0].id;

        next();
    } catch (error) {
        console.error('Tenant Middleware Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = tenantMiddleware;
