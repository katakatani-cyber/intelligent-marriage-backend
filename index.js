const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send(`<h1>Intelligent Marriage</h1><h2>Common Minds, Connected Hearts.</h2><p>🚧 Under Construction 🚧</p>`);
});

app.get('/admin', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin</title>
        <style>
            body { font-family: sans-serif; background-color: #1a252f; color: #ecf0f1; padding: 20px; margin: 0; }
            .container { max-width: 1400px; margin: 0 auto; background: #2c3e50; padding: 30px; border-radius: 8px; }
            h1 { text-align: center; color: #1abc9c; }
            .form-section { background: #34495e; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
            .form-row { display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
            .form-group { flex: 1; min-width: 200px; display: flex; flex-direction: column; }
            input, textarea { padding: 10px; border-radius: 4px; border: none; }
            button { background: #3498db; color: white; padding: 12px 20px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; width: 100%; }
            .table-section { background: #ecf0f1; color: #333; padding: 20px; border-radius: 8px; overflow-x: auto; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; background: white; white-space: nowrap; }
            th, td { border: 1px solid #7f8c8d; padding: 10px; text-align: left; }
            th { background: #ffc000; }
            .nav-tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 20px; }
            .nav-tab { background: #bdc3c7; color: #333; padding: 8px 12px; cursor: pointer; border: none; font-weight: bold; width: auto;}
            .nav-tab.active { background: #1abc9c; color: white; }
            .hidden { display: none; }
            .error { color: #e74c3c; font-weight: bold; text-align: center; }
            .success { color: #2ecc71; font-weight: bold; text-align: center; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>👑 Admin Dashboard</h1>
            <div id="login-screen" style="max-width: 400px; margin: 0 auto;">
                <div class="form-section">
                    <input type="password" id="admin-password" placeholder="Enter Admin Password" style="width:100%; margin-bottom:10px; padding:10px;">
                    <button onclick="loginAdmin()">Login</button>
                    <div id="login-msg" class="error"></div>
                </div>
            </div>

            <div id="admin-dashboard" class="hidden">
                <div class="nav-tabs" id="nav-tabs"></div>
                <div class="form-section">
                    <h2>Add New Question</h2>
                    <div class="form-row">
                        <div class="form-group"><label>Category ID:</label><input type="number" id="cat-id"></div>
                        <div class="form-group"><label>Category Name:</label><input type="text" id="cat-name"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group"><label>Question No:</label><input type="number" id="q-num"></div>
                        <div class="form-group"><label>Subject:</label><input type="text" id="q-subject"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group"><label>Answer Options (comma separated):</label><textarea id="a-options"></textarea></div>
                    </div>
                    <button onclick="saveQuestion()">Save to Database</button>
                    <div id="save-msg" class="success"></div>
                </div>

                <div class="table-section">
                    <h2 id="table-title">Category</h2>
                    <table>
                        <thead><tr><th>Q-N.</th><th>Subject</th><th>A-1</th><th>A-2</th><th>A-3</th><th>A-4</th><th>A-5</th><th>A-6</th><th>A-7</th><th>A-8</th><th>A-9</th></tr></thead>
                        <tbody id="table-body"></tbody>
                    </table>
                </div>
            </div>
        </div>

        <script>
            let currentCategory = 1;
            async function loginAdmin() {
                const password = document.getElementById('admin-password').value;
                const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
                const data = await response.json();
                if(data.success) {
                    document.getElementById('login-screen').classList.add('hidden');
                    document.getElementById('admin-dashboard').classList.remove('hidden');
                    generateNavTabs();
                    loadQuestions();
                } else { document.getElementById('login-msg').innerText = "Incorrect Password."; }
            }

            function generateNavTabs() {
                const nav = document.getElementById('nav-tabs');
                let html = '';
                for(let i = 1; i <= 20; i++) { html += '<button class="nav-tab ' + (i === 1 ? 'active' : '') + '" onclick="switchCategory(' + i + ', this)">Cat ' + i + '</button>'; }
                nav.innerHTML = html;
            }

            function switchCategory(catId, btn) {
                currentCategory = catId;
                document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById('cat-id').value = catId;
                document.getElementById('table-title').innerText = "Category " + catId;
                loadQuestions();
            }

            async function saveQuestion() {
                const cat_id = document.getElementById('cat-id').value;
                const cat_name = document.getElementById('cat-name').value;
                const q_num = document.getElementById('q-num').value;
                const q_subject = document.getElementById('q-subject').value;
                const a_options = document.getElementById('a-options').value;
                
                if(!cat_id || !q_subject || !a_options) { alert("Fill all fields."); return; }

                const response = await fetch('/api/admin/category', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ category_id: cat_id, category_name: cat_name, question_num: q_num, subject: q_subject, answers: a_options })
                });
                
                const result = await response.json();
                if(response.ok) {
                    document.getElementById('save-msg').innerText = "✅ Saved!";
                    loadQuestions();
                } else {
                    alert("Database Error: " + (result.error || "Unknown"));
                }
            }

            async function loadQuestions() {
                const tbody = document.getElementById('table-body');
                tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;">Loading...</td></tr>';
                try {
                    const response = await fetch('/api/admin/questions/' + currentCategory);
                    const data = await response.json();
                    
                    if(!response.ok) throw new Error(data.error || "Failed to load");
                    if(data.length === 0) { tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;">No questions yet.</td></tr>'; return; }

                    let html = '';
                    data.forEach(row => {
                        const answersArray = row.answers ? row.answers.split(',').map(a => a.trim()) : [];
                        html += '<tr><td>' + (row.question_num || '') + '</td><td>' + (row.subject || '') + '</td>';
                        for(let i=0; i<9; i++) { html += '<td>' + (answersArray[i] ? answersArray[i] : '') + '</td>'; }
                        html += '</tr>';
                    });
                    tbody.innerHTML = html;
                } catch (err) {
                    // THIS WILL SHOW THE EXACT ERROR ON THE SCREEN
                    tbody.innerHTML = '<tr><td colspan="11" class="error">' + err.message + '</td></tr>';
                }
            }
        </script>
    </body>
    </html>
    `);
});

app.post('/api/admin/login', (req, res) => {
    if (req.body.password === process.env.ADMIN_PASSWORD) res.json({ success: true });
    else res.status(401).json({ success: false });
});

app.post('/api/admin/category', async (req, res) => {
    try {
        const { category_id, category_name, question_num, subject, answers } = req.body;
        await pool.query(
            'INSERT INTO features (user_id, category_id, category_name, question_num, subject, answers) VALUES (NULL, $1, $2, $3, $4, $5)',
            [category_id, category_name, question_num, subject, answers]
        );
        res.status(201).json({ message: "Saved" });
    } catch (err) {
        console.error(err);
        // This sends the exact database error back to the screen
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/admin/questions/:category_id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM features WHERE user_id IS NULL AND category_id = $1 ORDER BY id ASC', [req.params.category_id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log('Server running'); });
