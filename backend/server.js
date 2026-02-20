const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3001;

// 1. Middleware
app.use(cors()); // Allows React (localhost:3000) to talk to this Node server
app.use(express.json()); // Allows parsing JSON from React

// 2. Configuration: Where is your .NET API running?
// Check your .NET launchSettings.json to confirm this URL (usually 5000, 5001, or 7xxx)
const DOTNET_API_URL = 'https://localhost:7225/api'; 

// --- ROUTES ---

// A. Get Grades for a Student (Proxy to .NET)
app.get('/api/grades/:studentId', async (req, res) => {
    try {
        const studentId = req.params.studentId;
        // Node calls .NET
        const response = await axios.get(`${DOTNET_API_URL}/Grades/student/${studentId}`, {
            // If .NET uses self-signed certs (dev mode), ignore SSL errors:
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false }) 
        });
        res.json(response.data);
    } catch (error) {
        console.error("Error connecting to .NET:", error.message);
        res.status(500).json({ error: "Failed to fetch data from .NET API" });
    }
});

// B. Get All Subjects (Proxy to .NET)
app.get('/api/subjects', async (req, res) => {
    try {
        const response = await axios.get(`${DOTNET_API_URL}/Grades/subjects`, {
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false })
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch subjects" });
    }
});

// C. Add a New Grade (Proxy to .NET)
app.post('/api/grades', async (req, res) => {
    try {
        // req.body contains { studentId, subjectId, score } from React
        const response = await axios.post(`${DOTNET_API_URL}/Grades`, req.body, {
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false })
        });
        res.status(201).json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to save grade" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Node Middleware running on http://localhost:${PORT}`);
});