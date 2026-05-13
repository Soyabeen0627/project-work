const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { asyncHandler } = require('../middleware/validation');

// Generate JWT Token for admin
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// Send token response
const sendTokenResponse = (admin, statusCode, res) => {
    const token = generateToken(admin._id);
    
    const options = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        httpOnly: true
    };

    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                department: admin.department,
                role: admin.role,
                permissions: admin.permissions
            }
        });
};

// @desc    Register admin
// @route   POST /api/admin/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
    const { fullName, email, password, department, phone } = req.body;

    // Check if admin exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
        return res.status(400).json({
            success: false,
            message: 'Email already registered as admin'
        });
    }

    // Create admin
    const admin = await Admin.create({
        fullName,
        email,
        password,
        department,
        phone
    });

    sendTokenResponse(admin, 201, res);
});

// @desc    Login admin
// @route   POST /api/admin/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Please provide email and password'
        });
    }

    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
        return res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
        return res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }

    if (!admin.isActive) {
        return res.status(401).json({
            success: false,
            message: 'Account is deactivated'
        });
    }

    admin.lastLogin = new Date();
    await admin.save();

    sendTokenResponse(admin, 200, res);
});

// @desc    Get current logged in admin
// @route   GET /api/admin/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
    const admin = await Admin.findById(req.admin.id);

    res.status(200).json({
        success: true,
        admin
    });
});

// @desc    Get all admins
// @route   GET /api/admin
// @access  Private/Admin
exports.getAdmins = asyncHandler(async (req, res, next) => {
    const admins = await Admin.find().select('-password');

    res.status(200).json({
        success: true,
        count: admins.length,
        admins
    });
});

// @desc    Get single admin
// @route   GET /api/admin/:id
// @access  Private/Admin
exports.getAdmin = asyncHandler(async (req, res, next) => {
    const admin = await Admin.findById(req.params.id).select('-password');

    if (!admin) {
        return res.status(404).json({
            success: false,
            message: 'Admin not found'
        });
    }

    res.status(200).json({
        success: true,
        admin
    });
});

// @desc    Update admin
// @route   PUT /api/admin/:id
// @access  Private/Admin
exports.updateAdmin = asyncHandler(async (req, res, next) => {
    const { fullName, department, phone, role, permissions, isActive } = req.body;

    const adminData = {};
    if (fullName) adminData.fullName = fullName;
    if (department) adminData.department = department;
    if (phone) adminData.phone = phone;
    if (role) adminData.role = role;
    if (permissions) adminData.permissions = permissions;
    if (typeof isActive === 'boolean') adminData.isActive = isActive;

    const admin = await Admin.findByIdAndUpdate(req.params.id, adminData, {
        new: true,
        runValidators: true
    }).select('-password');

    if (!admin) {
        return res.status(404).json({
            success: false,
            message: 'Admin not found'
        });
    }

    res.status(200).json({
        success: true,
        admin
    });
});

// @desc    Delete admin
// @route   DELETE /api/admin/:id
// @access  Private/SuperAdmin
exports.deleteAdmin = asyncHandler(async (req, res, next) => {
    const admin = await Admin.findById(req.params.id);

    if (!admin) {
        return res.status(404).json({
            success: false,
            message: 'Admin not found'
        });
    }

    await admin.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Admin deleted successfully'
    });
});

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getAdminStats = asyncHandler(async (req, res, next) => {
    const Complaint = require('../models/Complaint');
    const Notification = require('../models/Notification');

    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'in_progress' });
    const completedComplaints = await Complaint.countDocuments({ status: 'completed' });

    const complaintsByDepartment = await Complaint.aggregate([
        {
            $group: {
                _id: '$department',
                count: { $sum: 1 }
            }
        }
    ]);

    const recentComplaints = await Complaint.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('userId', 'fullName email');

    const notificationsSent = await Notification.countDocuments({ adminId: req.admin.id });

    res.status(200).json({
        success: true,
        stats: {
            total: totalComplaints,
            pending: pendingComplaints,
            inProgress: inProgressComplaints,
            completed: completedComplaints,
            complaintsByDepartment,
            recentComplaints,
            notificationsSent
        }
    });
});