const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/validation');

// @route   GET /api/complaints
// @desc    Get all complaints (with filters)
// @access  Private
exports.getComplaints = asyncHandler(async (req, res, next) => {
    const { 
        status, 
        department, 
        priority, 
        search, 
        page = 1, 
        limit = 10,
        sort = '-createdAt'
    } = req.query;

    // Build query
    const query = {};

    // If user is not admin, only show their own complaints
    if (req.user.role === 'user') {
        query.userId = req.user._id;
    }

    if (status) query.status = status;
    if (department) query.department = department;
    if (priority) query.priority = priority;

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const complaints = await Complaint.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'fullName email phone')
        .populate('assignedTo', 'fullName email department')
        .populate('progressUpdates.updatedBy', 'fullName');

    // Get total count
    const total = await Complaint.countDocuments(query);

    res.status(200).json({
        success: true,
        count: complaints.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        complaints
    });
});

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaint = asyncHandler(async (req, res, next) => {
    const complaint = await Complaint.findById(req.params.id)
        .populate('userId', 'fullName email phone')
        .populate('assignedTo', 'fullName email department')
        .populate('progressUpdates.updatedBy', 'fullName');

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    // Check if user has access
    if (req.user.role === 'user' && 
        complaint.userId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized to access this complaint'
        });
    }

    res.status(200).json({
        success: true,
        complaint
    });
});

// @desc    Create complaint
// @route   POST /api/complaints
// @access  Private
exports.createComplaint = asyncHandler(async (req, res, next) => {
    const { title, description, department, priority, category, location } = req.body;

    // Create complaint
    const complaint = await Complaint.create({
    userId: req.user._id,
    title,
    description,
    department,
    priority: priority || 'medium',
    category,
    location
});

    // Populate user info
    await complaint.populate('userId', 'fullName email');

    res.status(201).json({
        success: true,
        complaint
    });
});

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private/Admin
exports.updateComplaintStatus = asyncHandler(async (req, res, next) => {
    const { status, message } = req.body;

    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    // Update status
    complaint.status = status;

    // Add progress update
    complaint.progressUpdates.push({
        status,
        message,
        updatedBy: req.admin._id
    });

    // If completed, set resolvedAt
    if (status === 'completed') {
        complaint.resolvedAt = new Date();
    }

    await complaint.save();

    // Create notification for user
    await Notification.create({
        userId: complaint.userId,
        complaintId: complaint._id,
        adminId: req.admin._id,
        message: message || `Your complaint status has been updated to: ${status}`,
        type: 'status_update',
        status
    });

    // Populate and return
    await complaint.populate('userId', 'fullName email');
    await complaint.populate('progressUpdates.updatedBy', 'fullName');

    res.status(200).json({
        success: true,
        complaint
    });
});

// @desc    Assign complaint to admin
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
exports.assignComplaint = asyncHandler(async (req, res, next) => {
    const { adminId } = req.body;

    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    complaint.assignedTo = adminId;
    complaint.status = 'in_progress';
    
    complaint.progressUpdates.push({
        status: 'in_progress',
        message: `Complaint assigned to admin`,
        updatedBy: req.admin._id
    });

    await complaint.save();

    // Populate and return
    await complaint.populate('userId', 'fullName email');
    await complaint.populate('assignedTo', 'fullName email');

    res.status(200).json({
        success: true,
        complaint
    });
});

// @desc    Add progress update
// @route   POST /api/complaints/:id/progress
// @access  Private/Admin
exports.addProgressUpdate = asyncHandler(async (req, res, next) => {
    const { message } = req.body;

    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    complaint.progressUpdates.push({
        status: complaint.status,
        message,
        updatedBy: req.admin._id
    });

    await complaint.save();

    // Notify user
    await Notification.create({
        userId: complaint.userId,
        complaintId: complaint._id,
        adminId: req.admin._id,
        message,
        type: 'status_update',
        status: complaint.status
    });

    await complaint.populate('progressUpdates.updatedBy', 'fullName');

    res.status(200).json({
        success: true,
        complaint
    });
});

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private/Admin
exports.deleteComplaint = asyncHandler(async (req, res, next) => {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    await complaint.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Complaint deleted successfully'
    });
});

// @desc    Get complaint statistics
// @route   GET /api/complaints/stats
// @access  Private/Admin
exports.getComplaintStats = asyncHandler(async (req, res, next) => {
    const stats = await Complaint.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);

    const byDepartment = await Complaint.aggregate([
        {
            $group: {
                _id: '$department',
                count: { $sum: 1 },
                pending: {
                    $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                },
                completed: {
                    $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                }
            }
        }
    ]);

    const byPriority = await Complaint.aggregate([
        {
            $group: {
                _id: '$priority',
                count: { $sum: 1 }
            }
        }
    ]);

    const last7Days = await Complaint.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
            }
        },
        {
            $group: {
                _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
        success: true,
        stats: {
            byStatus: stats,
            byDepartment,
            byPriority,
            last7Days
        }
    });
});

// @desc    Rate complaint resolution
// @route   POST /api/complaints/:id/rate
// @access  Private
exports.rateComplaint = asyncHandler(async (req, res, next) => {
    const { score, feedback } = req.body;

    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }

    // Check if user owns this complaint
    if (complaint.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized'
        });
    }

    // Check if complaint is completed
    if (complaint.status !== 'completed') {
        return res.status(400).json({
            success: false,
            message: 'Can only rate completed complaints'
        });
    }

    complaint.rating = {
        score,
        feedback,
        ratedAt: new Date()
    };

    await complaint.save();

    res.status(200).json({
        success: true,
        message: 'Rating submitted successfully',
        complaint
    });
});