/**
 * Diagnosis route — receives image + symptoms from the client,
 * forwards to the Spring Boot vision service, saves the result
 * to PostgreSQL, and returns the full diagnosis.
 */
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const pool = require('../db');
const upload = require('../middleware/upload');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const VISION_SERVICE_URL = process.env.VISION_SERVICE_URL || 'http://localhost:8080';
const MEDICAL_DISCLAIMER =
    'This system provides preliminary health information and should not replace professional medical advice. Always consult a qualified healthcare provider for accurate diagnosis and treatment.';

// ----------------------------------------------------------------
// POST /api/diagnose
// ----------------------------------------------------------------
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
    try {
        // Validate that an image was uploaded
        if (!req.file) {
            return res.status(400).json({ error: true, message: 'Please upload a medical image (JPG, PNG, or WebP).' });
        }

        const symptoms = req.body.symptoms || '';

        // ---- Forward image to Spring Boot Vision Service ----
        const formData = new FormData();
        formData.append('image', fs.createReadStream(req.file.path), {
            filename: req.file.filename,
            contentType: req.file.mimetype,
        });
        formData.append('symptoms', symptoms);

        let aiResult;
        try {
            const response = await axios.post(`${VISION_SERVICE_URL}/analyze`, formData, {
                headers: { ...formData.getHeaders() },
                maxContentLength: 15 * 1024 * 1024,
                timeout: 60000, // 60 s — AI calls can be slow
            });
            aiResult = response.data;
        } catch (apiErr) {
            console.error('Vision service error:', apiErr.response?.data || apiErr.message);
            return res.status(502).json({
                error: true,
                message: 'AI analysis service is currently unavailable. Please try again later.',
            });
        }

        // ---- Look up or insert disease in the database ----
        let diseaseId = null;
        if (aiResult.condition && aiResult.condition !== 'Unidentified') {
            const diseaseResult = await pool.query('SELECT id FROM diseases WHERE LOWER(name) = LOWER($1)', [
                aiResult.condition,
            ]);

            if (diseaseResult.rows.length > 0) {
                diseaseId = diseaseResult.rows[0].id;
            } else {
                // Insert new disease discovered by AI
                const insertResult = await pool.query(
                    'INSERT INTO diseases (name, severity, precautions) VALUES ($1, $2, $3) RETURNING id',
                    [aiResult.condition, aiResult.severity || 'mild', aiResult.precautions || []]
                );
                diseaseId = insertResult.rows[0].id;
            }
        }

        // ---- Save diagnosis to history ----
        const imageUrl = `/uploads/${req.file.filename}`;
        const symptomArray = symptoms
            ? symptoms.split(',').map((s) => s.trim()).filter(Boolean)
            : [];

        await pool.query(
            `INSERT INTO diagnosis_history (user_id, disease_id, confidence_score, image_url, symptoms)
       VALUES ($1, $2, $3, $4, $5)`,
            [req.user.id, diseaseId, aiResult.confidence_score, imageUrl, symptomArray]
        );

        // ---- Fetch recommended medicines if disease is known ----
        let medicines = [];
        if (diseaseId) {
            const medResult = await pool.query(
                'SELECT name, dosage, notes FROM medicines WHERE disease_id = $1',
                [diseaseId]
            );
            medicines = medResult.rows;
        }

        // ---- Send response ----
        res.json({
            diagnosis: {
                condition: aiResult.condition,
                confidence_score: aiResult.confidence_score,
                severity: aiResult.severity,
                precautions: aiResult.precautions,
                low_confidence: aiResult.low_confidence,
                medicines,
                image_url: imageUrl,
            },
            disclaimer: MEDICAL_DISCLAIMER,
        });
    } catch (err) {
        console.error('Diagnosis route error:', err);
        res.status(500).json({ error: true, message: 'Diagnosis failed. Please try again.' });
    }
});

module.exports = router;
