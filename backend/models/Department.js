const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Department name is required'],
        unique: true,
        uppercase: true,
        trim: true
    },
    displayName: {
        type: String,
        required: [true, 'Display name is required']
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    icon: {
        type: String,
        default: 'fa-folder'
    },
    color: {
        type: String,
        default: '#4a6cf7'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    head: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    order: {
        type: Number,
        default: 0
    },
    email: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Pre-save to set displayName if not provided
departmentSchema.pre('save', function(next) {
    if (!this.displayName) {
        this.displayName = this.name.charAt(0).toUpperCase() + this.name.slice(1).toLowerCase();
    }
    next();
});

departmentSchema.set('toJSON', { virtuals: true });
departmentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Department', departmentSchema);