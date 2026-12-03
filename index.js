const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// 1. THE BEAUTIFUL HOMEPAGE
// ==========================================
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Intelligent Marriage</title>
        <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
            body { background-color: #f4f7f6; margin: 0; padding: 20px; color: #333; }
            .container { max-width: 1200px; margin: 0 auto; background: white; border: 1px solid #ccc; box-shadow: 0 0 20px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; margin-bottom: 20px;}
            .header { background: #fff; border-bottom: 2px solid #333; display: flex; align-items: center; justify-content: space-between; padding: 10px 20px; }
            .logo-area { display: flex; flex-direction: column; align-items: center; width: 120px; }
            .logo-brains { display: flex; gap: 2px; }
            .brain-shape { width: 35px; height: 45px; border-radius: 15px 15px 8px 8px; display: flex; justify-content: center; align-items: center; }
            .brain-pink { background: #f8bbd0; border: 1px solid #e91e63; }
            .brain-blue { background: #80deea; border: 1px solid #00bcd4; }
            .question-marks { font-size: 10px; color: #333; font-weight: bold; letter-spacing: -1px; }
            .logo-mi { font-weight: bold; font-size: 16px; margin-top: -5px; z-index: 2; }
            .text-m { color: #e91e63; } .text-i { color: #00bcd4; }
            .main-title-area { text-align: center; flex: 1; }
            .platform-name { font-size: 26px; font-weight: bold; }
            .name-intelligent { color: #f48fb1; } .name-marriage { color: #4fc3f7; }
            .auth-tabs { display: flex; background: #eee; border-bottom: 1px solid #ccc; }
            .tab-btn { flex: 1; padding: 15px; text-align: center; font-weight: bold; cursor: pointer; border: none; font-size: 16px; border-bottom: 2px solid transparent; }
            .tab-women { background-color: #c6e0b4; border-bottom-color: #333; }
            .tab-men { background-color: #bdd7ee; border-bottom-color: #333; }
            .filters { display: flex; padding: 15px; background: #fff; border-bottom: 1px solid #ccc; gap: 15px; }
            .filter-group { flex: 1; display: flex; align-items: center; border: 1px solid #333; padding: 5px 10px; border-radius: 4px; }
            .filter-group label { font-size: 13px; font-weight: bold; margin-right: 10px; white-space: nowrap;}
            
            .animated-banner { position: relative; height: 180px; background: #ffe4e1; overflow: hidden; display: flex; justify-content: center; align-items: center; border-bottom: 2px solid #ccc; }
            .brain { position: absolute; font-size: 40px; z-index: 10; animation: pulse 2s infinite; }
            .brain-left { left: 5%; } .brain-right { right: 5%; }
            .orbit { position: absolute; border-radius: 50%; border: 2px dashed rgba(233, 30, 99, 0.3); }
            .orbit-1 { width: 300px; height: 120px; } .orbit-2 { width: 600px; height: 150px; }
            .heart { position: absolute; font-size: 18px; color: #e91e63; z-index: 5; }
            .heart-ltr-1 { animation: moveLTR 4s linear infinite; } .heart-ltr-2 { animation: moveLTR 5s linear infinite; animation-delay: 1s; } .heart-ltr-3 { animation: moveLTR 4.5s linear infinite; animation-delay: 2.5s; }
            .heart-rtl-1 { animation: moveRTL 4.2s linear infinite; animation-delay: 0.5s; } .heart-rtl-2 { animation: moveRTL 5.2s linear infinite; animation-delay: 1.5s; } .heart-rtl-3 { animation: moveRTL 4.8s linear infinite; animation-delay: 3s; }
            .banner-text { color: #c2185b; font-size: 24px; font-weight: bold; z-index: 10; text-align: center; font-family: 'Georgia', serif; font-style: italic; }
            
            @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
            @keyframes moveLTR { 0% { left: 10%; top: 50%; opacity: 0; } 10% { opacity: 1; } 50% { left: 50%; top: 25%; } 90% { opacity: 1; } 100% { left: 88%; top: 50%; opacity: 0; } }
            @keyframes moveRTL { 0% { right: 10%; top: 50%; opacity: 0; } 10% { opacity: 1; } 50% { right: 50%; top: 75%; } 90% { opacity: 1; } 100% { right: 88%; top: 50%; opacity: 0; } }

            .grid { display: flex; border-bottom: 1px solid #333; }
            .col { flex: 1; border-right: 1px solid #333; }
            .col:last-child { border-right: none; }
            .col-header { padding: 15px 10px; text-align: center; font-weight: bold; font-size: 13px; color: #333; }
            .col-red { background-color: #c00000; color: white;} .col-orange { background-color: #ffc000; } .col-yellow { background-color: #ffff00; }
            .profile { padding: 15px; text-align: center; border-bottom: 1px solid #eee; }
            .link-text { color: #0070c0; cursor: pointer; text-decoration: underline; margin-top: 5px; font-weight: bold;}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo-area">
                    <div class="logo-brains">
                        <div class="brain-shape brain-pink"><span class="question-marks">??</span></div>
                        <div class="brain-shape brain-blue"><span class="question-marks">??</span></div>
                    </div>
                    <div class="logo-mi"><span class="text-m">M</span><span class="text-i">I</span></div>
                </div>
                <div class="main-title-area">
                    <div class="platform-name"><span class="name-intelligent">Intelligent</span> <span class="name-marriage">Marriage</span></div>
                </div>
                <div style="width: 120px;"></div>
            </div>

            <div class="auth-tabs">
                <button class="tab-btn tab-women" onclick="showConstruction()">Sign up / Log in for Women</button>
                <button class="tab-btn tab-men" onclick="showConstruction()">Sign up / Log in for Men</button>
            </div>

            <div class="filters">
                <div class="filter-group"><label>Country ...?</label><select><option>Select Country...</option></select></div>
                <div class="filter-group"><label>City ...?</label><select><option>Select City...</option></select></div>
                <div class="filter-group"><label>Language ...?</label><select><option>Select Language...</option></select></div>
            </div>

            <div class="animated-banner">
                <div class="brain brain-left">🧠</div>
                <div class="orbit orbit-1"></div><div class="orbit orbit-2"></div>
                <div class="heart heart-ltr-1">❤</div><div class="heart heart-ltr-2">❤</div><div class="heart heart-ltr-3">❤</div>
                <div class="heart heart-rtl-1">❤</div><div class="heart heart-rtl-2">❤</div><div class="heart heart-rtl-3">❤</div>
                <div class="brain brain-right">🧠</div>
                <div class="banner-text">Common Minds. Connected Hearts.</div>
            </div>

            <div class="grid">
                <div class="col">
                    <div class="col-header col-yellow">Average - 50% to 74%</div>
                    <div class="profile">
                        <div style="font-weight:bold;">Code xxxxxxx - Male</div>
                        <div class="link-text" onclick="showConstruction()">Review and contact candidates</div>
                    </div>
                </div>
                <div class="col">
                    <div class="col-header col-orange">Good - 75% to 90%</div>
                    <div class="profile">
                        <div style="font-weight:bold;">Code xxxxxxx - Female</div>
                        <div class="link-text" onclick="showConstruction()">Review and contact candidates</div>
                    </div>
                </div>
                <div class="col">
                    <div class="col-header col-red">Excellent - 91% to 100%</div>
                    <div class="profile">
                        <div style="font-weight:bold;">Code xxxxxxx - Male</div>
                        <div class="link-text" onclick="showConstruction()">Review and contact candidates</div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            function showConstruction() {
                alert("🚧 Under Construction 🚧\\n\\nWe are currently finalizing the platform. Please check back soon!");
            }
        </script>
    </body>
    </html>
    `);
});

// ==========================================
// 2. THE HIDDEN ADMIN PANEL
// ==========================================
app.get('/admin', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin - Intelligent Marriage</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #1a252f; color: white; padding: 20px; }
            .container { max-width: 800px; margin: 0 auto; background: #2c3e50; padding: 30px; border-radius: 8px; }
            h1 { text-align: center; color: #1abc9c; }
            .form-group { margin-bottom: 15px; }
            label { display: block; margin-bottom: 5px; font-weight: bold; }
            input, textarea { width: 100%; padding: 10px; border-radius: 4px; border: 1px solid #ccc; box-sizing: border-box; }
            button { background: #3498db; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: bold; width: 100%; }
            button:hover { background: #2980b9; }
            .hidden { display: none; }
            .success { color: #2ecc71; text-align: center; margin-top: 10px; }
            .error { color: #e74c3c; text-align: center; margin-top: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>👑 Admin Dashboard</h1>
            
            <div id="login-screen">
                <div class="form-group">
                    <label>Enter Admin Password:</label>
                    <input type="password" id="admin-password" placeholder="Enter password...">
                </div>
                <button onclick="loginAdmin()">Login</button>
                <div id="login-msg" class="error"></div>
            </div>

            <div id="admin-form" class="hidden">
                <h2>Add New Category/Question</h2>
                <div class="form-group">
                    <label>Category ID (Number):</label>
                    <input type="number" id="cat-id" placeholder="e.g. 1">
                </div>
                <div class="form-group">
                    <label>Question:</label>
                    <input type="text" id="q-text" placeholder="e.g. What is your skin color?">
                </div>
                <div class="form-group">
                    <label>Answer Options (separated by commas):</label>
                    <textarea id="a-value" rows="3" placeholder="e.g. White, Black, Brunette..."></textarea>
                </div>
                <button onclick="saveCategory()">Save to Database</button>
                <div id="save-msg" class="success"></div>
            </div>
        </div>

        <script>
            async function loginAdmin() {
                const password = document.getElementById('admin-password').value;
                const response = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password })
                });
                const data = await response.json();
                
                if(data.success) {
                    document.getElementById('login-screen').classList.add('hidden');
                    document.getElementById('admin-form').classList.remove('hidden');
                } else {
                    document.getElementById('login-msg').innerText = "Incorrect Password.";
                }
            }

            async function saveCategory() {
                const category_id = document.getElementById('cat-id').value;
                const question_text = document.getElementById('q-text').value;
                const answer_value = document.getElementById('a-value').value;

                if(!category_id || !question_text || !answer_value) {
                    alert("Please fill all fields.");
                    return;
                }

                const response = await fetch('/api/admin/category', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ category_id, question_text, answer_value })
                });
                
                if(response.ok) {
                    document.getElementById('save-msg').innerText = "✅ Category saved successfully!";
                    document.getElementById('q-text').value = '';
                    document.getElementById('a-value').value = '';
                } else {
                    alert("Error saving data.");
                }
            }
        </script>
    </body>
    </html>
    `);
});

// ==========================================
// 3. BACKEND ROUTES
// ==========================================
app.post('/api/register', (req, res) => res.status(503).json({ error: "Under Construction" }));
app.post('/api/login', (req, res) => res.status(503).json({ error: "Under Construction" }));
app.get('/api/tiers', (req, res) => res.status(503).json({ error: "Under Construction" }));

app.post('/api/admin/login', (req, res) => {
    if (req.body.password === process.env.ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
});

app.post('/api/admin/category', async (req, res) => {
    try {
        const { category_id, question_text, answer_value } = req.body;
        await pool.query(
            'INSERT INTO features (user_id, question_id, answer_value) VALUES (NULL, $1, $2)',
            [category_id, `${question_text} :: ${answer_value}`]
        );
        res.status(201).json({ message: "Saved" });
    } catch (err) {
        res.status(500).json({ error: "Failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
