const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { protect } = require('../middleware/auth');
const { adminProtect } = require('../middleware/adminAuth');
const {
    getComplaints,
    getComplaint,
    createComplaint,
    updateComplaintStatus,
    assignComplaint,
    addProgressUpdate,
    deleteComplaint,
    getComplaintStats,
    rateComplaint
} = require('../controllers/complaintController');

// Validation rules
const createComplaintValidation = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('department').notEmpty().withMessage('Department is required')
];

const updateStatusValidation = [
    body('status').isIn(['pending', 'in_progress', 'completed', 'rejected', 'closed'])
        .withMessage('Invalid status'),
    body('message').optional().trim()
];

const rateValidation = [
    body('score').isInt({ min: 1, max: 5 }).withMessage('Score must be between 1 and 5')
];

// User routes
router.get('/', protect, getComplaints);
router.get('/stats', adminProtect, getComplaintStats);
router.get('/:id', protect, getComplaint);
router.post('/', protect, createComplaintValidation, validate, createComplaint);
router.post('/:id/rate', protect, rateValidation, validate, rateComplaint);

// Admin routes
router.put('/:id/status', adminProtect, updateComplaintStatus);
router.put('/:id/assign', adminProtect, assignComplaint);
router.post('/:id/progress', adminProtect, addProgressUpdate);
router.delete('/:id', adminProtect, deleteComplaint);

module.exports = router;