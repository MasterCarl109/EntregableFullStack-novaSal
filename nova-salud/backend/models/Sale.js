const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: [true, 'El producto es requerido']
    },
    productName: {
        type: String,
        required: [true, 'El nombre del producto es requerido']
    },
    productCode: {
        type: String,
        required: [true, 'El código del producto es requerido']
    },
    quantity: {
        type: Number,
        required: [true, 'La cantidad es requerida'],
        min: [1, 'La cantidad debe ser al menos 1']
    },
    unitPrice: {
        type: Number,
        required: [true, 'El precio unitario es requerido'],
        min: [0, 'El precio no puede ser negativo']
    },
    subtotal: {
        type: Number,
        required: [true, 'El subtotal es requerido'],
        min: [0, 'El subtotal no puede ser negativo']
    }
});

const saleSchema = new mongoose.Schema({
    saleNumber: {
        type: String,
        unique: true,
        required: [true, 'El número de venta es requerido']
    },
    items: [saleItemSchema],
    total: {
        type: Number,
        required: [true, 'El total es requerido'],
        min: [0, 'El total no puede ser negativo']
    },
    paymentMethod: {
        type: String,
        required: [true, 'El método de pago es requerido'],
        enum: {
            values: ['efectivo', 'tarjeta_debito', 'tarjeta_credito', 'transferencia'],
            message: 'Método de pago no válido'
        }
    },
    customer: {
        name: {
            type: String,
            trim: true,
            maxlength: [100, 'El nombre no puede tener más de 100 caracteres']
        },
        dni: {
            type: String,
            trim: true,
            maxlength: [20, 'El DNI no puede tener más de 20 caracteres']
        }
    },
    seller: {
        type: String,
        required: [true, 'El vendedor es requerido'],
        trim: true
    },
    status: {
        type: String,
        enum: {
            values: ['completada', 'cancelada'],
            message: 'Estado no válido'
        },
        default: 'completada'
    },
    notes: {
        type: String,
        maxlength: [500, 'Las notas no pueden tener más de 500 caracteres']
    }
}, {
    timestamps: true
});

// Middleware para calcular el total antes de guardar
saleSchema.pre('save', function(next) {
    // Calcular subtotales de cada item
    this.items.forEach(item => {
        item.subtotal = item.quantity * item.unitPrice;
    });
    
    // Calcular total general
    this.total = this.items.reduce((sum, item) => sum + item.subtotal, 0);
    next();
});

// Método estático para generar número de venta
saleSchema.statics.generateSaleNumber = async function() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    const datePrefix = `${year}${month}${day}`;
    
    // Buscar la última venta del día
    const lastSale = await this.findOne({
        saleNumber: new RegExp(`^V${datePrefix}`)
    }).sort({ saleNumber: -1 });
    
    let sequence = 1;
    if (lastSale) {
        const lastSequence = parseInt(lastSale.saleNumber.slice(-4));
        sequence = lastSequence + 1;
    }
    
    return `V${datePrefix}${String(sequence).padStart(4, '0')}`;
};

// Índices para mejor rendimiento
saleSchema.index({ saleNumber: 1 });
saleSchema.index({ createdAt: -1 });
saleSchema.index({ 'customer.dni': 1 });
saleSchema.index({ seller: 1 });

module.exports = mongoose.models.Sale || mongoose.model('Sale', saleSchema);
