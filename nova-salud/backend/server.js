const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const alertRoutes = require('./routes/alerts');        // ← Nueva
const authRoutes = require('./routes/auth'); 

const app = express();

// Middlewares básicos
app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nova-salud')
.then(() => {
    console.log('✅ Conectado a MongoDB exitosamente');
    console.log(`📊 Base de datos: ${mongoose.connection.db.databaseName}`);
})
.catch((error) => {
    console.error('❌ Error conectando a MongoDB:', error);
});

// Eventos de conexión de MongoDB
mongoose.connection.on('connected', () => {
    console.log('🔗 Mongoose conectado a MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ Error de Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('🔌 Mongoose desconectado');
});

// Importar rutas
const productRoutes = require('./routes/products');
const saleRoutes = require('./routes/sales');

// Usar rutas
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/alerts', alertRoutes);                  // ← Nueva
app.use('/api/auth', authRoutes);  

// Ruta de prueba para verificar que el servidor funciona
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '¡Backend de Nova Salud funcionando correctamente!',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        endpoints: {
            products: {
                getAll: 'GET /api/products',
                getById: 'GET /api/products/:id',
                create: 'POST /api/products',
                update: 'PUT /api/products/:id',
                delete: 'DELETE /api/products/:id',
                lowStock: 'GET /api/products/alerts/low-stock'
            },
            sales: {
                create: 'POST /api/sales',
                getAll: 'GET /api/sales',
                getById: 'GET /api/sales/:id',
                cancel: 'PUT /api/sales/:id/cancel',
                stats: 'GET /api/sales/stats/dashboard'
            }
        }
    });
});

// Ruta para verificar estado de la base de datos
app.get('/api/status', async (req, res) => {
    try {
        const dbStatus = mongoose.connection.readyState;
        let statusText = '';
        
        switch(dbStatus) {
            case 0: statusText = 'Desconectado'; break;
            case 1: statusText = 'Conectado'; break;
            case 2: statusText = 'Conectando'; break;
            case 3: statusText = 'Desconectando'; break;
            default: statusText = 'Estado desconocido';
        }

        // Obtener estadísticas básicas
        const Product = require('./models/Product');
        const Sale = require('./models/Sale');
        
        const productCount = await Product.countDocuments({ isActive: true });
        const lowStockCount = await Product.countDocuments({ 
            $expr: { $lte: ['$stock', '$minStock'] },
            isActive: true 
        });
        const saleCount = await Sale.countDocuments({ status: 'completada' });
        
        res.json({
            server: 'Funcionando ✅',
            database: statusText,
            environment: process.env.NODE_ENV || 'development',
            port: process.env.PORT,
            statistics: {
                totalProducts: productCount,
                lowStockProducts: lowStockCount,
                totalSales: saleCount
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ 
            error: 'Error verificando estado',
            message: error.message 
        });
    }
});

// Ruta de bienvenida en la raíz
app.get('/', (req, res) => {
    res.json({
        message: '🚀 Bienvenido al Backend de Botica Nova Salud',
        description: 'Sistema de gestión de inventario y ventas',
        version: '1.0.0',
        endpoints: {
            test: 'GET /api/test',
            status: 'GET /api/status',
            products: {
                base: 'GET /api/products',
                filters: '?category=medicamento&lowStock=true&search=paracetamol',
                alerts: 'GET /api/products/alerts/low-stock'
            },
            sales: {
                base: 'GET /api/sales',
                create: 'POST /api/sales',
                stats: 'GET /api/sales/stats/dashboard'
            }
        },
        examples: {
            createProduct: {
                method: 'POST',
                url: '/api/products',
                body: {
                    name: 'Ejemplo Producto',
                    code: 'EJEMPLO123',
                    category: 'medicamento',
                    price: 10.50,
                    cost: 6.00,
                    stock: 25,
                    minStock: 5
                }
            },
            createSale: {
                method: 'POST', 
                url: '/api/sales',
                body: {
                    items: [
                        {
                            "productId": "ID_DEL_PRODUCTO",
                            "quantity": 2
                        }
                    ],
                    paymentMethod: "efectivo",
                    seller: "Nombre Vendedor"
                }
            }
        }
    });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false,
        error: 'Ruta no encontrada',
        path: req.originalUrl,
        method: req.method,
        availableEndpoints: {
            products: '/api/products',
            sales: '/api/sales',
            test: '/api/test',
            status: '/api/status'
        }
    });
});

// Manejo de errores global
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error);
    res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor',
        message: error.message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🗄️  MongoDB: ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nova-salud'}`);
    console.log('\n📋 Endpoints disponibles:');
    console.log('   📦 Products: GET/POST/PUT/DELETE /api/products');
    console.log('   💰 Sales:    GET/POST /api/sales');
    console.log('   ⚠️  Alerts:   GET /api/products/alerts/low-stock');
    console.log('   📊 Stats:    GET /api/sales/stats/dashboard');
    console.log('   🩺 Status:   GET /api/status');
    console.log('\n🔍 Para probar: Visita http://localhost:' + PORT + ' en tu navegador');
});