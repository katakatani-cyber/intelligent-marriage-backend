// routes/filters.js — Day 11: Language / Country / City filters
const express = require('express');
const router = express.Router();
const pool = require('../db');
require('dotenv').config();

// ==========================================
// 1. LIST OF LANGUAGES (world's main languages)
// ==========================================
router.get('/languages', (req, res) => {
    res.json([
        'English', 'Persian (Farsi)', 'Arabic', 'French', 'Spanish', 'German',
        'Italian', 'Russian', 'Chinese (Mandarin)', 'Japanese', 'Korean',
        'Turkish', 'Hindi', 'Urdu', 'Portuguese', 'Dutch', 'Swedish',
        'Norwegian', 'Danish', 'Greek', 'Hebrew', 'Polish', 'Czech',
        'Romanian', 'Hungarian', 'Thai', 'Vietnamese', 'Indonesian',
        'Malay', 'Bengali', 'Tamil', 'Kurdish', 'Azerbaijani', 'Armenian',
        'Georgian', 'Ukrainian', 'Bulgarian', 'Serbian', 'Croatian',
        'Other'
    ]);
});

// ==========================================
// 2. LIST OF COUNTRIES (you can expand later)
// ==========================================
router.get('/countries', (req, res) => {
    res.json([
        'Iran', 'United Arab Emirates', 'Turkey', 'Germany', 'France',
        'Italy', 'Spain', 'United Kingdom', 'United States', 'Canada',
        'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Switzerland',
        'Austria', 'Belgium', 'Russia', 'China', 'Japan', 'South Korea',
        'India', 'Pakistan', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman',
        'Bahrain', 'Iraq', 'Jordan', 'Lebanon', 'Egypt', 'Morocco',
        'Australia', 'New Zealand', 'Brazil', 'Argentina', 'Mexico',
        'Other'
    ]);
}); // ==========================================
// 4. CITIES FOR A GIVEN COUNTRY (from real users)
// ==========================================
router.get('/cities', async (req, res) => {
    try {
        const { country } = req.query;
        if (!country) return res.json([]);

        const result = await pool.query(
            `SELECT DISTINCT city FROM users
             WHERE country = $1 AND city IS NOT NULL AND city != ''
             AND passport_status = 'approved'
             ORDER BY city ASC`,
            [country]
        );
        res.json(result.rows.map(r => r.city));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load cities.' });
    }
});

// ==========================================
// 3. FILTER CANDIDATES by language/country/city
//    (also respects verified + not locked)
// ==========================================
router.get('/candidates', async (req, res) => {
    try {
        const { language, country, city } = req.query;

        let sql = `SELECT id, virtual_code, gender, country, city, language,
                          face_photo_url, body_photo_url, created_at
                   FROM users
                   WHERE passport_status = 'approved'
                     AND is_blocked = FALSE
                     AND datasheet_locked = FALSE`;
        const params = [];

        if (language) { params.push(language); sql += ` AND language = $${params.length}`; }
        if (country)  { params.push(country);  sql += ` AND country = $${params.length}`; }
        if (city)     { params.push(city);     sql += ` AND city = $${params.length}`; }

        sql += ' ORDER BY id DESC LIMIT 50';

        const result = await pool.query(sql, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to filter candidates.' });
    }
});

module.exports = router;
