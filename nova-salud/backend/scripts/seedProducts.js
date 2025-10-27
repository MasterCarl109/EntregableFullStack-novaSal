const mongoose = require('mongoose');
require('dotenv').config();

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nova-salud')
.then(() => console.log('✅ Conectado a MongoDB para insertar datos de prueba'))
.catch(err => {
    console.error('❌ Error conectando a MongoDB:', err);
    process.exit(1);
});

// Modelo de Producto (debe coincidir con tu modelo actual)
const Product = require('../models/Product');

// Datos de prueba para productos
const sampleProducts = [
    {
        name: 'Paracetamol 500mg',
        code: 'PARA500',
        barcode: '7501234567890',
        category: 'medicamento',
        description: 'Analgésico y antipirético de 500mg, caja con 10 tabletas',
        price: 5.50,
        cost: 3.20,
        stock: 25,
        minStock: 10,
        supplier: 'Farmacéutica Nacional',
        requiresPrescription: false
    },
    {
        name: 'Ibuprofeno 400mg',
        code: 'IBU400',
        barcode: '7501234567891',
        category: 'medicamento',
        description: 'Antiinflamatorio no esteroideo, caja con 12 tabletas',
        price: 7.80,
        cost: 4.50,
        stock: 3,
        minStock: 8,
        supplier: 'Farmacéutica Internacional',
        requiresPrescription: false
    },
    {
        name: 'Amoxicilina 500mg',
        code: 'AMOX500',
        barcode: '7501234567892',
        category: 'medicamento',
        description: 'Antibiótico de amplio espectro, caja con 14 cápsulas',
        price: 12.50,
        cost: 8.00,
        stock: 15,
        minStock: 5,
        supplier: 'Lab Farmacéutico',
        requiresPrescription: true
    },
    {
        name: 'Jabón Antibacterial',
        code: 'JABANTI',
        barcode: '7501234567893',
        category: 'cuidado_personal',
        description: 'Jabón líquido antibacterial 250ml',
        price: 8.90,
        cost: 5.00,
        stock: 40,
        minStock: 15,
        supplier: 'Higiene Total'
    },
    {
        name: 'Vitamina C 1000mg',
        code: 'VITC1000',
        barcode: '7501234567894',
        category: 'suplemento',
        description: 'Suplemento de vitamina C, frasco con 30 tabletas',
        price: 25.00,
        cost: 15.00,
        stock: 2,
        minStock: 6,
        supplier: 'Natural Health'
    },
    {
        name: 'Termómetro Digital',
        code: 'TERMDIG',
        barcode: '7501234567895',
        category: 'equipo_medico',
        description: 'Termómetro digital con pantalla LCD',
        price: 45.00,
        cost: 28.00,
        stock: 8,
        minStock: 4,
        supplier: 'MedTech Solutions'
    },
    {
        name: 'Curitas Adhesivas',
        code: 'CURITAS',
        barcode: '7501234567896',
        category: 'otros',
        description: 'Caja con 100 curitas de diferentes tamaños',
        price: 12.00,
        cost: 7.50,
        stock: 18,
        minStock: 10,
        supplier: 'Primeros Auxilios SA'
    },
    {
        name: 'Omeprazol 20mg',
        code: 'OMEP20',
        barcode: '7501234567897',
        category: 'medicamento',
        description: 'Protector gástrico, caja con 14 cápsulas',
        price: 9.80,
        cost: 6.00,
        stock: 0,
        minStock: 5,
        supplier: 'Farmacéutica Nacional',
        requiresPrescription: false
    }
];

// Función para insertar datos
const seedProducts = async () => {
    try {
        // Limpiar la colección existente
        await Product.deleteMany({});
        console.log('🗑️  Productos existentes eliminados');

        // Insertar nuevos productos
        const createdProducts = await Product.insertMany(sampleProducts);
        console.log(`✅ ${createdProducts.length} productos insertados exitosamente`);

        // Mostrar resumen
        console.log('\n📊 RESUMEN DE PRODUCTOS INSERTADOS:');
        createdProducts.forEach(product => {
            console.log(`   📦 ${product.name} - Stock: ${product.stock} - Precio: $${product.price}`);
        });

        // Mostrar productos con stock bajo
        const lowStockProducts = createdProducts.filter(p => p.stock <= p.minStock);
        console.log(`\n⚠️  ALERTA: ${lowStockProducts.length} productos con stock bajo:`);
        lowStockProducts.forEach(product => {
            console.log(`   ❗ ${product.name} - Stock actual: ${product.stock} (Mínimo: ${product.minStock})`);
        });

    } catch (error) {
        console.error('❌ Error insertando productos:', error);
    } finally {
        // Cerrar conexión
        mongoose.connection.close();
        console.log('\n🔌 Conexión a MongoDB cerrada');
    }
};

// Ejecutar el script
seedProducts();