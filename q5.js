// app.js
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const Employee = require('./models/Employee');
const LeaveApplication = require('./models/LeaveApplication');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

// JWT Middleware
const authenticateJWT = (req, res, next) => {
    const token = req.headers['authorization'];
    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return res.sendStatus(403);
            }
            req.user = user;
            next();
        });
    } else {
        res.sendStatus(401);
    }
};

// Routes
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const employee = await Employee.findOne({ email });
    if (employee && await bcrypt.compare(password, employee.password)) {
        const token = jwt.sign({ id: employee._id, empId: employee.empId }, process.env.JWT_SECRET);
        return res.json({ token });
    }
    res.sendStatus(401);
});

app.get('/profile', authenticateJWT, async (req, res) => {
    const employee = await Employee.findById(req.user.id);
    res.json(employee);
});

app.post('/leave', authenticateJWT, async (req, res) => {
    const { date, reason } = req.body;
    const leaveApplication = new LeaveApplication({
        employeeId: req.user.id,
        date,
        reason,
    });
    await leaveApplication.save();
    res.sendStatus(201);
});

app.get('/leave', authenticateJWT, async (req, res) => {
    const leaveApplications = await LeaveApplication.find({ employeeId: req.user.id });
    res.json(leaveApplications);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
