const Product = require('../models/Product');

// @desc    Obtener alertas de stock
// @route   GET /api/alerts/stock
// @access  Private
const getStockAlerts = async (req, res) => {
    try {
        // Productos con stock bajo o agotado
        const lowStockProducts = await Product.find({
            $expr: { $lte: ['$stock', '$minStock'] },
            isActive: true
        }).sort({ stock: 1 });

        // Productos agotados
        const outOfStockProducts = lowStockProducts.filter(p => p.stock === 0);
        
        // Productos con stock bajo (pero no agotado)
        const lowButInStockProducts = lowStockProducts.filter(p => p.stock > 0);

        res.json({
            success: true,
            data: {
                outOfStock: {
                    products: outOfStockProducts,
                    count: outOfStockProducts.length
                },
                lowStock: {
                    products: lowButInStockProducts,
                    count: lowButInStockProducts.length
                },
                summary: {
                    totalAlerts: lowStockProducts.length,
                    outOfStockCount: outOfStockProducts.length,
                    lowStockCount: lowButInStockProducts.length
                }
            }
        });

    } catch (error) {
        console.error('Error obteniendo alertas:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener alertas'
        });
    }
};

// @desc    Obtener productos próximos a vencer
// @route   GET /api/alerts/expiration
// @access  Private
const getExpirationAlerts = async (req, res) => {
    try {
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

        const expiringProducts = await Product.find({
            expirationDate: { 
                $lte: thirtyDaysFromNow,
                $gte: new Date()
            },
            isActive: true
        }).sort({ expirationDate: 1 });

        // Productos vencidos
        const expiredProducts = await Product.find({
            expirationDate: { $lt: new Date() },
            isActive: true
        });

        res.json({
            success: true,
            data: {
                expiringSoon: {
                    products: expiringProducts,
                    count: expiringProducts.length
                },
                expired: {
                    products: expiredProducts,
                    count: expiredProducts.length
                }
            }
        });

    } catch (error) {
        console.error('Error obteniendo alertas de expiración:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener alertas de expiración'
        });
    }
};

// @desc    Obtener dashboard de alertas
// @route   GET /api/alerts/dashboard
// @access  Private
const getAlertsDashboard = async (req, res) => {
    try {
        // Obtener todas las alertas en paralelo
        const [stockAlerts, expirationAlerts, todaySales] = await Promise.all([
            Product.find({
                $expr: { $lte: ['$stock', '$minStock'] },
                isActive: true
            }),
            Product.find({
                expirationDate: { 
                    $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    $gte: new Date()
                },
                isActive: true
            }),
            require('../models/Sale').countDocuments({
                createdAt: { 
                    $gte: new Date().setHours(0, 0, 0, 0) 
                }
            })
        ]);

        const outOfStockCount = stockAlerts.filter(p => p.stock === 0).length;
        const lowStockCount = stockAlerts.filter(p => p.stock > 0).length;

        res.json({
            success: true,
            data: {
                alerts: {
                    stock: {
                        outOfStock: outOfStockCount,
                        lowStock: lowStockCount,
                        total: stockAlerts.length
                    },
                    expiration: {
                        total: expirationAlerts.length
                    }
                },
                todaySales: todaySales,
                urgentAlerts: outOfStockCount + expirationAlerts.length
            }
        });

    } catch (error) {
        console.error('Error obteniendo dashboard de alertas:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener dashboard'
        });
    }
};

module.exports = {
    getStockAlerts,
    getExpirationAlerts,
    getAlertsDashboard
};