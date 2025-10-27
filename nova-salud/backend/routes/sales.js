const express = require('express');
const router = express.Router();
const {
    createSale,
    getSales,
    getSaleById,
    cancelSale,
    getSalesStats
} = require('../controllers/saleController');

const { authMiddleware, validateSaleData } = require('../middleware/auth');

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// Rutas de ventas
router.post('/', validateSaleData, createSale);
router.get('/', getSales);
router.get('/stats/dashboard', getSalesStats);
router.get('/:id', getSaleById);
router.put('/:id/cancel', cancelSale);

module.exports = router;