const User = require('../models/User');
const { asyncHandler } = require('../middleware/validation');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10, search, department } = req.query;

    const query = {};

    if (search) {
        query.$or = [
            { fullName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
        ];
    }

    if (department) {
        query.department = department;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const users = await User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

    const total = await User.countDocuments(query);

    res.status(200).json({
        success: true,
        count: users.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        users
    });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    res.status(200).json({
        success: true,
        user
    });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
    const { fullName, email, phone, department, role, isActive } = req.body;

    const userData = {};
    if (fullName) userData.fullName = fullName;
    if (email) userData.email = email;
    if (phone) userData.phone = phone;
    if (department) userData.department = department;
    if (role) userData.role = role;
    if (typeof isActive === 'boolean') userData.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, userData, {
        new: true,
        runValidators: true
    }).select('-password');

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    res.status(200).json({
        success: true,
        user
    });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    await user.deleteOne();

    res.status(200).json({
        success: true,
        message: 'User deleted successfully'
    });
});

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private/Admin
exports.getUserStats = asyncHandler(async (req, res, next) => {
    const Complaint = require('../models/Complaint');

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });

    const usersByDepartment = await User.aggregate([
        {
            $group: {
                _id: '$department',
                count: { $sum: 1 }
            }
        }
    ]);

    const topComplaintUsers = await Complaint.aggregate([
        {
            $group: {
                _id: '$userId',
                complaintCount: { $sum: 1 }
            }
        },
        { $sort: { complaintCount: -1 } },
        { $limit: 10 },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: '$user' },
        {
            $project: {
                _id: '$user._id',
                fullName: '$user.fullName',
                email: '$user.email',
                complaintCount: 1
            }
        }
    ]);

    res.status(200).json({
        success: true,
        stats: {
            totalUsers,
            activeUsers,
            usersByDepartment,
            topComplaintUsers
        }
    });
});