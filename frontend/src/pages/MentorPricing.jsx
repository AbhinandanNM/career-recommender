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
            <div className="mentor-header">
                <h1>💰 Manage Your Pricing</h1>
                <p>Set your rates for mentorship sessions</p>
            </div>

            <div className="glass-card pricing-card">
                <form onSubmit={handleUpdate}>
                    <div className="grid grid-3">
                        <div className="form-group">
                            <label htmlFor="priceSingle">Single Session (₹)</label>
                            <input type="number" id="priceSingle" className="form-control" placeholder="e.g., 499" />
                            <small style={{ color: '#aaa' }}>30-minute 1:1 mentorship call</small>
                        </div>
                        <div className="form-group">
                            <label htmlFor="priceMonthly">Monthly Plan (₹)</label>
                            <input type="number" id="priceMonthly" className="form-control" placeholder="e.g., 1999" />
                            <small style={{ color: '#aaa' }}>4 sessions + chat support</small>
                        </div>
                        <div className="form-group">
                            <label htmlFor="pricePackage">Placement Package (₹)</label>
                            <input type="number" id="pricePackage" className="form-control" placeholder="e.g., 4999" />
                            <small style={{ color: '#aaa' }}>End-to-end placement preparation</small>
                        </div>
                    </div>

                    <div style={{ marginTop: '30px', textAlign: 'center' }}>
                        <button type="submit" className="btn btn-primary btn-large">Update Pricing</button>
                        <button type="button" className="btn btn-secondary"
                            onClick={() => navigate('/mentor-profile')}>
                            Back to Profile
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MentorPricing;
