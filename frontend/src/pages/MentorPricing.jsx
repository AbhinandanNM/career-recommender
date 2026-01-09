import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MentorProfile.css'; // Reusing mentor styles

const MentorPricing = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleUpdate = (e) => {
        e.preventDefault();
        alert("Please update your pricing in the main Profile section to ensure all details are saved correctly.");
        navigate('/mentor-profile');
    };

    if (!user || user.role !== 'mentor') return null;

    return (
        <div className="container">
            <button className="logout-btn-mentor" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
            <div className="mentor-header glass-panel">
                <h1>Monetization Strategy</h1>
                <p style={{ color: 'var(--text-muted)' }}>Configure your professional service metrics</p>
            </div>

            <div className="glass-panel" style={{ padding: '48px' }}>
                <form onSubmit={handleUpdate}>
                    <div className="grid grid-3">
                        <div className="form-group">
                            <label htmlFor="priceSingle">Single Session (₹)</label>
                            <input type="number" id="priceSingle" className="form-control" placeholder="e.g., 499" />
                            <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '8px' }}>Institutional 1:1 Research Call</small>
                        </div>
                        <div className="form-group">
                            <label htmlFor="priceMonthly">Strategic Monthly Plan (₹)</label>
                            <input type="number" id="priceMonthly" className="form-control" placeholder="e.g., 1999" />
                            <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '8px' }}>Recursive Support + Analysis</small>
                        </div>
                        <div className="form-group">
                            <label htmlFor="pricePackage">Placement Acceleration (₹)</label>
                            <input type="number" id="pricePackage" className="form-control" placeholder="e.g., 4999" />
                            <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '8px' }}>Comprehensive Roadmap Execution</small>
                        </div>
                    </div>

                    <div style={{ marginTop: '48px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '16px' }}>
                        <button type="submit" className="btn-primary">Update Parameters</button>
                        <button type="button" className="btn-secondary"
                            onClick={() => navigate('/mentor-profile')}>
                            Return to Profile
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MentorPricing;
