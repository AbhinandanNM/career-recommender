import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import CreateAchievement from '../components/CreateAchievement';
import ProfessionalFeed from '../components/ProfessionalFeed';
import MentorDiscovery from '../components/MentorDiscovery';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [incompleteProfile, setIncompleteProfile] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'student') return;

        const loadData = async () => {
            try {
                const profileRes = await API.getStudentProfile(user.id);
                if (profileRes.success && profileRes.profile) {
                    setProfile(profileRes.profile);
                    const p = profileRes.profile;
                    if (!p.degree || !p.cgpa || !p.skills || p.skills.length === 0) {
                        setIncompleteProfile(true);
                    } else {
                        const recRes = await API.getAIRecommendations();
                        if (recRes.success) {
                            setRecommendations(recRes.recommendations);
                        }
                    }
                } else {
                    setIncompleteProfile(true);
                }
            } catch (error) {
                console.error("Dashboard error:", error);
                setIncompleteProfile(true);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user]);

    if (loading) return <div className="loader">Loading Dashboard...</div>;

    const topRec = recommendations.length > 0 ? recommendations[0] : null;

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="container">
                <header className="dashboard-header" style={{ margin: '40px 0' }}>
                    <h1>Welcome, {user.name}</h1>
                    <p className="text-muted">Your career journey at a glance.</p>
                </header>

                <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                    <div className="main-content">
                        {incompleteProfile && (
                            <div className="alert-box glass-panel" style={{ padding: '24px', marginBottom: '32px', background: 'rgba(235, 166, 35, 0.1)', border: '1px solid #EBA623' }}>
                                <h3 style={{ color: '#EBA623' }}>Profile Incomplete</h3>
                                <p>Please complete your profile details to receive personalized career recommendations.</p>
                                <button className="btn-primary" onClick={() => navigate('/student-profile')} style={{ marginTop: '16px' }}>Complete Profile</button>
                            </div>
                        )}

                        <section className="recommendation-hero glass-panel" style={{ padding: '32px', marginBottom: '40px' }}>
                            <h2>Top Career Match</h2>
                            {topRec ? (
                                <div style={{ marginTop: '24px' }}>
                                    <div className="match-score" style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 'bold' }}>{topRec.matchScore}% Match Score</div>
                                    <h3 style={{ fontSize: '2.5rem', margin: '16px 0' }}>{topRec.roleName}</h3>
                                    <p className="text-muted" style={{ fontSize: '1.1rem', marginBottom: '24px' }}>{topRec.description}</p>
                                    <button className="btn-primary" onClick={() => navigate('/ai-results')}>View Detailed Roadmap</button>
                                </div>
                            ) : (
                                <p className="text-muted" style={{ marginTop: '20px' }}>No recommendations yet. Make sure your profile is updated.</p>
                            )}
                        </section>

                        <section className="achievement-sharing">
                            <h2 style={{ marginBottom: '24px' }}>Share Achievement</h2>
                            <CreateAchievement onPostCreated={() => window.location.reload()} />
                        </section>
                    </div>

                    <div className="sidebar">
                        <section className="mentor-discovery-section" style={{ marginBottom: '40px' }}>
                            <MentorDiscovery />
                        </section>

                        <section className="active-feed">
                            <h2 style={{ marginBottom: '24px' }}>Global Feed</h2>
                            <ProfessionalFeed />
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
