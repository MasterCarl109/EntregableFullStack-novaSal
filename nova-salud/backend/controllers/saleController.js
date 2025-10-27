const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const Product = require('../models/Product');

// @desc    Crear una nueva venta
// @route   POST /api/sales
// @access  Private
const createSale = async (req, res) => {
    try {
        const { items, paymentMethod, customer, seller, notes } = req.body;

        console.log('📦 Datos recibidos para venta:', { items, paymentMethod, seller });

        // Validaciones básicas
        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'La venta debe contener al menos un producto'
            });
        }

        if (!paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'El método de pago es requerido'
            });
        }

        if (!seller) {
            return res.status(400).json({
                success: false,
                message: 'El vendedor es requerido'
            });
        }

        // Verificar método de pago válido
        const validPaymentMethods = ['efectivo', 'tarjeta_debito', 'tarjeta_credito', 'transferencia'];
        if (!validPaymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: `Método de pago no válido. Usa: ${validPaymentMethods.join(', ')}`
            });
        }

        // Procesar items de la venta
        const saleItems = [];
        let total = 0;
        const productsToUpdate = [];

        for (const item of items) {
            console.log(`🔍 Buscando producto: ${item.productId}`);

            // Validar item
            if (!item.productId) {
                return res.status(400).json({
                    success: false,
                    message: 'Cada item debe tener un productId'
                });
            }

            if (!item.quantity || item.quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: `Cantidad inválida para producto: ${item.productId}`
                });
            }

            // Buscar producto por diferentes métodos
            let product = await findProduct(item.productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Producto no encontrado: ${item.productId}. Usa el código (ej: "PARA500") o ID válido`
                });
            }

            console.log(`✅ Producto encontrado: ${product.name} - Stock: ${product.stock}`);

            // Verificar stock
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Stock insuficiente para: ${product.name}. Stock actual: ${product.stock}, solicitado: ${item.quantity}`
                });
            }

            // Calcular subtotal
            const subtotal = item.quantity * product.price;

            // Preparar item de venta
            const saleItem = {
                product: product._id,
                productName: product.name,
                productCode: product.code,
                quantity: item.quantity,
                unitPrice: product.price,
                subtotal: subtotal
            };

            saleItems.push(saleItem);
            total += subtotal;
            
            // Guardar referencia para actualizar stock después
            productsToUpdate.push({
                product: product,
                quantity: item.quantity
            });
            
            console.log(`📊 Item agregado: ${product.name} x ${item.quantity} = $${subtotal}`);
        }

        // Generar número de venta
        const saleNumber = await Sale.generateSaleNumber();
        console.log(`🎫 Número de venta generado: ${saleNumber}`);

        // Crear la venta
        const sale = new Sale({
            saleNumber,
            items: saleItems,
            total,
            paymentMethod,
            customer: customer || {},
            seller: seller,
            notes: notes || ''
        });

        // Guardar la venta en la base de datos
        await sale.save();

        // Actualizar stocks de productos
        for (const { product, quantity } of productsToUpdate) {
            product.stock -= quantity;
            await product.save();
            console.log(`📉 Stock actualizado: ${product.name} - Nuevo stock: ${product.stock}`);
        }

        console.log(`✅ Venta ${saleNumber} registrada exitosamente - Total: $${total}`);

        // Obtener venta con datos poblados
        const completeSale = await Sale.findById(sale._id)
            .populate('items.product', 'name code price category');

        res.status(201).json({
            success: true,
            message: 'Venta registrada exitosamente',
            data: completeSale
        });

    } catch (error) {
        console.error('❌ Error creando venta:', error);
        
        // Manejar errores de validación de Mongoose
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: errors
            });
        }

        // Manejar errores de duplicados
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Error: número de venta duplicado'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error del servidor al crear venta',
            error: error.message
        });
    }
};

