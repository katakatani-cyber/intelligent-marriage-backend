// routes/payments.js — Day 6: PayPal payments for datasheets ($1/$5/$10) and contact unlock ($6)
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

const {
    ApiError,
    CheckoutPaymentIntent,
    Client,
    Environment,
    OrdersController,
    PaymentsController
} = require('@paypal/paypal-server-sdk');

const paypalEnv = process.env.PAYPAL_ENV === 'live' ? Environment.Production : Environment.Sandbox;

const client = new Client({
    clientCredentialsAuthCredentials: {
        oAuthClientId: process.env.PAYPAL_CLIENT_ID,
        oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET
    },
    environment: paypalEnv
});

const ordersController = new OrdersController(client);
const paymentsController = new PaymentsController(client);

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

async function calculateDatasheetPrice(userId) {
    const result = await pool.query(
        `SELECT COUNT(*) as count FROM purchases 
         WHERE buyer_id = $1 AND purchase_type = 'datasheet' 
         AND created_at >= date_trunc('month', CURRENT_TIMESTAMP)`,
        [userId]
    );
    const count = parseInt(result.rows[0].count);
    if (count >= 15) return { allowed: false, message: 'You have reached the 15 purchases per month limit.' };
    if (count < 5) return { allowed: true, amount: '1.00' };
    if (count < 10) return { allowed: true, amount: '5.00' };
    return { allowed: true, amount: '10.00' };
}

router.post('/create-order', authenticateToken, async (req, res) => {
    try {
        const { purchase_type, seller_id } = req.body;
        if (!['datasheet', 'contact'].includes(purchase_type)) {
            return res.status(400).json({ error: 'Invalid purchase type.' });
        }
        if (!seller_id) return res.status(400).json({ error: 'Seller ID required.' });

        let amount;
        if (purchase_type === 'contact') {
            amount = '6.00';
        } else {
            const priceInfo = await calculateDatasheetPrice(req.user.id);
            if (!priceInfo.allowed) return res.status(403).json({ error: priceInfo.message });
            amount = priceInfo.amount;
        }

        const collect = {
            body: {
                intent: CheckoutPaymentIntent.Capture,
                purchaseUnits: [{
                    amount: { currencyCode: 'USD', value: amount },
                    description: purchase_type === 'datasheet'
                        ? 'Intelligent Marriage Datasheet Purchase'
                        : 'Intelligent Marriage Contact Info Unlock'
                }]
            },
            prefer: 'return=minimal'
        };

        const { body } = await ordersController.createOrder(collect);
        const order = JSON.parse(body);

        await pool.query(
            `INSERT INTO purchases (buyer_id, seller_id, purchase_type, amount_paid, payment_provider, paypal_order_id, status)
             VALUES ($1, $2, $3, $4, 'paypal', $5, 'pending')`,
            [req.user.id, seller_id, purchase_type, amount, order.id]
        );

        res.json({ orderID: order.id, amount });
    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ error: 'Failed to create PayPal order.' });
    }
});

router.post('/capture-order/:orderId', authenticateToken, async (req, res) => {
    try {
        const { orderId } = req.params;
        const collect = { id: orderId, prefer: 'return=minimal' };
        const { body } = await paymentsController.captureOrder(collect);
        const capture = JSON.parse(body);

        const purchaseRow = await pool.query(
            `UPDATE purchases SET status = 'completed',
             expires_at = CASE
                WHEN purchase_type = 'datasheet' THEN CURRENT_TIMESTAMP + INTERVAL '90 days'
                WHEN purchase_type = 'contact' THEN NULL
             END
             WHERE paypal_order_id = $1 RETURNING *`,
            [orderId]
        );

        res.json({ message: 'Payment captured successfully!', status: capture.status, purchase: purchaseRow.rows[0] || null });
    } catch (err) {
        console.error('Capture order error:', err);
        res.status(500).json({ error: 'Failed to capture PayPal payment.' });
    }
});

router.get('/my-purchases', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.*, u.virtual_code as seller_code, u.face_photo_url, u.body_photo_url
             FROM purchases p JOIN users u ON u.id = p.seller_id
             WHERE p.buyer_id = $1 AND p.status = 'completed'
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to load purchases.' }); }
});

router.get('/who-bought-me', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.*, u.virtual_code as buyer_code
             FROM purchases p JOIN users u ON u.id = p.buyer_id
             WHERE p.seller_id = $1 AND p.status = 'completed'
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to load buyers.' }); }
});

module.exports = router;
