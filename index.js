const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    let html = '<!DOCTYPE html><html><head><title>Intelligent Marriage</title>';
    html += '<style>body { font-family: sans-serif; text-align: center; padding: 50px; background: #f4f7f6; }</style></head><body>';
    html += '<h1 style="color: #e91e63;">Intelligent Marriage</h1>';
    html += '<h2>Common Minds. Connected Hearts.</h2>';
    html += '<p>🚧 Under Construction 🚧</p>';
    html += '<button onclick="alert(\'Under Construction\')">Sign Up</button>';
    html += '</body></html>';
    res.send(html);
});

app.get('/admin', (req, res) => {
    let html = '<!DOCTYPE html><html><head><title>Admin</title>';
    html += '<style>body { background: #1a252f; color: white; font-family: sans-serif; padding: 50px; text-align: center; }</style></head><body>';
    html += '<h1>👑 Admin Dashboard</h1>';
    html += '<input type="password" id="pwd" placeholder="Password"><br><br>';
    html += '<button onclick="login()">Login</button>';
    html += '<script>function login() { fetch("/api/admin/login", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({password: document.getElementById("pwd").value}) }).then(r => r.json()).then(d => alert(d.success ? "Welcome Admin!" : "Wrong Password")); }</script>';
    html += '</body></html>';
    res.send(html);
});

app.post('/api/admin/login', (req, res) => {
    if (req.body.password === process.env.ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
