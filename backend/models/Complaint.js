const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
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
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    category: {
    type: String,
    enum: ['General', 'Hardware', 'Software'],
    default: 'General'
},

location: {
    type: String,
    trim: true,
    default: ''
},
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'rejected', 'closed'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    attachments: [{
        filename: String,
        path: String,
        mimetype: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now }
    }],
    progressUpdates: [{
        status: String,
        message: String,
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Admin'
        },
        createdAt: { type: Date, default: Date.now }
    }],
    resolvedAt: {
        type: Date
    },
    rating: {
        score: { type: Number, min: 1, max: 5 },
        feedback: String,
        ratedAt: Date
    }
}, {
    timestamps: true
});

// Index for faster queries
complaintSchema.index({ userId: 1, createdAt: -1 });
complaintSchema.index({ department: 1, status: 1 });
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ assignedTo: 1 });

// Virtual for complaint age
complaintSchema.virtual('age').get(function() {
    return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

complaintSchema.set('toJSON', { virtuals: true });
complaintSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Complaint', complaintSchema);