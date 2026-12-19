// routes/forms.js — Day 4: Features-form answers, M/W visibility, Cat 8 music
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided.' });
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
}

// ==========================================
// 1. GET ALL QUESTIONS FOR THE FORM (with M/W visibility)
// ==========================================
router.get('/questions', authenticateToken, async (req, res) => {
    try {
        const gender = req.user.gender; // 'male' or 'female'
        const result = await pool.query(
            'SELECT id, category_id, question_num, subject, answers, gender_target FROM features WHERE user_id IS NULL ORDER BY category_id ASC, question_num::int ASC'
        );

        const questions = result.rows.map(q => {
            let visible = true;
            if (q.gender_target === 'Men Only' && gender !== 'male') visible = false;
            if (q.gender_target === 'Women Only' && gender !== 'female') visible = false;
            return { ...q, visible };
        });

        // Also get category names
        const namesResult = await pool.query('SELECT category_id, name FROM category_names ORDER BY category_id ASC');
        const categoryNames = {};
        namesResult.rows.forEach(r => categoryNames[r.category_id] = r.name);

        res.json({ questions, categoryNames });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load questions.' });
    }
});

// ==========================================
// 2. GET USER'S SAVED ANSWERS
// ==========================================
router.get('/my-answers', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT feature_id, selected_option, selected_option_index FROM user_answers WHERE user_id = $1',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load answers.' });
    }
});

// ==========================================
// 3. SAVE ANSWERS (bulk)
// ==========================================
router.post('/save-answers', authenticateToken, async (req, res) => {
    try {
        const { answers } = req.body; // [{feature_id, category_id, question_num, selected_option, selected_option_index}]
        if (!Array.isArray(answers)) return res.status(400).json({ error: 'answers must be an array.' });

        // First check if user's datasheet is locked by an unagreed admin message
        const userRow = await pool.query('SELECT datasheet_locked FROM users WHERE id = $1', [req.user.id]);
        if (userRow.rows[0]?.datasheet_locked) {
            return res.status(403).json({ error: 'Your datasheet is locked until you agree to the latest Admin updates.' });
        }

        // Upsert each answer
        for (const a of answers) {
            await pool.query(
                `INSERT INTO user_answers (user_id, feature_id, category_id, question_num, selected_option, selected_option_index)
                 VALUES ($1,$2,$3,$4,$5,$6)
                 ON CONFLICT (user_id, feature_id) DO UPDATE SET
                 selected_option = EXCLUDED.selected_option,
                 selected_option_index = EXCLUDED.selected_option_index,
                 answered_at = CURRENT_TIMESTAMP`,
                [req.user.id, a.feature_id, a.category_id, a.question_num, a.selected_option, a.selected_option_index]
            );
        }

        res.json({ message: 'Answers saved successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save answers.' });
    }
});

module.exports = router;