// @desc    Obtener todas las ventas
// @route   GET /api/sales
// @access  Private
const getSales = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            startDate, 
            endDate,
            seller 
        } = req.query;

        // Construir query de filtro
        let query = {};

        // Filtros de fecha
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                query.createdAt.$lte = end;
            }
        }

        // Filtro por vendedor
        if (seller) {
            query.seller = new RegExp(seller, 'i');
        }

        // Opciones de paginación
        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: { createdAt: -1 } // Más recientes primero
        };

        // Obtener ventas con paginación
        const sales = await Sale.find(query)
            .populate('items.product', 'name code category')
            .limit(options.limit * 1)
            .skip((options.page - 1) * options.limit)
            .sort(options.sort);

        // Contar total de ventas
        const total = await Sale.countDocuments(query);

        // Calcular estadísticas básicas
        const totalSales = await Sale.countDocuments();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const salesToday = await Sale.countDocuments({ 
            createdAt: { $gte: today } 
        });

        res.json({
            success: true,
            data: sales,
            pagination: {
                currentPage: options.page,
                totalPages: Math.ceil(total / options.limit),
                totalSales: total,
                hasNext: options.page < Math.ceil(total / options.limit),
                hasPrev: options.page > 1
            },
            stats: {
                totalSales,
                salesToday
            }
        });

    } catch (error) {
        console.error('Error obteniendo ventas:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener ventas',
            error: error.message
        });
    }
};

// @desc    Obtener una venta por ID
// @route   GET /api/sales/:id
// @access  Private
const getSaleById = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id)
            .populate('items.product', 'name code price category description');

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Venta no encontrada'
            });
        }

        res.json({
            success: true,
            data: sale
        });

    } catch (error) {
        console.error('Error obteniendo venta:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener venta',
            error: error.message
        });
    }
};

// @desc    Cancelar una venta
// @route   PUT /api/sales/:id/cancel
// @access  Private
const cancelSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Venta no encontrada'
            });
        }

        if (sale.status === 'cancelada') {
            return res.status(400).json({
                success: false,
                message: 'La venta ya está cancelada'
            });
        }

        // Devolver productos al stock
        for (const item of sale.items) {
            const product = await Product.findById(item.product);
            if (product) {
                product.stock += item.quantity;
                await product.save();
                console.log(`🔄 Stock restaurado: ${product.name} +${item.quantity}`);
            }
        }

        // Marcar venta como cancelada
        sale.status = 'cancelada';
        await sale.save();

        console.log(`❌ Venta ${sale.saleNumber} cancelada`);

        res.json({
            success: true,
            message: 'Venta cancelada exitosamente',
            data: sale
        });

    } catch (error) {
        console.error('Error cancelando venta:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al cancelar venta',
            error: error.message
        });
    }
};

// @desc    Obtener estadísticas de ventas
// @route   GET /api/sales/stats/dashboard
// @access  Private
const getSalesStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Ventas de hoy
        const todaySales = await Sale.countDocuments({ 
            createdAt: { $gte: today, $lt: tomorrow },
            status: 'completada'
        });

        // Ingresos de hoy
        const todayRevenue = await Sale.aggregate([
            { 
                $match: { 
                    createdAt: { $gte: today, $lt: tomorrow },
                    status: 'completada'
                } 
            },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);

        // Productos más vendidos (últimos 30 días)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const topProducts = await Sale.aggregate([
            { 
                $match: { 
                    status: 'completada',
                    createdAt: { $gte: thirtyDaysAgo }
                } 
            },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.product',
                    productName: { $first: '$items.productName' },
                    productCode: { $first: '$items.productCode' },
                    totalSold: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: '$items.subtotal' }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 }
        ]);

        // Ventas por método de pago
        const salesByPayment = await Sale.aggregate([
            { $match: { status: 'completada' } },
            {
                $group: {
                    _id: '$paymentMethod',
                    count: { $sum: 1 },
                    total: { $sum: '$total' }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                todaySales,
                todayRevenue: todayRevenue[0]?.total || 0,
                topProducts,
                salesByPayment
            }
        });

    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener estadísticas',
            error: error.message
        });
    }
};

// Función auxiliar para buscar productos
const findProduct = async (productIdentifier) => {
    // Buscar por ObjectId si es válido
    if (mongoose.Types.ObjectId.isValid(productIdentifier)) {
        const product = await Product.findOne({ 
            _id: productIdentifier,
            isActive: true 
        });
        if (product) return product;
    }
    
    // Buscar por código
    const productByCode = await Product.findOne({ 
        code: productIdentifier.toUpperCase(),
        isActive: true 
    });
    if (productByCode) return productByCode;

    // Buscar por nombre (búsqueda parcial)
    const productByName = await Product.findOne({ 
        name: { $regex: new RegExp(productIdentifier, 'i') },
        isActive: true 
    });
    
    return productByName;
};

module.exports = {
    createSale,
    getSales,
    getSaleById,
    cancelSale,
    getSalesStats
};