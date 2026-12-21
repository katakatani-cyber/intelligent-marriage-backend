// routes/messages.js — Day 7: Admin ↔ User messages + tick-to-agree + lock/unlock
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
// 1. GET MY MESSAGES (for the User Dashboard Item 5)
// ==========================================
router.get('/my-messages', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        // Get all messages that have been sent (urgent, or normal if marked sent)
        const msgResult = await pool.query(
            `SELECT m.*, 
                    COALESCE(a.agreed, FALSE) as agreed,
                    a.agreed_at
             FROM admin_messages m
             LEFT JOIN message_acknowledgments a
               ON a.message_id = m.id AND a.user_id = $1
             WHERE m.is_sent = TRUE
             ORDER BY m.created_at DESC`,
            [userId]
        );

        res.json(msgResult.rows);
    } catch (err) {
        console.error('my-messages error:', err);
        res.status(500).json({ error: 'Failed to load messages.' });
    }
});

// ==========================================
// 2. AGREE TO A MESSAGE (tick-to-agree)
// ==========================================
router.post('/:id/agree', authenticateToken, async (req, res) => {
    try {
        const messageId = req.params.id;
        const userId = req.user.id;

        // Check message exists
        const msgCheck = await pool.query('SELECT id, priority, message_type FROM admin_messages WHERE id = $1', [messageId]);
        if (msgCheck.rows.length === 0) return res.status(404).json({ error: 'Message not found.' });

        // Insert or update acknowledgment
        await pool.query(
            `INSERT INTO message_acknowledgments (message_id, user_id, agreed, agreed_at)
             VALUES ($1, $2, TRUE, CURRENT_TIMESTAMP)
             ON CONFLICT (message_id, user_id) DO UPDATE SET
             agreed = TRUE, agreed_at = CURRENT_TIMESTAMP`,
            [messageId, userId]
        );

        // Check if the user still has ANY unagreed messages that should lock them
        const pending = await pool.query(
            `SELECT COUNT(*) as count
             FROM admin_messages m
             LEFT JOIN message_acknowledgments a
               ON a.message_id = m.id AND a.user_id = $1
             WHERE m.is_sent = TRUE
               AND (m.priority = 'urgent' OR m.message_type = 'rules')
               AND COALESCE(a.agreed, FALSE) = FALSE`,
            [userId]
        );

        const remaining = parseInt(pending.rows[0].count);

        // If no unagreed urgent/rules messages remain → unlock datasheet
        if (remaining === 0) {
            await pool.query('UPDATE users SET datasheet_locked = FALSE WHERE id = $1', [userId]);
        }

        res.json({
            message: 'Agreement recorded.',
            remaining_unagreed: remaining,
            datasheet_locked: remaining > 0
        });
    } catch (err) {
        console.error('agree error:', err);
        res.status(500).json({ error: 'Failed to record agreement.' });
    }
});

// ==========================================
// 3. PENDING COUNT (for blinking red alert)
// ==========================================
router.get('/pending-count', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const pending = await pool.query(
            `SELECT COUNT(*) as count
             FROM admin_messages m
             LEFT JOIN message_acknowledgments a
               ON a.message_id = m.id AND a.user_id = $1
             WHERE m.is_sent = TRUE
               AND COALESCE(a.agreed, FALSE) = FALSE`,
            [userId]
        );
        res.json({ pending: parseInt(pending.rows[0].count) });
    } catch (err) {
        res.status(500).json({ error: 'Failed to get pending count.' });
    }
});

// ==========================================
// 4. AUTO-LOCK ALL USERS ON ADMIN SEND (helper exported)
// ==========================================
// This function is called from admin message creation to lock all users' datasheets
// when an urgent or rules update is sent.
async function lockAllUsersOnUrgent(message_type, priority) {
    if (priority === 'urgent' || message_type === 'rules') {
        await pool.query('UPDATE users SET datasheet_locked = TRUE');
    }
}

module.exports = router;
module.exports.lockAllUsersOnUrgent = lockAllUsersOnUrgent;
