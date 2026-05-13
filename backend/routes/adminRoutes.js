const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { adminProtect, superAdminOnly } = require('../middleware/adminAuth');
const {
    register,
    login,
    getMe,
    getAdmins,
    getAdmin,
    updateAdmin,
    deleteAdmin,
    getAdminStats
} = require('../controllers/adminController');

// Validation rules
const registerValidation = [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('department').notEmpty().withMessage('Department is required')
];

const loginValidation = [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required')
];

// Public routes
router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);

// Protected routes
router.use(adminProtect);

router.get('/me', getMe);
router.get('/stats', getAdminStats);
router.get('/', getAdmins);
router.get('/:id', getAdmin);
router.put('/:id', updateAdmin);
router.delete('/:id', superAdminOnly, deleteAdmin);

module.exports = router;