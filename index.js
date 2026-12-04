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
    res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>Intelligent Marriage</title></head>
    <body style="text-align: center; font-family: sans-serif; padding: 50px;">
        <h1 style="color: #e91e63;">Intelligent Marriage</h1>
        <h2>Common Minds. Connected Hearts.</h2>
        <p>🚧 Under Construction 🚧</p>
    </body>
    </html>
    `);
});

app.get('/admin', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Admin</title>
        <style>
            body { background: #1a252f; color: white; font-family: sans-serif; text-align: center; padding-top: 50px; }
            .box { background: #2c3e50; padding: 30px; border-radius: 8px; display: inline-block; }
            input { padding: 10px; margin: 10px; border-radius: 4px; border: none; }
            button { padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; }
            table { margin: 20px auto; border-collapse: collapse; width: 80%; background: white; color: black; }
            th, td { border: 1px solid #ccc; padding: 10px; }
            th { background: #ffc000; }
        </style>
    </head>
    <body>
        <div class="box">
            <h1>👑 Admin Dashboard</h1>
            <input type="password" id="pwd" placeholder="Password">
            <button onclick="login()">Login</button>
            
            <div id="content" style="display:none; margin-top: 30px;">
                <h2>Add Question</h2>
                <input type="text" id="q_sub" placeholder="Subject">
                <input type="text" id="q_ans" placeholder="Answers">
                <button onclick="save()">Save</button>

                <h3>Category 1: Features of appearance</h3>
                <table>
                    <tr><th>Q-N.</th><th>Subject</th><th>A-1</th><th>A-2</th><th>A-3</th></tr>
                    <tr><td>21</td><td>Skin color</td><td>Black</td><td>Brunette</td><td>Yellow</td></tr>
                    <tr><td>22</td><td>Eye color</td><td>Black</td><td>Brown</td><td>Honey</td></tr>
                </table>
            </div>
        </div>

        <script>
            function login() {
                fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: document.getElementById('pwd').value })
                }).then(r => r.json()).then(d => {
                    if(d.success) {
                        document.querySelector('.box').innerHTML = '<h1>👑 Welcome Admin</h1><p>You are logged in!</p>';
                    } else {
                        alert('Wrong password');
                    }
                });
            }
        </script>
    </body>
    </html>
    `);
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
