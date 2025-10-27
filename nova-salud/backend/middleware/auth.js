const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware de autenticación JWT
const authMiddleware = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Acceso denegado. Token no proporcionado.'
            });
        }

        // Verificar token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        
        // Obtener usuario del token
        const user = await User.findById(decoded.userId);
        
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Token inválido o usuario desactivado'
            });
        }

        req.userId = user._id;
        req.user = user;
        
        console.log(`🔐 Usuario autenticado: ${user.name} (${user.role}) - ${req.method} ${req.originalUrl}`);
        next();

    } catch (error) {
        console.error('Error de autenticación:', error);
        res.status(401).json({
            success: false,
            message: 'Token inválido'
        });
    }
};

// Middleware de autorización por roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Acceso denegado. Usuario no autenticado.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Acceso denegado. Se requiere uno de estos roles: ${roles.join(', ')}`
            });
        }

        next();
    };
};

// Middleware para validar datos de venta (existente)
const validateSaleData = (req, res, next) => {
    const { items, paymentMethod, seller } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'La venta debe contener items'
        });
    }
    
    if (!paymentMethod) {
        return res.status(400).json({
            success: false,
            message: 'El método de pago es requerido'
        });
    }
    
    // Validar cada item
    for (const item of items) {
        if (!item.productId) {
            return res.status(400).json({
                success: false,
                message: 'Cada item debe tener un productId'
            });
        }
        
        if (!item.quantity || item.quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Cada item debe tener una cantidad válida'
            });
        }
    }
    
    next();
};

module.exports = {
    authMiddleware,
    authorize,
    validateSaleData
};