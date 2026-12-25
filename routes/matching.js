// routes/matching.js — Day 5: Common Features Percentage Engine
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
// 1. CALCULATE MATCHES FOR THE LOGGED-IN USER
// ==========================================
router.post('/calculate', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        // Get the user's gender
        const meRow = await pool.query('SELECT id, gender FROM users WHERE id = $1', [userId]);
        if (!meRow.rows.length) return res.status(404).json({ error: 'User not found.' });
        const myGender = meRow.rows[0].gender;

        // Get all my answers
        const myAns = await pool.query(
            'SELECT feature_id, selected_option_index FROM user_answers WHERE user_id = $1',
            [userId]
        );
        const myAnswersMap = {};
        myAns.rows.forEach(r => myAnswersMap[r.feature_id] = r.selected_option_index);

        const totalMyAnswers = Object.keys(myAnswersMap).length;
        if (totalMyAnswers === 0) {
            return res.status(400).json({ error: 'You have not answered any questions yet.' });
        }

        // Find all opposite-gender candidates (not locked, not blocked, not me)
        const candidates = await pool.query(
            `SELECT id, gender, virtual_code, country, city, face_photo_url, body_photo_url, datasheet_locked, is_blocked
             FROM users
             WHERE id != $1 AND gender != $2 AND is_blocked = FALSE AND datasheet_locked = FALSE AND passport_status = 'approved'`,
            [userId, myGender]
        );

        let matchCount = 0;

        for (const cand of candidates.rows) {
            // Get candidate's answers
            const candAns = await pool.query(
                'SELECT feature_id, selected_option_index FROM user_answers WHERE user_id = $1',
                [cand.id]
            );

            if (candAns.rows.length === 0) continue; // Skip candidates with no answers

            const candMap = {};
            candAns.rows.forEach(r => candMap[r.feature_id] = r.selected_option_index);

            // Compare common questions
            let comparable = 0;
            let matched = 0;

            for (const fid of Object.keys(myAnswersMap)) {
                if (candMap[fid] !== undefined) {
                    comparable++;
                    if (candMap[fid] === myAnswersMap[fid]) matched++;
                }
            }

            if (comparable === 0) continue;

            const percentage = (matched / comparable) * 100;

            let tier = null;
            if (percentage >= 91) tier = 'excellent';
            else if (percentage >= 75) tier = 'good';
            else if (percentage >= 50) tier = 'average';
            else continue; // below 50% — not shown

            // Save / update match
            await pool.query(
                `INSERT INTO matches (user_a, user_b, common_percentage, tier)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_a, user_b) DO UPDATE SET
                 common_percentage = EXCLUDED.common_percentage,
                 tier = EXCLUDED.tier,
                 calculated_at = CURRENT_TIMESTAMP`,
                [userId, cand.id, percentage.toFixed(2), tier]
            );

            matchCount++;
        }

        res.json({
            message: 'Matches calculated successfully.',
            total_candidates_checked: candidates.rows.length,
            matches_saved: matchCount
        });
    } catch (err) {
        console.error('Matching error:', err);
        res.status(500).json({ error: 'Failed to calculate matches.' });
    }
});

// ==========================================
// 2. GET CANDIDATES BY TIER
// ==========================================
router.get('/candidates/:tier', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const tier = req.params.tier; // 'average' | 'good' | 'excellent'

        if (!['average', 'good', 'excellent'].includes(tier)) {
            return res.status(400).json({ error: 'Invalid tier.' });
        }

        const result = await pool.query(
            `SELECT m.user_b, m.common_percentage, m.tier,
                    u.virtual_code, u.gender, u.country, u.city,
                    u.face_photo_url, u.body_photo_url
             FROM matches m
             JOIN users u ON u.id = m.user_b
             WHERE m.user_a = $1 AND m.tier = $2
             ORDER BY m.common_percentage DESC`,
            [userId, tier]
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load candidates.' });
    }
});

// ==========================================
// 3. GET COUNTS FOR THE 3 TIERS (for homepage/dashboard)
// ==========================================
router.get('/counts', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await pool.query(
            `SELECT tier, COUNT(*) as count
             FROM matches WHERE user_a = $1
             GROUP BY tier`,
            [userId]
        );
        const counts = { average: 0, good: 0, excellent: 0 };
        result.rows.forEach(r => { counts[r.tier] = parseInt(r.count); });
        res.json(counts);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load counts.' });
    }
});

module.exports = router;
