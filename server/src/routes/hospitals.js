/**
 * Hospital routes — find nearby hospitals sorted by distance.
 */
const express = require('express');
const { query, validationResult } = require('express-validator');
const pool = require('../db');

const router = express.Router();

/**
 * GET /api/hospitals?lat=12.97&lng=77.59&radius=25
 *
 * Uses the Haversine formula inside PostgreSQL to compute distance
 * and returns hospitals sorted from nearest to farthest.
 */
router.get(
    '/',
    [
        query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
        query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
        query('radius').optional().isFloat({ min: 1, max: 500 }).withMessage('Radius must be 1–500 km'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: true, messages: errors.array().map((e) => e.msg) });
        }

        const lat = parseFloat(req.query.lat);
        const lng = parseFloat(req.query.lng);
        const radius = parseFloat(req.query.radius) || 50; // default 50 km

        try {
            const result = await pool.query(
                `SELECT id, name, phone, latitude, longitude, address,
                (6371 * acos(
                    cos(radians($1)) * cos(radians(latitude)) *
                    cos(radians(longitude) - radians($2)) +
                    sin(radians($1)) * sin(radians(latitude))
                )) AS distance_km
         FROM hospitals
         WHERE (6371 * acos(
                    cos(radians($1)) * cos(radians(latitude)) *
                    cos(radians(longitude) - radians($2)) +
                    sin(radians($1)) * sin(radians(latitude))
                )) <= $3
         ORDER BY distance_km ASC`,
                [lat, lng, radius]
            );

            res.json({ hospitals: result.rows });
        } catch (err) {
            console.error('Hospital query error:', err);
            res.status(500).json({ error: true, message: 'Failed to fetch hospitals.' });
        }
    }
);

module.exports = router;
