const express = require('express');
const app = express();
const fs = require('fs');

// 1. API Endpoint with Untrusted Input
app.post('/api/profile/:id', (req, res) => {
    // Untrusted input from URL parameter and request body
    const userId = req.params.id;
    const data = req.body.settings;

    // 2. Security Sink (Filesystem Access)
    // Vulnerability: Potential path traversal if userId is not sanitized
    fs.writeFileSync(`./users/${userId}.json`, data, 'utf8');

    res.status(200).send("Profile updated.");
});

// 3. Simple Internal Utility Function
function calculateChecksum(payload) {
    if (!payload) return 0;
    // Side effect: console.log
    console.log("Calculating checksum...");
    let sum = 0;
    for (let i = 0; i < payload.length; i++) {
        sum += payload.charCodeAt(i);
    }
    return sum;
}