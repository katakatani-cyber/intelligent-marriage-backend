// routes/users.js — Users: Signup, Login, Profile, Upload photo, Agree rules
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

// ==========================================
// HELPER: Generate Virtual Code (10 digits)
// ==========================================
function generateVirtualCode() {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

// ==========================================
// 1. REGISTER (Sign Up)
// ==========================================
router.post('/register', async (req, res) => {
    try {
        const {
            email, password, gender,
            full_name, family_name, date_of_birth,
            country, city, language, mobile, whatsapp
        } = req.body;

        if (!email || !password || !gender) {
            return res.status(400).json({ error: 'Email, password, and gender are required.' });
        }

        if (gender !== 'male' && gender !== 'female') {
            return res.status(400).json({ error: 'Gender must be male or female.' });
        }

        // Age check (18+)
        if (date_of_birth) {
            const dob = new Date(date_of_birth);
            const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
            if (age < 18) {
                return res.status(400).json({ error: 'You must be 18 or older to sign up.' });
            }
        }

        // Check email
        const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (emailCheck.rows.length > 0) {
            return res.status(400).json({ error: 'Email already registered.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Unique virtual code
        let virtualCode;
        let isUnique = false;
        while (!isUnique) {
            virtualCode = generateVirtualCode();
            const check = await pool.query('SELECT id FROM users WHERE virtual_code = $1', [virtualCode]);
            if (check.rows.length === 0) isUnique = true;
        }

        // Insert user (date_of_birth may be null)
        const newUser = await pool.query(
            `INSERT INTO users 
            (email, password, gender, full_name, family_name, date_of_birth, country, city, virtual_code, mobile, whatsapp, language, is_age_verified)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING id, email, gender, virtual_code, full_name, family_name`,
            [email, hashedPassword, gender, full_name, family_name, date_of_birth || null, country, city, virtualCode, mobile, whatsapp, language || null, true]
        );

        res.status(201).json({
            message: 'Registration successful! Please fill out the feature-form after logging in.',
            user: newUser.rows[0]
        });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// ==========================================
// 2. LOGIN
// ==========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required.' });
        }

        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials.' });
        }

        if (user.rows[0].is_blocked) {
            return res.status(403).json({ error: 'Your account is blocked. Contact admin.' });
        }

        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            { id: user.rows[0].id, gender: user.rows[0].gender, virtual_code: user.rows[0].virtual_code },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.rows[0].id,
                email: user.rows[0].email,
                gender: user.rows[0].gender,
                virtual_code: user.rows[0].virtual_code,
                full_name: user.rows[0].full_name,
                family_name: user.rows[0].family_name,
                country: user.rows[0].country,
                city: user.rows[0].city,
                datasheet_locked: user.rows[0].datasheet_locked
            }
        });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// ==========================================
// 3. AUTH MIDDLEWARE
// ==========================================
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
// 4. GET PROFILE
// ==========================================
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, email, gender, virtual_code, full_name, family_name, date_of_birth, 
                    country, city, language, mobile, whatsapp, face_photo_url, body_photo_url, passport_url,
                    is_blocked, datasheet_locked, rules_agreed, photos_updated_at, created_at
             FROM users WHERE id = $1`,
            [req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'User not found.' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Failed to load profile.' });
    }
});

// ==========================================
// 5. UPDATE PROFILE
// ==========================================
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { full_name, family_name, country, city, mobile, whatsapp, language } = req.body;
        await pool.query(
            `UPDATE users SET full_name=$1, family_name=$2, country=$3, city=$4, mobile=$5, whatsapp=$6, language=$7 
             WHERE id=$8`,
            [full_name, family_name, country, city, mobile, whatsapp, language || null, req.user.id]
        );
        res.json({ message: 'Profile updated.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Failed to update profile.' });
    }
});

// ==========================================
// 6. UPLOAD PHOTO URLS (passport / face / body)
// ==========================================
router.post('/upload-photo', authenticateToken, async (req, res) => {
    try {
        const { photo_type, photo_url } = req.body;
        if (!['passport', 'face', 'body'].includes(photo_type)) {
            return res.status(400).json({ error: 'Invalid photo type.' });
        }

        const columnMap = {
            passport: 'passport_url',
            face: 'face_photo_url',
            body: 'body_photo_url'
        };
        const column = columnMap[photo_type];

        if (photo_type === 'face' || photo_type === 'body') {
            await pool.query(`UPDATE users SET ${column} = $1, photos_updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [photo_url, req.user.id]);
        } else {
            await pool.query(`UPDATE users SET ${column} = $1 WHERE id = $2`, [photo_url, req.user.id]);
        }
        res.json({ message: `${photo_type} photo updated.` });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Failed to save photo.' });
    }
});

// ==========================================
// 7. GET PASSPORT IMAGE (for Admin verification)
// ==========================================
router.get('/passport/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const result = await pool.query('SELECT passport_url FROM users WHERE id = $1', [userId]);
        if (result.rows.length === 0 || !result.rows[0].passport_url) {
            return res.status(404).json({ error: 'Passport not found.' });
        }

        const url = result.rows[0].passport_url;

        if (url.startsWith('data:image/')) {
            const matches = url.match(/^data:image\/([a-zA-Z]+);base64,(.+)$/);
            if (matches) {
                const mime = 'image/' + matches[1];
                const buffer = Buffer.from(matches[2], 'base64');
                res.setHeader('Content-Type', mime);
                return res.send(buffer);
            }
        }

        res.redirect(url);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load passport.' });
    }
});

// ==========================================
// 8. AGREE TO RULES (save agreement for this user)
// ==========================================
router.post('/agree-rules', authenticateToken, async (req, res) => {
    try {
        await pool.query('UPDATE users SET rules_agreed = TRUE WHERE id = $1', [req.user.id]);
        res.json({ message: 'Rules agreement saved.', rules_agreed: true });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Failed to save rules agreement.' });
    }
});

module.exports = router;
