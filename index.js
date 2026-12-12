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
            body { font-family: sans-serif; background-color: #1a252f; color: #ecf0f1; padding: 20px; margin: 0; transition: background 1s; }
            /* Romantic Theme for Category 8 */
            body.love-theme { background-color: #ffe4e1; color: #333; }
            .love-theme .container { background: #fff; box-shadow: 0 0 20px rgba(233, 30, 99, 0.2); }
            .love-theme .form-section, .love-theme .table-section { background: #fff0f5; color: #333; }
            .love-theme h1 { color: #e91e63; }
            .love-theme th { background: #f8bbd0; color: #880e4f; }
            .love-theme input, .love-theme textarea, .love-theme select { background: #ffe4e1; border: 1px solid #f8bbd0; color: #333;}
            .love-theme .nav-tab { background: #f8bbd0; color: #880e4f; }
            .love-theme .nav-tab.active { background: #e91e63; color: white; }
            
            /* Floating Hearts Animation */
            .heart { position: fixed; bottom: -20px; font-size: 20px; color: #e91e63; opacity: 0.6; animation: floatUp 4s linear infinite; z-index: 1000; pointer-events: none; }
            @keyframes floatUp { 0% { transform: translateY(0) rotate(0deg); opacity: 0.6; } 100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; } }

            .container { max-width: 1400px; margin: 0 auto; background: #2c3e50; padding: 30px; border-radius: 8px; position: relative; z-index: 10; }
            h1 { text-align: center; color: #1abc9c; }
            .form-section { background: #34495e; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
            .form-row { display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
            .form-group { flex: 1; min-width: 200px; display: flex; flex-direction: column; }
            input, textarea, select { padding: 10px; border-radius: 4px; border: none; font-size: 14px; }
            button { background: #3498db; color: white; padding: 12px 20px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; width: 100%; }
            .table-section { background: #ecf0f1; color: #333; padding: 20px; border-radius: 8px; overflow-x: auto; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; background: white; white-space: nowrap; }
            th, td { border: 1px solid #7f8c8d; padding: 10px; text-align: left; vertical-align: middle;}
            th { background: #ffc000; }
            
            .main-nav { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid #3498db; padding-bottom: 10px; flex-wrap: wrap;}
            .main-nav-btn { background: #2c3e50; color: white; padding: 10px 20px; cursor: pointer; border: none; font-weight: bold; width: auto; border-radius: 4px 4px 0 0;}
            .main-nav-btn.active { background: #3498db; }

            .nav-tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 20px; }
            .nav-tab { background: #bdc3c7; color: #333; padding: 8px 12px; cursor: pointer; border: none; font-weight: bold; width: auto;}
            .nav-tab.active { background: #1abc9c; color: white; }
            
            .hidden { display: none; }
            .error { color: #e74c3c; font-weight: bold; text-align: center; }
            .success { color: #2ecc71; font-weight: bold; text-align: center; }
            .btn-delete { background: #e74c3c; padding: 5px 10px; width: auto; font-size: 12px; }
            .btn-edit { background: #f39c12; padding: 5px 10px; width: auto; font-size: 12px; }
            .btn-move { background: #27ae60; padding: 5px 10px; width: auto; font-size: 12px; }
            .badge-m { background: #3498db; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }
            .badge-w { background: #e91e63; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }
            .badge-both { background: #9b59b6; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }
            
            .move-input { width: 50px; padding: 5px; text-align: center; font-size: 12px; border: 1px solid #ccc; border-radius: 4px;}
            
            .music-player { display: none; text-align: center; margin-bottom: 20px; background: rgba(255,255,255,0.8); padding: 10px; border-radius: 20px; border: 2px solid #e91e63; }
            .music-player audio { width: 100%; max-width: 400px; outline: none; }
        </style>
    </head>
    <body>
        <div id="hearts-container"></div>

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
                
                <div class="main-nav">
                    <button class="main-nav-btn active" id="nav-categories-btn" onclick="showMainSection('categories')">📋 Manage Categories</button>
                    <button class="main-nav-btn btn-reorder" id="nav-reorder-btn" onclick="showMainSection('reorder')">🔄 Reorder Categories</button>
                    <button class="main-nav-btn" id="nav-rules-btn" onclick="showMainSection('rules')">⚖️ Manage Platform Rules</button>
                </div>

                <!-- CATEGORIES SECTION -->
                <div id="section-categories">
                    <div class="nav-tabs" id="nav-tabs"></div>
                    
                    <div class="music-player" id="music-player">
                        <p style="color: #e91e63; font-weight: bold; margin-bottom: 5px;">🎵 Romantic Atmosphere 🎵</p>
                        <audio id="bg-music" controls loop>
                            <!-- Softer Romantic Piano Track -->
                            <source src="https://cdn.pixabay.com/audio/2022/05/27/audio_7a2a2e1e6a.mp3" type="audio/mpeg">
                        </audio>
                    </div>

                    <div class="form-section" style="background: #2980b9; padding: 15px; margin-bottom: 20px;">
                        <div class="form-row" style="align-items: flex-end; margin-bottom: 0;">
                            <div class="form-group" style="flex: 3;">
                                <label style="color: #fff; font-size: 16px;">Category Name (Set once here):</label>
                                <input type="text" id="global-cat-name" placeholder="Enter category name here..." style="font-size: 16px; padding: 12px;">
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <button onclick="saveCategoryName()" style="background: #2ecc71; height: 42px;">Update Category Name</button>
                            </div>
                        </div>
                        <div id="cat-name-msg" class="success" style="margin-top: 10px;"></div>
                    </div>

                    <div class="form-section">
                        <h2 id="form-title">Add New Question</h2>
                        <input type="hidden" id="edit-id" value="">
                        <div class="form-row">
                            <div class="form-group"><label>Category ID:</label><input type="number" id="cat-id" readonly></div>
                            <div class="form-group"><label>Question No:</label><input type="number" id="q-num"></div>
                            <div class="form-group"><label>Subject:</label><input type="text" id="q-subject"></div>
                            <div class="form-group">
                                <label>Show to:</label>
                                <select id="gender-target">
                                    <option value="Both">Both (Men & Women)</option>
                                    <option value="Men Only">Men Only</option>
                                    <option value="Women Only">Women Only</option>
                                </select>
                            </div>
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
                                <tr><th>Actions & Move</th><th>Target</th><th>Q-N.</th><th>Subject</th><th>A-1</th><th>A-2</th><th>A-3</th><th>A-4</th><th>A-5</th><th>A-6</th><th>A-7</th><th>A-8</th><th>A-9</th></tr>
                            </thead>
                            <tbody id="table-body"></tbody>
                        </table>
                    </div>
                </div>

                <!-- REORDER SECTION -->
                <div id="section-reorder" class="hidden">
                    <div class="form-section" style="max-width: 600px;">
                        <h2>🔄 Reorder Categories Safely</h2>
                        <div class="form-row" style="align-items: flex-end;">
                            <div class="form-group">
                                <label>Category to Move:</label>
                                <select id="swap-from">
                                    <option value="1">Category 1</option><option value="2">Category 2</option><option value="3">Category 3</option>
                                    <option value="4">Category 4</option><option value="5">Category 5</option><option value="6">Category 6</option>
                                    <option value="7">Category 7</option><option value="8">Category 8</option><option value="9">Category 9</option>
                                    <option value="10">Category 10</option><option value="11">Category 11</option><option value="12">Category 12</option>
                                    <option value="13">Category 13</option><option value="14">Category 14</option><option value="15">Category 15</option>
                                    <option value="16">Category 16</option><option value="17">Category 17</option><option value="18">Category 18</option>
                                    <option value="19">Category 19</option><option value="20">Category 20</option>
                                </select>
                            </div>
                            <div style="font-weight: bold; padding-bottom: 10px;">🔄 SWAP WITH 🔄</div>
                            <div class="form-group">
                                <label>New Position:</label>
                                <select id="swap-to">
                                    <option value="1">Category 1</option><option value="2">Category 2</option><option value="3">Category 3</option>
                                    <option value="4">Category 4</option><option value="5">Category 5</option><option value="6">Category 6</option>
                                    <option value="7">Category 7</option><option value="8">Category 8</option><option value="9">Category 9</option>
                                    <option value="10">Category 10</option><option value="11">Category 11</option><option value="12">Category 12</option>
                                    <option value="13">Category 13</option><option value="14">Category 14</option><option value="15">Category 15</option>
                                    <option value="16">Category 16</option><option value="17">Category 17</option><option value="18">Category 18</option>
                                    <option value="19">Category 19</option><option value="20">Category 20</option>
                                </select>
                            </div>
                        </div>
                        <button onclick="swapCategories()" style="background: #9b59b6;">Confirm Swap</button>
                        <div id="reorder-msg" class="success"></div>
                    </div>
                </div>

                <!-- RULES SECTION -->
                <div id="section-rules" class="hidden">
                    <div class="form-section">
                        <h2>⚖️ Platform Rules & Regulations</h2>
                        <div class="form-group">
                            <textarea id="rules-content" rows="15" style="width:100%; font-family: monospace;"></textarea>
                        </div>
                        <button onclick="saveRules()">Save Updated Rules</button>
                        <div id="rules-msg" class="success"></div>
                    </div>
                </div>

            </div>
        </div>

        <script>
            let currentCategory = 1;
            let allQuestionsData = []; 
            const audio = document.getElementById('bg-music');
            
            async function loginAdmin() {
                const password = document.getElementById('admin-password').value;
                const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
                const data = await response.json();
                if(data.success) {
                    document.getElementById('login-screen').classList.add('hidden');
                    document.getElementById('admin-dashboard').classList.remove('hidden');
                    generateNavTabs();
                    switchCategory(1, document.querySelector('.nav-tab'));
                    loadRules(); 
                } else { document.getElementById('login-msg').innerText = "Incorrect Password."; }
            }

            function showMainSection(section) {
                document.getElementById('section-categories').classList.add('hidden');
                document.getElementById('section-reorder').classList.add('hidden');
                document.getElementById('section-rules').classList.add('hidden');
                
                document.getElementById('nav-categories-btn').classList.remove('active');
                document.getElementById('nav-reorder-btn').classList.remove('active');
                document.getElementById('nav-rules-btn').classList.remove('active');

                document.getElementById('section-' + section).classList.remove('hidden');
                document.getElementById('nav-' + section + '-btn').classList.add('active');
            }

            function toggleLoveTheme(catId) {
                const body = document.body;
                const player = document.getElementById('music-player');
                const heartsContainer = document.getElementById('hearts-container');
                
                if (catId === 8) {
                    body.classList.add('love-theme');
                    player.style.display = 'block';
                    audio.play().catch(e => console.log("Audio play blocked by browser"));
                    
                    if(heartsContainer.innerHTML === '') {
                        for(let i=0; i<15; i++) {
                            let heart = document.createElement('div');
                            heart.className = 'heart';
                            heart.innerHTML = '❤';
                            heart.style.left = Math.random() * 100 + 'vw';
                            heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
                            heart.style.animationDelay = Math.random() * 2 + 's';
                            heartsContainer.appendChild(heart);
                        }
                    }
                } else {
                    body.classList.remove('love-theme');
                    player.style.display = 'none';
                    audio.pause();
                    heartsContainer.innerHTML = '';
                }
            }

            async function swapCategories() {
                const from = document.getElementById('swap-from').value;
                const to = document.getElementById('swap-to').value;
                if(from === to) { alert("Please select two different categories."); return; }

                if(confirm("Are you sure you want to swap Category " + from + " with Category " + to + "?")) {
                    const response = await fetch('/api/admin/reorder', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ from_cat: from, to_cat: to })
                    });
                    if(response.ok) {
                        document.getElementById('reorder-msg').innerText = "✅ Categories swapped successfully!";
                        setTimeout(() => document.getElementById('reorder-msg').innerText = "", 3000);
                        loadQuestions(); 
                    } else { alert("Error swapping categories."); }
                }
            }

            async function loadRules() {
                try {
                    const res = await fetch('/api/admin/rules');
                    const data = await res.json();
                    if(data.content) document.getElementById('rules-content').value = data.content;
                } catch (e) { console.log("Error loading rules"); }
            }

            async function saveRules() {
                const content = document.getElementById('rules-content').value;
                const response = await fetch('/api/admin/rules', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content })
                });
                if(response.ok) {
                    document.getElementById('rules-msg').innerText = "✅ Rules Updated successfully!";
                    setTimeout(() => document.getElementById('rules-msg').innerText = "", 3000);
                } else { alert("Error saving rules."); }
            }

            function generateNavTabs() {
                const nav = document.getElementById('nav-tabs');
                let html = '';
                for(let i = 1; i <= 20; i++) { html += '<button class="nav-tab" onclick="switchCategory(' + i + ', this)">Cat ' + i + '</button>'; }
                nav.innerHTML = html;
            }

            async function switchCategory(catId, btn) {
                currentCategory = catId;
                document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
                if(btn) btn.classList.add('active');
                
                document.getElementById('cat-id').value = catId;
                document.getElementById('form-title').innerText = "Add New Question";
                document.getElementById('edit-id').value = ""; 
                document.getElementById('save-btn').innerText = "Save to Database";
                document.getElementById('q-num').removeAttribute('readonly'); 
                document.getElementById('q-num').value = "";
                document.getElementById('q-subject').value = "";
                document.getElementById('a-options').value = "";
                
                toggleLoveTheme(catId);

                try {
                    const res = await fetch('/api/admin/category-name/' + catId);
                    const data = await res.json();
                    const catName = data.name || "";
                    document.getElementById('global-cat-name').value = catName;
                    document.getElementById('table-title').innerText = "Category " + catId + (catName ? ": " + catName : "");
                } catch (e) {
                    document.getElementById('global-cat-name').value = "";
                    document.getElementById('table-title').innerText = "Category " + catId;
                }
                
                loadQuestions();
            }

            async function saveCategoryName() {
                const cat_id = document.getElementById('cat-id').value;
                const name = document.getElementById('global-cat-name').value;
                if(!name) { alert("Please type a name first."); return; }

                const response = await fetch('/api/admin/category-name', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ category_id: cat_id, name: name })
                });
                if(response.ok) {
                    document.getElementById('cat-name-msg').innerText = "✅ Category Name Updated!";
                    setTimeout(() => document.getElementById('cat-name-msg').innerText = "", 3000);
                    document.getElementById('table-title').innerText = "Category " + cat_id + ": " + name;
                } else { alert("Error saving name."); }
            }

            async function saveQuestion() {
                const edit_id = document.getElementById('edit-id').value;
                const cat_id = document.getElementById('cat-id').value;
                const q_num = document.getElementById('q-num').value;
                const q_subject = document.getElementById('q-subject').value;
                const a_options = document.getElementById('a-options').value;
                const gender_target = document.getElementById('gender-target').value;
                
                if(!cat_id || !q_subject || !a_options) { alert("Please fill Question No, Subject, and Answers."); return; }

                let url = '/api/admin/category';
                let method = 'POST';

                if(edit_id) { url = '/api/admin/category/' + edit_id; method = 'PUT'; }

                const response = await fetch(url, {
                    method: method, headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        category_id: cat_id, 
                        category_name: "", 
                        question_num: q_num, 
                        subject: q_subject, 
                        answers: a_options,
                        gender_target: gender_target
                    })
                });
                
                if(response.ok) {
                    document.getElementById('save-msg').innerText = "✅ Saved!";
                    document.getElementById('q-subject').value = '';
                    document.getElementById('a-options').value = '';
                    document.getElementById('q-num').value = '';
                    document.getElementById('edit-id').value = "";
                    document.getElementById('form-title').innerText = "Add New Question";
                    document.getElementById('save-btn').innerText = "Save to Database";
                    document.getElementById('q-num').removeAttribute('readonly');
                    loadQuestions();
                } else { alert("Error saving data."); }
            }

            async function deleteQuestion(id) {
                if(confirm("Are you sure you want to delete this row?")) {
                    const response = await fetch('/api/admin/category/' + id, { method: 'DELETE' });
                    if(response.ok) loadQuestions();
                    else alert("Error deleting.");
                }
            }

            async function moveQuestion(id) {
                const newCat = document.getElementById('move-cat-' + id).value;
                if(!newCat) { alert("Please enter a category number."); return; }
                if(newCat == currentCategory) { alert("It is already in this category."); return; }

                if(confirm("Move this question to Category " + newCat + "?")) {
                    const response = await fetch('/api/admin/move', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: id, new_category: newCat })
                    });
                    if(response.ok) {
                        loadQuestions();
                    } else { alert("Error moving question."); }
                }
            }

            function editQuestion(id) {
                const rowData = allQuestionsData.find(r => r.id === id);
                if(!rowData) return;

                document.getElementById('edit-id').value = rowData.id;
                document.getElementById('q-subject').value = rowData.subject;
                document.getElementById('a-options').value = rowData.answers;
                document.getElementById('q-num').value = rowData.question_num;
                document.getElementById('gender-target').value = rowData.gender_target || 'Both';
                
                document.getElementById('q-num').removeAttribute('readonly');

                document.getElementById('form-title').innerText = "Edit Question";
                document.getElementById('save-btn').innerText = "Update Database";
                window.scrollTo(0, 0);
            }

            async function loadQuestions() {
                const tbody = document.getElementById('table-body');
                tbody.innerHTML = '<tr><td colspan="13" style="text-align:center;">Loading...</td></tr>';
                try {
                    const response = await fetch('/api/admin/questions/' + currentCategory);
                    const data = await response.json();
                    if(!response.ok) throw new Error();
                    
                    allQuestionsData = data;
                    
                    if(data.length === 0) { tbody.innerHTML = '<tr><td colspan="13" style="text-align:center;">No questions yet.</td></tr>'; return; }

                    let html = '';
                    data.forEach(row => {
                        let answersText = row.answers || "";
                        let answersArray = answersText.split(',').map(a => a.trim());
                        
                        let badge = '<span class="badge-both">Both</span>';
                        if(row.gender_target === 'Men Only') badge = '<span class="badge-m">Men</span>';
                        if(row.gender_target === 'Women Only') badge = '<span class="badge-w">Women</span>';

                        html += '<tr>';
                        html += '<td style="display:flex; gap:5px; align-items:center;">';
                        html += '<button class="btn-edit" onclick="editQuestion(' + row.id + ')">✏️ Edit</button> ';
                        html += '<button class="btn-delete" onclick="deleteQuestion(' + row.id + ')">🗑️ Del</button>';
                        html += '<input type="number" id="move-cat-' + row.id + '" class="move-input" placeholder="Cat #">';
                        html += '<button class="btn-move" onclick="moveQuestion(' + row.id + ')">Move</button>';
                        html += '</td>';
                        
                        html += '<td>' + badge + '</td>';
                        html += '<td>' + (row.question_num || '') + '</td><td>' + (row.subject || '') + '</td>';
                        
                        for(let i=0; i<9; i++) { html += '<td>' + (answersArray[i] ? answersArray[i] : '') + '</td>'; }
                        html += '</tr>';
                    });
                    tbody.innerHTML = html;
                } catch (err) { 
                    tbody.innerHTML = '<tr><td colspan="13" class="error">Failed to load. There is a hidden character in one of the answers.</td></tr>'; 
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

app.get('/api/admin/category-name/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT name FROM category_names WHERE category_id = $1', [req.params.id]);
        res.json(result.rows[0] || { name: "" });
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

app.post('/api/admin/category-name', async (req, res) => {
    try {
        const { category_id, name } = req.body;
        const check = await pool.query('SELECT id FROM category_names WHERE category_id = $1', [category_id]);
        if(check.rows.length > 0) {
            await pool.query('UPDATE category_names SET name = $1 WHERE category_id = $2', [name, category_id]);
        } else {
            await pool.query('INSERT INTO category_names (category_id, name) VALUES ($1, $2)', [category_id, name]);
        }
        res.status(200).json({ message: "Saved" });
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

app.post('/api/admin/reorder', async (req, res) => {
    try {
        const { from_cat, to_cat } = req.body;
        await pool.query('UPDATE features SET category_id = $1 WHERE category_id = $2', [to_cat, from_cat]);
        await pool.query('UPDATE features SET category_id = $1 WHERE category_id = $2', [from_cat, to_cat]);
        res.status(200).json({ message: "Swapped" });
    } catch (err) { res.status(500).json({ error: "Failed to swap" }); }
});

app.post('/api/admin/move', async (req, res) => {
    try {
        const { id, new_category } = req.body;
        await pool.query('UPDATE features SET category_id = $1 WHERE id = $2', [new_category, id]);
        res.status(200).json({ message: "Moved" });
    } catch (err) { res.status(500).json({ error: "Failed to move" }); }
});

app.get('/api/admin/rules', async (req, res) => {
    try {
        const result = await pool.query('SELECT content FROM platform_rules ORDER BY id ASC LIMIT 1');
        res.json(result.rows[0] || { content: "" });
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

app.post('/api/admin/rules', async (req, res) => {
    try {
        const { content } = req.body;
        const check = await pool.query('SELECT id FROM platform_rules LIMIT 1');
        if(check.rows.length > 0) {
            await pool.query('UPDATE platform_rules SET content = $1, last_updated = CURRENT_TIMESTAMP WHERE id = $2', [content, check.rows[0].id]);
        } else {
            await pool.query('INSERT INTO platform_rules (content) VALUES ($1)', [content]);
        }
        res.status(200).json({ message: "Rules saved" });
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

app.post('/api/admin/category', async (req, res) => {
    try {
        const { category_id, category_name, question_num, subject, answers, gender_target } = req.body;
        await pool.query(
            'INSERT INTO features (user_id, category_id, category_name, question_num, subject, answers, gender_target) VALUES (NULL, $1, $2, $3, $4, $5, $6)',
            [category_id, category_name, question_num, subject, answers, gender_target]
        );
        res.status(201).json({ message: "Saved" });
    } catch (err) { res.status(500).json({ error: "Failed" }); }
});

app.put('/api/admin/category/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_id, category_name, question_num, subject, answers, gender_target } = req.body;
        await pool.query(
            'UPDATE features SET category_id=$1, category_name=$2, question_num=$3, subject=$4, answers=$5, gender_target=$6 WHERE id=$7',
            [category_id, category_name, question_num, subject, answers, gender_target, id]
        );
        res.status(200).json({ message: "Updated" });
    } catch (err) { res.status(500).json({ error: "Failed to update" }); }
});

app.delete('/api/admin/category/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM features WHERE id=$1', [id]);
        res.status(200).json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: "Failed to delete" }); }
});

app.get('/api/admin/questions/:category_id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM features WHERE user_id IS NULL AND category_id = $1 ORDER BY question_num::int ASC', [req.params.category_id]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: "Failed to load" }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log('Server running'); });
