/**
 * MediVision AI — App Component
 * Handles routing, auth state, and top-level layout.
 */
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import ResultsPage from './pages/ResultsPage';
import HospitalMap from './pages/HospitalMap';
import HistoryPage from './pages/HistoryPage';
import AuthForms from './pages/AuthForms';

function App() {
    const [user, setUser] = useState(null);
    const [diagnosisResult, setDiagnosisResult] = useState(null);

    useEffect(() => {
        // Restore user from localStorage on mount
        const savedUser = localStorage.getItem('medivision_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem('medivision_user');
            }
        }
    }, []);

    const handleLogin = (userData, token) => {
        setUser(userData);
        localStorage.setItem('medivision_user', JSON.stringify(userData));
        localStorage.setItem('medivision_token', token);
    };

    const handleLogout = () => {
        setUser(null);
        setDiagnosisResult(null);
        localStorage.removeItem('medivision_user');
        localStorage.removeItem('medivision_token');
    };

    return (
        <Router>
            <div className="app-wrapper">
                <Navbar user={user} onLogout={handleLogout} />
                <main className="main-content">
                    <Routes>
                        <Route
                            path="/"
                            element={
                                user ? (
                                    <UploadPage onResult={setDiagnosisResult} />
                                ) : (
                                    <Navigate to="/auth" replace />
                                )
                            }
                        />
                        <Route
                            path="/results"
                            element={
                                user ? (
                                    <ResultsPage result={diagnosisResult} />
                                ) : (
                                    <Navigate to="/auth" replace />
                                )
                            }
                        />
                        <Route
                            path="/hospitals"
                            element={user ? <HospitalMap /> : <Navigate to="/auth" replace />}
                        />
                        <Route
                            path="/history"
                            element={
                                user ? <HistoryPage userId={user.id} /> : <Navigate to="/auth" replace />
                            }
                        />
                        <Route
                            path="/auth"
                            element={
                                user ? <Navigate to="/" replace /> : <AuthForms onLogin={handleLogin} />
                            }
                        />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

/** Navigation bar with active link highlighting */
function Navbar({ user, onLogout }) {
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <span className="logo-icon">🩺</span>
                MediVision AI
            </Link>
            <div className="navbar-links">
                {user ? (
                    <>
                        <Link to="/" className={isActive('/')}>Diagnose</Link>
                        <Link to="/hospitals" className={isActive('/hospitals')}>Hospitals</Link>
                        <Link to="/history" className={isActive('/history')}>History</Link>
                        <button onClick={onLogout}>Logout</button>
                    </>
                ) : (
                    <Link to="/auth" className={isActive('/auth')}>Sign In</Link>
                )}
            </div>
        </nav>
    );
}

// Wrap the Navbar usage: Router must be parent.
// Since Navbar uses useLocation, it must be inside Router.
// We achieve this by having Navbar inside Router in the App component above.

export default App;
