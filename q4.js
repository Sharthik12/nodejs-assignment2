const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const Employee = require('./models/Employee');
const connectDB = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();
mongoose.connect('mongodb://127.0.0.1:27017/employee')

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
}));

// Email setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Authentication middleware
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login');
};

// Routes
app.get('/login', (req, res) => {
    res.render('login');
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    // Replace with your admin credentials check
    if (username === 'admin' && password === 'admin') {
        req.session.user = username;
        return res.redirect('/dashboard');
    }
    res.redirect('/login');
});

app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard');
});

app.get('/employees/new', isAuthenticated, (req, res) => {
    res.render('employeeForm');
});

app.post('/employees', isAuthenticated, async (req, res) => {
    const { name, email, salary } = req.body;
    const empId = `EMP${Date.now()}`; // Generate empId
    const password = Math.random().toString(36).slice(-8); // Generate random password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newEmployee = new Employee({ empId, name, email, password: hashedPassword, salary });
    await newEmployee.save();

    // Send email
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Welcome to ERP System',
        text: `Your Employee ID: ${empId}\nYour Password: ${password}`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            return console.log(error);
        }
        console.log('Email sent: ' + info.response);
    });

    res.redirect('/dashboard');
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
