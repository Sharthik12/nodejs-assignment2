// app.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.static('public'));
// Middleware
app.use(cors());
app.use(express.json());

// API Route to call external API
app.get('/api/data', async (req, res) => {
    try {
        const response = await axios.get('https://api.publicapis.org/entries');
        res.json(response.data);
    } catch (error) {
        res.status(500).send('Error fetching data');
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
