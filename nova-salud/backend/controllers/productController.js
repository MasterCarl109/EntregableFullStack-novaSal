const Product = require('../models/Product');

// @desc    Obtener todos los productos
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const { category, lowStock, search, page = 1, limit = 10 } = req.query;
        
        let query = { isActive: true };
        
        // Filtros
        if (category) query.category = category;
        if (lowStock === 'true') {
            query.$expr = { $lte: ['$stock', '$minStock'] };
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { code: { $regex: search, $options: 'i' } },
                { barcode: { $regex: search, $options: 'i' } }
            ];
        }

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: { name: 1 }
        };

        const products = await Product.find(query)
            .limit(options.limit * 1)
            .skip((options.page - 1) * options.limit)
            .sort(options.sort);

        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            data: products,
            pagination: {
                currentPage: options.page,
                totalPages: Math.ceil(total / options.limit),
                totalProducts: total,
                hasNext: options.page < Math.ceil(total / options.limit),
                hasPrev: options.page > 1
            }
        });
    } catch (error) {
        console.error('Error obteniendo productos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener productos',
            error: error.message
        });
    }
};

// @desc    Obtener un producto por ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const product = await Product.findOne({ 
            _id: req.params.id, 
            isActive: true 
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Error obteniendo producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener producto',
            error: error.message
        });
    }
};

// @desc    Crear un nuevo producto
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res) => {
    try {
        const productData = req.body;

        // Verificar si el código ya existe
        const existingProduct = await Product.findOne({ 
            code: productData.code.toUpperCase() 
        });
        
        if (existingProduct) {
            return res.status(400).json({
                success: false,
                message: 'Ya existe un producto con este código'
            });
        }

        const product = new Product(productData);
        await product.save();

        res.status(201).json({
            success: true,
            message: 'Producto creado exitosamente',
            data: product
        });
    } catch (error) {
        console.error('Error creando producto:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error del servidor al crear producto',
            error: error.message
        });
    }
};

// @desc    Actualizar un producto
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { 
                new: true, // Devuelve el documento actualizado
                runValidators: true 
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Producto actualizado exitosamente',
            data: product
        });
    } catch (error) {
        console.error('Error actualizando producto:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error del servidor al actualizar producto',
            error: error.message
        });
    }
};

// @desc    Eliminar un producto (soft delete)
// @route   DELETE /api/products/:id
// @access  Private
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Producto eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error eliminando producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al eliminar producto',
            error: error.message
        });
    }
};

// @desc    Obtener productos con stock bajo
// @route   GET /api/products/alerts/low-stock
// @access  Private
const getLowStockProducts = async (req, res) => {
    try {
        const lowStockProducts = await Product.findLowStock();
        
        res.json({
            success: true,
            data: lowStockProducts,
            count: lowStockProducts.length
        });
    } catch (error) {
        console.error('Error obteniendo productos con stock bajo:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener alertas de stock',
            error: error.message
        });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts
};