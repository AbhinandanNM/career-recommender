import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import VideoBackground from '../components/VideoBackground';
import './Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [incompleteProfile, setIncompleteProfile] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'student') {
            return;
        }

        const loadData = async () => {
            try {
                // Load Profile
                const profileRes = await API.getStudentProfile(user.id);
                if (profileRes.success && profileRes.profile) {
                    setProfile(profileRes.profile);
                    // Check completion
                    if (!profileRes.profile.degree || !profileRes.profile.cgpa || !profileRes.profile.skills) {
                        setIncompleteProfile(true);
                    } else {
                        // Load Recommendations
                        try {
                            const recRes = await API.getAIRecommendations();
                            if (recRes.success && recRes.recommendations) {
                                setRecommendations(recRes.recommendations);
                            }
                        } catch (e) {
                            console.error("Rec error", e);
                        }
                    }
                } else {
                    setIncompleteProfile(true);
                }
            } catch (error) {
                console.error("Dashboard load error", error);
                setIncompleteProfile(true); // Assuming error means no profile
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user, navigate]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleGenerateRecommendations = async () => {
        navigate('/ai-results');
    };

    if (!user || user.role !== 'student') {
        return null;
    }

    if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>Loading dashboard...</div>;

    const topRec = recommendations.length > 0 ? recommendations[0] : null;

    return (
        <>
            <VideoBackground />
            <div className="container">
                <div className="dashboard-header">
                    <div className="welcome-section">
                        <div>
                            <h1>Welcome back!</h1>
                            <p style={{ fontSize: '18px', opacity: 0.9 }}>{user.email}</p>
                        </div>
                        <button className="logout-btn" onClick={handleLogout}>Logout</button>
                    </div>
                </div>

                {incompleteProfile && (
                    <div className="profile-incomplete glass-card">
                        <strong>⚠️ Complete Your Profile</strong>
                        <p>Please complete your profile to get personalized career recommendations.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/student-profile')}>
                            Complete Profile
                        </button>
                    </div>
                )}

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-value">{profile?.degree || '-'}</div>
                        <div className="stat-label">Current Degree</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{profile?.graduation_year || '-'}</div>
                        <div className="stat-label">Graduation Year</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{profile?.interests ? profile.interests.split(',')[0] : '-'}</div>
                        <div className="stat-label">Dream Job / Interest</div>
                    </div>
                </div>

                <div className="card glass-card">
                    <h2>🎯 Your Career Recommendation</h2>
                    <div id="recommendationText">
                        {incompleteProfile ? (
                            <p style={{ color: '#aaa' }}>Complete your profile to get recommendations</p>
                        ) : topRec ? (
                            <div className="recommendation-card">
                                <span className="match-badge" style={{ background: topRec.fitnessTag?.color || '#28a745' }}>
                                    {topRec.matchScore}% Match - {topRec.fitnessTag?.label || 'Match'}
                                </span>
                                <h3 style={{ margin: '15px 0' }}>{topRec.roleName}</h3>
                                <p style={{ color: '#ddd', marginBottom: '15px' }}>{topRec.description}</p>

                                <div style={{ display: 'flex', gap: '20px', margin: '15px 0' }}>
                                    <div><strong>💰 Salary:</strong> ₹{(topRec.salaryRange?.min / 100000).toFixed(1)}-{(topRec.salaryRange?.max / 100000).toFixed(1)}L</div>
                                    <div><strong>📈 Growth:</strong> {topRec.growthRate}</div>
                                    <div><strong>🏢 Openings:</strong> {topRec.totalOpenings}+</div>
                                </div>

                                <div style={{ marginTop: '20px' }}>
                                    <strong>Matched Skills: </strong>
                                    {topRec.matchedSkills?.map((skill, i) => (
                                        <span key={i} className="badge badge-success">{skill}</span>
                                    ))}
                                </div>

                                {topRec.roadmap?.skillsToLearn?.length > 0 && (
                                    <div style={{ marginTop: '15px' }}>
                                        <strong>Skills to Learn: </strong>
                                        {topRec.roadmap.skillsToLearn.slice(0, 5).map((skill, i) => (
                                            <span key={i} className="badge badge-warning">{skill}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <p style={{ color: '#aaa' }}>No recommendations yet.</p>
                                <button className="btn btn-primary" onClick={handleGenerateRecommendations}>Generate Recommendations</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-2" style={{ marginTop: '20px' }}>
                    <button className="btn btn-primary" onClick={() => navigate('/student-profile')}>
                        Edit Profile
                    </button>
                    <button className="btn btn-success" onClick={() => navigate('/ai-results')}>
                        View All Recommendations
                    </button>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
