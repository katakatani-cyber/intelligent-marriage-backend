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
            .btn-delete { background: #e74c3c; padding: 5px 10px; width: auto; font-size: 12px; }
            .btn-edit { background: #f39c12; padding: 5px 10px; width: auto; font-size: 12px; }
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
                    <h2 id="form-title">Add New Question</h2>
                    <!-- Hidden input to track if we are editing an existing row -->
                    <input type="hidden" id="edit-id" value=""> 
                    
                    <div class="form-row">
                        <div class="form-group"><label>Category ID:</label><input type="number" id="cat-id"></div>
                        <div class="form-group"><label>Category Name:</label><input type="text" id="cat-name"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group"><label>Question No:</label><input type="number" id="q-num"></div>
                        <div class="form-group"><label>Subject:</label><input type="text" id="q-subject"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group"><label>Answer Options:</label><textarea id="a-options"></textarea></div>
                    </div>
                    <button onclick="saveQuestion()" id="save-btn">Save to Database</button>
                    <div id="save-msg" class="success"></div>
                </div>

                <div class="table-section">
                    <h2 id="table-title">Category</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Actions</th>
                                <th>Q-N.</th><th>Subject</th><th>A-1</th><th>A-2</th><th>A-3</th><th>A-4</th><th>A-5</th><th>A-6</th><th>A-7</th><th>A-8</th><th>A-9</th>
                            </tr>
                        </thead>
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
                document.getElementById('form-title').innerText = "Add New Question";
                document.getElementById('edit-id').value = ""; // Clear edit mode
                document.getElementById('save-btn').innerText = "Save to Database";
                loadQuestions();
            }

            async function saveQuestion() {
                const edit_id = document.getElementById('edit-id').value;
                const cat_id = document.getElementById('cat-id').value;
                const cat_name = document.getElementById('cat-name').value;
                const q_num = document.getElementById('q-num').value;
                const q_subject = document.getElementById('q-subject').value;
                const a_options = document.getElementById('a-options').value;
                
                if(!cat_id || !q_subject || !a_options) { alert("Fill all fields."); return; }

                let url = '/api/admin/category';
                let method = 'POST';

                // If edit_id has a value, we are updating an existing row
                if(edit_id) {
                    url = '/api/admin/category/' + edit_id;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method, headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ category_id: cat_id, category_name: cat_name, question_num: q_num, subject: q_subject, answers: a_options })
                });
                
                if(response.ok) {
                    document.getElementById('save-msg').innerText = "✅ Saved!";
                    
                    // Clear form and reset edit mode
                    document.getElementById('q-subject').value = '';
                    document.getElementById('a-options').value = '';
                    document.getElementById('edit-id').value = "";
                    document.getElementById('form-title').innerText = "Add New Question";
                    document.getElementById('save-btn').innerText = "Save to Database";
                    
                    loadQuestions();
                } else {
                    alert("Error saving data.");
                }
            }

            async function deleteQuestion(id) {
                if(confirm("Are you sure you want to delete this row?")) {
                    const response = await fetch('/api/admin/category/' + id, { method: 'DELETE' });
                    if(response.ok) loadQuestions();
                    else alert("Error deleting.");
                }
            }

            function editQuestion(id, subject, answers, q_num) {
                document.getElementById('edit-id').value = id;
                document.getElementById('q-subject').value = subject;
                document.getElementById('a-options').value = answers;
                document.getElementById('q-num').value = q_num;
                document.getElementById('form-title').innerText = "Edit Question";
                document.getElementById('save-btn').innerText = "Update Database";
                window.scrollTo(0, 0); // Scroll to top so you can edit
            }

            async function loadQuestions() {
                const tbody = document.getElementById('table-body');
                tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;">Loading...</td></tr>';
                try {
                    const response = await fetch('/api/admin/questions/' + currentCategory);
                    const data = await response.json();
                    if(!response.ok) throw new Error();
                    if(data.length === 0) { tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;">No questions yet.</td></tr>'; return; }

                    let html = '';
                    data.forEach(row => {
                        const answersArray = row.answers ? row.answers.split(',').map(a => a.trim()) : [];
                        
                        html += '<tr>';
                        // Add Edit and Delete buttons
                        html += '<td><button class="btn-edit" onclick="editQuestion(' + row.id + ', \\'' + row.subject + '\\', \\'' + row.answers + '\\', ' + row.question_num + ')">✏️ Edit</button> ';
                        html += '<button class="btn-delete" onclick="deleteQuestion(' + row.id + ')">🗑️ Delete</button></td>';
                        html += '<td>' + (row.question_num || '') + '</td><td>' + (row.subject || '') + '</td>';
                        
                        for(let i=0; i<9; i++) { html += '<td>' + (answersArray[i] ? answersArray[i] : '') + '</td>'; }
                        html += '</tr>';
                    });
                    tbody.innerHTML = html;
                } catch (err) {
                    tbody.innerHTML = '<tr><td colspan="12" class="error">Failed to load</td></tr>';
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
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

// NEW ROUTE: Update an existing row
app.put('/api/admin/category/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_id, category_name, question_num, subject, answers } = req.body;
        await pool.query(
            'UPDATE features SET category_id=$1, category_name=$2, question_num=$3, subject=$4, answers=$5 WHERE id=$6',
            [category_id, category_name, question_num, subject, answers, id]
        );
        res.status(200).json({ message: "Updated" });
    } catch (err) { res.status(500).json({ error: "Failed to update" }); }
});

// NEW ROUTE: Delete a row
app.delete('/api/admin/category/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM features WHERE id=$1', [id]);
        res.status(200).json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: "Failed to delete" }); }
});

app.get('/api/admin/questions/:category_id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM features WHERE user_id IS NULL AND category_id = $1 ORDER BY id ASC', [req.params.category_id]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: "Failed to load" }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log('Server running'); });
