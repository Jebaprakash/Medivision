/**
 * MediVision AI — Results Page
 *
 * Displays the AI diagnosis results including condition name,
 * confidence bar, severity badge, medicines, precautions,
 * and appropriate warnings.
 */
import React from 'react';
import { Link } from 'react-router-dom';

export default function ResultsPage({ result }) {
    if (!result || !result.diagnosis) {
        return (
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                <h2 style={{ marginBottom: '0.5rem' }}>No Diagnosis Results</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Please upload a medical image first to receive AI analysis.
                </p>
                <Link to="/" className="btn btn-primary">
                    ← Go to Upload
                </Link>
            </div>
        );
    }

    const { diagnosis, disclaimer } = result;
    const {
        condition,
        confidence_score,
        severity,
        precautions,
        low_confidence,
        medicines,
        image_url,
    } = diagnosis;

    const confidencePercent = Math.round(confidence_score * 100);

    // Color for severity badge
    const severityClass = {
        mild: 'badge-mild',
        moderate: 'badge-moderate',
        severe: 'badge-severe',
    }[severity] || 'badge-mild';

    return (
        <div>
            {/* Page Header */}
            <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
                    📊 Diagnosis Results
                </h1>
                <p>AI-powered analysis of your medical image</p>
            </div>

            {/* Low Confidence Warning */}
            {low_confidence && (
                <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
                    <span className="alert-icon">🚨</span>
                    <div>
                        <strong>Low Confidence Detection</strong>
                        <p style={{ marginTop: '0.25rem' }}>
                            Unable to detect the condition accurately. Please consult a doctor for proper diagnosis and treatment.
                        </p>
                    </div>
                </div>
            )}

            {/* Moderate/Severe Consultation Warning */}
            {(severity === 'moderate' || severity === 'severe') && !low_confidence && (
                <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
                    <span className="alert-icon">👨‍⚕️</span>
                    <div>
                        <strong>Doctor Consultation Recommended</strong>
                        <p style={{ marginTop: '0.25rem' }}>
                            The detected condition has <strong>{severity}</strong> severity. We strongly recommend consulting a healthcare professional for proper treatment.
                        </p>
                    </div>
                </div>
            )}

            {/* Main Result Card */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '2rem', flexWrap: 'wrap' }}>
                    {/* Image Preview */}
                    {image_url && (
                        <div style={{ flexShrink: 0 }}>
                            <img
                                src={image_url}
                                alt="Analysed medical image"
                                style={{
                                    width: 180,
                                    height: 180,
                                    objectFit: 'cover',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border)',
                                }}
                            />
                        </div>
                    )}

                    {/* Condition & Confidence */}
                    <div style={{ flex: 1, minWidth: 250 }}>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                            {condition}
                        </h2>
                        <span className={`badge ${severityClass}`}>{severity}</span>

                        {/* Confidence Bar */}
                        <div className="confidence-bar-container" style={{ marginTop: '1.25rem' }}>
                            <div className="confidence-bar-label">
                                <span>AI Confidence</span>
                                <span>{confidencePercent}%</span>
                            </div>
                            <div className="confidence-bar">
                                <div
                                    className="confidence-bar-fill"
                                    style={{ width: `${confidencePercent}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Grid */}
            <div className="result-grid">
                {/* Medicines */}
                <div className="card">
                    <div className="card-header">
                        <h2>💊 Recommended Medicines</h2>
                    </div>
                    {medicines && medicines.length > 0 ? (
                        <ul className="medicine-list">
                            {medicines.map((med, i) => (
                                <li key={i} className="medicine-item">
                                    <h4>{med.name}</h4>
                                    {med.dosage && <p>📏 {med.dosage}</p>}
                                    {med.notes && <p>📝 {med.notes}</p>}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            No specific medicine recommendations available. Please consult a doctor.
                        </p>
                    )}
                </div>

                {/* Precautions */}
                <div className="card">
                    <div className="card-header">
                        <h2>🛡️ Precautions</h2>
                    </div>
                    {precautions && precautions.length > 0 ? (
                        <ul className="precaution-list">
                            {precautions.map((p, i) => (
                                <li key={i} className="precaution-item">{p}</li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            No specific precautions listed.
                        </p>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                <Link to="/hospitals" className="btn btn-primary">
                    🏥 Find Nearby Hospitals
                </Link>
                <Link to="/" className="btn btn-secondary">
                    🔬 New Analysis
                </Link>
            </div>

            {/* Disclaimer */}
            <div className="disclaimer-banner">
                <span>ℹ️</span>
                {disclaimer || 'This system provides preliminary health information and should not replace professional medical advice.'}
            </div>
        </div>
    );
}
