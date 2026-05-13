const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        maxlength: [100, 'Full name cannot exceed 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        enum: [
            'Technical',
            'HR',
            'Maintenance',
            'Finance',
            'Administration',
            'Security',
            'IT Support',
            'Customer Service'
        ]
    },
    phone: {
        type: String,
        trim: true
    },
    role: {
        type: String,
        enum: ['admin', 'super_admin'],
        default: 'admin'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    permissions: {
        canManageComplaints: { type: Boolean, default: true },
        canManageUsers: { type: Boolean, default: false },
        canManageAdmins: { type: Boolean, default: false },
        canViewReports: { type: Boolean, default: true },
        canSendNotifications: { type: Boolean, default: true }
    },
    lastLogin: {
        type: Date
    },
    avatar: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Hash password before saving
adminSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Get admin full name (virtual)
adminSchema.virtual('name').get(function() {
    return this.fullName;
});

adminSchema.set('toJSON', { virtuals: true });
adminSchema.set('toObject', { virtuals: true });

module.exports = mongoose.models.Admin || mongoose.model('Admin', adminSchema);