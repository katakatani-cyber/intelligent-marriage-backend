// routes/admin_users.js — Day 10: Admin user management (Passport verification + Free access)
const express = require('express');
const router = express.Router();
const pool = require('../db');
require('dotenv').config();

// Simple admin guard: check ADMIN_PASSWORD header (x-admin-password)
function adminGuard(req, res, next) {
    const pwd = req.headers['x-admin-password'];
    if (pwd !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Admin auth required.' });
    }
    next();
}

// ==========================================
// 1. LIST ALL USERS (for Free Access + general view)
// ==========================================
router.get('/users', adminGuard, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, email, gender, virtual_code, full_name, family_name, country, city,
                    free_access, passport_status, is_age_verified, is_blocked, datasheet_locked, created_at
             FROM users ORDER BY id DESC`
        );
        const freeCount = result.rows.filter(u => u.free_access).length;
        res.json({ users: result.rows, free_access_count: freeCount, free_access_limit: 10 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load users.' });
    }
});

// ==========================================
// 2. TOGGLE FREE ACCESS (max 10)
// ==========================================
router.post('/users/:id/free-access', adminGuard, async (req, res) => {
    try {
        const { id } = req.params;
        const { enable } = req.body; // true or false

        if (enable) {
            // Count existing free access users
            const countRes = await pool.query('SELECT COUNT(*) as count FROM users WHERE free_access = TRUE');
            const current = parseInt(countRes.rows[0].count);
            if (current >= 10) {
                return res.status(403).json({ error: 'Limit of 10 free-access users reached.' });
            }
        }

        await pool.query('UPDATE users SET free_access = $1 WHERE id = $2', [!!enable, id]);
        res.json({ message: enable ? 'Free access granted' : 'Free access revoked' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update free access.' });
    }
});

// ==========================================
// 3. LIST USERS PENDING PASSPORT VERIFICATION
// ==========================================
router.get('/passports', adminGuard, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, email, gender, virtual_code, full_name, family_name, date_of_birth,
                    country, city, passport_url, passport_status, is_age_verified
             FROM users WHERE passport_url IS NOT NULL
             ORDER BY id DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load passports.' });
    }
});

// ==========================================
// 4. APPROVE / REJECT PASSPORT
// ==========================================
router.post('/passports/:id/review', adminGuard, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'approved' | 'rejected'

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status.' });
        }

        if (status === 'approved') {
            await pool.query(
                `UPDATE users SET passport_status = 'approved', is_age_verified = TRUE WHERE id = $1`,
                [id]
            );
        } else {
            await pool.query(
                `UPDATE users SET passport_status = 'rejected', is_age_verified = FALSE WHERE id = $1`,
                [id]
            );
        }
        res.json({ message: 'Passport reviewed: ' + status });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to review passport.' });
    }
});

module.exports = router;
