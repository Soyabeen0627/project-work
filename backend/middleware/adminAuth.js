const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Protect admin routes
const adminProtect = async (req, res, next) => {
    let token;

    // Check for token in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get admin from token
        req.admin = await Admin.findById(decoded.id);
        
        if (!req.admin) {
            return res.status(401).json({
                success: false,
                message: 'Admin not found'
            });
        }

        // Check if admin is active
        if (!req.admin.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Admin account is deactivated'
            });
        }

        // Update last login
        req.admin.lastLogin = new Date();
        await req.admin.save();

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }
};

// Authorize specific admin permissions
const authorizePermissions = (...permissions) => {
    return (req, res, next) => {
        const adminPermissions = req.admin.permissions;
        
        const hasPermission = permissions.every(permission => 
            adminPermissions && adminPermissions[permission] === true
        );

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action'
            });
        }

        next();
    };
};

// Super admin check
const superAdminOnly = (req, res, next) => {
    if (req.admin.role !== 'super_admin') {
        return res.status(403).json({
            success: false,
            message: 'Only super admins can access this route'
        });
    }
    next();
};

module.exports = { adminProtect, authorizePermissions, superAdminOnly };