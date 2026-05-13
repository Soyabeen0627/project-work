const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/validation');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10, unreadOnly = false } = req.query;

    const query = { userId: req.user._id };
    
    if (unreadOnly === 'true') {
        query.isRead = false;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('complaintId', 'title')
        .populate('adminId', 'fullName');

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ 
        userId: req.user._id, 
        isRead: false 
    });

    res.status(200).json({
        success: true,
        count: notifications.length,
        total,
        unreadCount,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        notifications
    });
});

// @desc    Get unread notification count
// @route   GET /api/notifications/count
// @access  Private
exports.getUnreadCount = asyncHandler(async (req, res, next) => {
    const count = await Notification.countDocuments({
        userId: req.user._id,
        isRead: false
    });

    res.status(200).json({
        success: true,
        count
    });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        return res.status(404).json({
            success: false,
            message: 'Notification not found'
        });
    }

    // Check if user owns this notification
    if (notification.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized'
        });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.status(200).json({
        success: true,
        notification
    });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = asyncHandler(async (req, res, next) => {
    await Notification.updateMany(
        { userId: req.user._id, isRead: false },
        { 
            isRead: true,
            readAt: new Date()
        }
    );

    res.status(200).json({
        success: true,
        message: 'All notifications marked as read'
    });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
exports.deleteNotification = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        return res.status(404).json({
            success: false,
            message: 'Notification not found'
        });
    }

    // Check if user owns this notification
    if (notification.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized'
        });
    }

    await notification.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Notification deleted'
    });
});

// @desc    Delete all read notifications
// @route   DELETE /api/notifications/clear-read
// @access  Private
exports.clearReadNotifications = asyncHandler(async (req, res, next) => {
    await Notification.deleteMany({
        userId: req.user._id,
        isRead: true
    });

    res.status(200).json({
        success: true,
        message: 'Read notifications cleared'
    });
});

// @desc    Delete all notifications
// @route   DELETE /api/notifications/clear-all
// @access  Private
exports.clearAllNotifications = asyncHandler(async (req, res, next) => {
    await Notification.deleteMany({
        userId: req.user._id
    });

    res.status(200).json({
        success: true,
        message: 'All notifications cleared'
    });
});

// @desc    Get notifications for admin (sent by admin)
// @route   GET /api/notifications/admin
// @access  Private/Admin
exports.getAdminNotifications = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const notifications = await Notification.find({ adminId: req.admin._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'fullName email')
        .populate('complaintId', 'title status');

    const total = await Notification.countDocuments({ adminId: req.admin._id });

    res.status(200).json({
        success: true,
        count: notifications.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        notifications
    });
});

// @desc    Send notification to user
// @route   POST /api/notifications/send
// @access  Private/Admin
exports.sendNotification = asyncHandler(async (req, res, next) => {
    const { userId, complaintId, message, type, status } = req.body;

    if (!userId || !complaintId || !message) {
        return res.status(400).json({
            success: false,
            message: 'User ID, Complaint ID and message are required'
        });
    }

    const notification = await Notification.create({
        userId,
        complaintId,
        adminId: req.admin._id,
        message,
        type: type || 'general',
        status: status || 'pending'
    });

    await notification.populate('userId', 'fullName email');
    await notification.populate('complaintId', 'title');

    res.status(201).json({
        success: true,
        notification
    });
});