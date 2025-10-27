const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'El nombre del producto es requerido'],
        trim: true,
        maxlength: [100, 'El nombre no puede tener más de 100 caracteres']
    },
    code: {
        type: String,
        required: [true, 'El código del producto es requerido'],
        unique: true,
        uppercase: true
    },
    barcode: {
        type: String,
        sparse: true // Permite valores únicos pero también null/undefined
    },
    category: {
        type: String,
        required: [true, 'La categoría es requerida'],
        enum: {
            values: ['medicamento', 'cuidado_personal', 'suplemento', 'equipo_medico', 'otros'],
            message: 'Categoría no válida'
        }
    },
    description: {
        type: String,
        maxlength: [500, 'La descripción no puede tener más de 500 caracteres']
    },
    price: {
        type: Number,
        required: [true, 'El precio es requerido'],
        min: [0, 'El precio no puede ser negativo']
    },
    cost: {
        type: Number,
        required: [true, 'El costo es requerido'],
        min: [0, 'El costo no puede ser negativo']
    },
    stock: {
        type: Number,
        required: true,
        min: [0, 'El stock no puede ser negativo'],
        default: 0
    },
    minStock: {
        type: Number,
        required: true,
        min: [0, 'El stock mínimo no puede ser negativo'],
        default: 5
    },
    supplier: {
        type: String,
        trim: true
    },
    expirationDate: {
        type: Date
    },
    requiresPrescription: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Crea createdAt y updatedAt automáticamente
});

// Índices para mejor rendimiento en búsquedas
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ code: 1 });
productSchema.index({ barcode: 1 });
productSchema.index({ expirationDate: 1 });
productSchema.index({ stock: 1 });

// Agregar al productSchema en models/Product.js
productSchema.methods.needsRestock = function() {
    return this.stock <= this.minStock;
};

productSchema.methods.isOutOfStock = function() {
    return this.stock === 0;
};

productSchema.methods.getStockStatus = function() {
    if (this.stock === 0) return 'agotado';
    if (this.stock <= this.minStock) return 'bajo';
    return 'normal';
};

// Método para verificar si el stock está bajo
productSchema.methods.isLowStock = function() {
    return this.stock <= this.minStock;
};

// Método estático para buscar productos con stock bajo
productSchema.statics.findLowStock = function() {
    return this.find({ 
        $expr: { $lte: ['$stock', '$minStock'] },
        isActive: true
    });
};

// Middleware para actualizar updatedAt antes de guardar
productSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Product', productSchema);