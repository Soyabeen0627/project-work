const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { protect } = require('../middleware/auth');
const { adminProtect } = require('../middleware/adminAuth');
const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearReadNotifications,
    clearAllNotifications,
    getAdminNotifications,
    sendNotification
} = require('../controllers/notificationController');

// User routes
router.get('/', protect, getNotifications);
router.get('/count', protect, getUnreadCount);
router.put('/:id/read', protect, markAsRead);
router.put('/read-all', protect, markAllAsRead);
router.delete('/:id', protect, deleteNotification);
router.delete('/clear-read', protect, clearReadNotifications);
router.delete('/clear-all', protect, clearAllNotifications);

// Admin routes
router.get('/admin', adminProtect, getAdminNotifications);
router.post('/send', adminProtect, sendNotification);

module.exports = router;