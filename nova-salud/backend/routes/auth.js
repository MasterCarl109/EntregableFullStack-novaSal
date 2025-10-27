const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getMe
} = require('../controllers/authController');

const { authMiddleware } = require('../middleware/auth');

// Rutas públicas
router.post('/register', register);
router.post('/login', login);

// Ruta protegida
router.get('/me', authMiddleware, getMe);

module.exports = router;