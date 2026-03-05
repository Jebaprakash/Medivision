/**
 * MediVision AI — Hospital Map Page
 *
 * Uses Leaflet (OpenStreetMap) to display nearby hospitals.
 * Requests the user's geolocation and fetches hospitals from the API.
 */
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { fetchHospitals } from '../services/api';

// Fix Leaflet default marker icon issue in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom hospital marker (teal)
const hospitalIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

// User location marker (red)
const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

/** Helper component to recenter the map when position changes */
function RecenterMap({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) {
            map.setView([lat, lng], 11);
        }
    }, [lat, lng, map]);
    return null;
}

export default function HospitalMap() {
    const [position, setPosition] = useState({ lat: 13.0827, lng: 80.2707 }); // Default: Chennai
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [radius, setRadius] = useState(50);

    // Request geolocation on mount
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                },
                () => {
                    console.warn('Geolocation denied, using default location.');
                }
            );
        }
    }, []);

    // Fetch hospitals when position or radius changes
    useEffect(() => {
        const loadHospitals = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetchHospitals(position.lat, position.lng, radius);
                setHospitals(res.data.hospitals || []);
            } catch (err) {
                setError('Failed to load hospitals. Please try again.');
                console.error('Hospital fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        loadHospitals();
    }, [position.lat, position.lng, radius]);

    return (
        <div>
            {/* Header */}
            <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
                    🏥 Nearby Hospitals
                </h1>
                <p>Find healthcare facilities near your location</p>
            </div>

            {/* Radius control */}
            <div className="card" style={{ marginBottom: '1rem', padding: '1rem 1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Search Radius:</label>
                    <select
                        className="form-input"
                        style={{ width: 'auto', minWidth: 120 }}
                        value={radius}
                        onChange={(e) => setRadius(Number(e.target.value))}
                    >
                        <option value={10}>10 km</option>
                        <option value={25}>25 km</option>
                        <option value={50}>50 km</option>
                        <option value={100}>100 km</option>
                        <option value={250}>250 km</option>
                        <option value={500}>500 km</option>
                    </select>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        📍 {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
                    </span>
                    {!loading && (
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            — {hospitals.length} hospital{hospitals.length !== 1 ? 's' : ''} found
                        </span>
                    )}
                </div>
            </div>

            {error && (
                <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                    <span className="alert-icon">⚠️</span>
                    <span>{error}</span>
                </div>
            )}

            {/* Map */}
            <div className="map-wrapper">
                <MapContainer
                    center={[position.lat, position.lng]}
                    zoom={11}
                    scrollWheelZoom={true}
                    style={{ height: '450px', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <RecenterMap lat={position.lat} lng={position.lng} />

                    {/* User marker */}
                    <Marker position={[position.lat, position.lng]} icon={userIcon}>
                        <Popup>
                            <strong>📍 Your Location</strong>
                        </Popup>
                    </Marker>

                    {/* Hospital markers */}
                    {hospitals.map((h) => (
                        <Marker key={h.id} position={[h.latitude, h.longitude]} icon={hospitalIcon}>
                            <Popup>
                                <div style={{ minWidth: 180 }}>
                                    <strong style={{ fontSize: '0.95rem' }}>{h.name}</strong>
                                    {h.phone && <p style={{ margin: '4px 0 2px', fontSize: '0.85rem' }}>📞 {h.phone}</p>}
                                    {h.address && <p style={{ margin: '2px 0', fontSize: '0.8rem', color: '#666' }}>{h.address}</p>}
                                    <p style={{ margin: '4px 0 0', fontSize: '0.8rem', fontWeight: 600, color: '#0369A1' }}>
                                        📏 {parseFloat(h.distance_km).toFixed(1)} km away
                                    </p>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            {/* Hospital Info Panel */}
            {loading ? (
                <div className="spinner-overlay">
                    <div className="spinner"></div>
                    <p className="spinner-text">Loading hospitals…</p>
                </div>
            ) : (
                <div className="hospital-panel">
                    {hospitals.map((h) => (
                        <div key={h.id} className="hospital-card">
                            <h4>🏥 {h.name}</h4>
                            {h.address && <p>📍 {h.address}</p>}
                            {h.phone && <p>📞 {h.phone}</p>}
                            <span className="distance">
                                📏 {parseFloat(h.distance_km).toFixed(1)} km
                            </span>
                        </div>
                    ))}
                    {hospitals.length === 0 && (
                        <div className="card" style={{ textAlign: 'center', padding: '2rem', gridColumn: '1 / -1' }}>
                            <p style={{ color: 'var(--text-muted)' }}>
                                No hospitals found within {radius} km. Try increasing the search radius.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
