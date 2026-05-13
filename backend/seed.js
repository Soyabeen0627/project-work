require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

// Models
const User = require('./models/User');
const Admin = require('./models/Admin');
const Department = require('./models/Department');
const Complaint = require('./models/Complaint');

const seedData = async () => {
    try {
        // Connect to database
        await connectDB();
        console.log('Connected to database');

        // Clear existing data
        await User.deleteMany();
        await Admin.deleteMany();
        await Department.deleteMany();
        await Complaint.deleteMany();
        console.log('Cleared existing data');

        // Seed departments
        const departments = await Department.insertMany([
            { name: 'TECHNICAL', displayName: 'Technical', description: 'Technical support and IT issues', icon: 'fa-laptop-code', color: '#4a6cf7' },
            { name: 'HR', displayName: 'HR', description: 'Human resources and personnel matters', icon: 'fa-users', color: '#28a745' },
            { name: 'MAINTENANCE', displayName: 'Maintenance', description: 'Office maintenance and facilities', icon: 'fa-tools', color: '#ffc107' },
            { name: 'FINANCE', displayName: 'Finance', description: 'Financial and payroll inquiries', icon: 'fa-money-bill-wave', color: '#17a2b8' },
            { name: 'ADMINISTRATION', displayName: 'Administration', description: 'General administrative support', icon: 'fa-briefcase', color: '#6c757d' },
            { name: 'SECURITY', displayName: 'Security', description: 'Security and safety concerns', icon: 'fa-shield-alt', color: '#dc3545' }
        ]);
        console.log('Departments seeded');

        // Seed admin
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const admin = await Admin.create({
            fullName: 'System Admin',
            email: 'admin@system.com',
            password: hashedPassword,
            department: 'Technical',
            role: 'super_admin',
            isActive: true,
            permissions: {
                canManageComplaints: true,
                canManageUsers: true,
                canManageAdmins: true,
                canViewReports: true,
                canSendNotifications: true
            }
        });
        console.log('Admin seeded');

        // Seed users
        const userPassword = await bcrypt.hash('user123', 10);
        const users = await User.insertMany([
            { fullName: 'John Smith', email: 'john@example.com', password: userPassword, phone: '1234567890', department: 'Technical' },
            { fullName: 'Jane Doe', email: 'jane@example.com', password: userPassword, phone: '1234567891', department: 'HR' },
            { fullName: 'Mike Johnson', email: 'mike@example.com', password: userPassword, phone: '1234567892', department: 'Finance' },
            { fullName: 'Sarah Wilson', email: 'sarah@example.com', password: userPassword, phone: '1234567893', department: 'Administration' },
            { fullName: 'David Brown', email: 'david@example.com', password: userPassword, phone: '1234567894', department: 'Technical' }
        ]);
        console.log('Users seeded');

        // Seed complaints
        const complaints = await Complaint.insertMany([
            {
                userId: users[0]._id,
                department: 'Technical',
                title: 'Internet Connection Issue',
                description: 'Unable to connect to office WiFi since morning. Tried restarting router but still not working.',
                status: 'pending',
                priority: 'high'
            },
            {
                userId: users[1]._id,
                department: 'HR',
                title: 'Leave Request',
                description: 'Need to apply for annual leave from 20th to 25th January.',
                status: 'in_progress',
                priority: 'medium'
            },
            {
                userId: users[2]._id,
                department: 'Finance',
                title: 'Salary Query',
                description: 'There is discrepancy in this month salary. Need clarification.',
                status: 'completed',
                priority: 'high'
            },
            {
                userId: users[3]._id,
                department: 'Maintenance',
                title: 'AC Not Working',
                description: 'Air conditioning in meeting room 301 is not working properly.',
                status: 'pending',
                priority: 'medium'
            },
            {
                userId: users[4]._id,
                department: 'Technical',
                title: 'VPN Connection Failed',
                description: 'Cannot connect to office VPN from home. Getting authentication error.',
                status: 'in_progress',
                priority: 'high'
            }
        ]);
        console.log('Complaints seeded');

        console.log('\n✅ Seed data created successfully!');
        console.log('\nLogin Credentials:');
        console.log('Admin: admin@system.com / admin123');
        console.log('User: john@example.com / user123');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();