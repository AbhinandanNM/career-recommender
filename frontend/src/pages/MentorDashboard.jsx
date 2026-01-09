import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import AchievementCard from '../components/AchievementCard';
import CreateAchievement from '../components/CreateAchievement';
import './MentorDashboard.css';

const MentorDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [achievementFeed, setAchievementFeed] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'mentor') return;

        const loadData = async () => {
            try {
                // Load mentor profile
                const profileRes = await API.getMentorProfile(user.id);
                if (profileRes.success && profileRes.profile) {
                    setProfile(profileRes.profile);
                }

                // Load achievement feed
                const feedRes = await fetch('http://localhost:5000/api/achievements/feed?sortBy=latest');
                const feedData = await feedRes.json();
                if (feedData.success) {
                    setAchievementFeed(feedData.posts.slice(0, 10)); // Limit to 10 recent posts
                }

                // Load sessions
                const sessionsRes = await API.getSessions();
                if (sessionsRes.success) {
                    setSessions(sessionsRes.sessions);
                }
            } catch (error) {
                console.error('Dashboard error:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user]);

    const handleReaction = async (postId, type) => {
        try {
            await API.reactToAchievement(postId, type);
            // Refresh feed
            const feedRes = await fetch('http://localhost:5000/api/achievements/feed?sortBy=latest');
            const feedData = await feedRes.json();
            if (feedData.success) {
                setAchievementFeed(feedData.posts.slice(0, 10));
            }
        } catch (error) {
            console.error('Reaction error:', error);
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            try {
                const res = await API.deleteAccount();
                if (res.success) {
                    logout();
                    navigate('/login');
                }
            } catch (err) {
                alert('Account deletion failed: ' + err.message);
            }
        }
    };

    if (loading) return <div className="loader">Loading Dashboard...</div>;

    return (
        <div className="mentor-dashboard-page">
            <Navbar />
            <div className="container">
                <header className="dashboard-header" style={{ margin: '40px 0' }}>
                    <h1>Mentor Dashboard</h1>
                    <p className="text-muted">Welcome, {user.name}. Guide and inspire the next generation.</p>
                </header>

                <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                    <div className="main-content">
                        {/* Mentor Profile Summary */}
                        {profile && (
                            <section className="mentor-summary glass-panel" style={{ padding: '32px', marginBottom: '40px' }}>
                                <div className="summary-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '24px' }}>
                                    <div>
                                        <h2 style={{ marginBottom: '8px' }}>Your Profile</h2>
                                        <p className="text-muted">{profile.title || 'Professional Mentor'}</p>
                                    </div>
                                    <button className="btn-secondary btn-sm" onClick={() => navigate('/mentor-profile')}>
                                        Edit Profile
                                    </button>
                                </div>

                                <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                                    <div className="stat-card glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Experience</div>
                                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                            {profile.experience_years || 0}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Years</div>
                                    </div>

                                    <div className="stat-card glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Expertise</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                            {Array.isArray(profile.expertise_areas) ? profile.expertise_areas.length : (profile.expertise_areas?.split(',').length || 0)}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Areas</div>
                                    </div>

                                    <div className="stat-card glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Organization</div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--primary)', marginTop: '8px' }}>
                                            {profile.organization || 'Independent'}
                                        </div>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Mentor Post Creation */}
                        <section className="mentor-posting" style={{ marginBottom: '40px' }}>
                            <h2 style={{ marginBottom: '24px' }}>Share Mentorship Insights</h2>
                            <CreateAchievement onPostCreated={() => window.location.reload()} />
                        </section>

                        {/* Scheduled Sessions */}
                        <section className="mentor-sessions" style={{ marginBottom: '40px' }}>
                            <h2 style={{ marginBottom: '24px' }}>Upcoming Scheduled Sessions</h2>
                            <div className="sessions-list">
                                {sessions.length > 0 ? (
                                    <div className="glass-panel" style={{ padding: '0' }}>
                                        {sessions.map((session, index) => (
                                            <div key={session._id} className="session-item" style={{
                                                padding: '20px',
                                                borderBottom: index !== sessions.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div>
                                                    <h4 style={{ margin: '0 0 4px 0' }}>{session.session_type} with {session.student?.name}</h4>
                                                    <p className="text-muted" style={{ fontSize: '0.85rem', margin: '0' }}>
                                                        {new Date(session.session_date).toLocaleString()} • {session.duration_minutes} mins
                                                    </p>
                                                </div>
                                                <div className="session-status">
                                                    <span className={`badge badge-${session.status}`} style={{
                                                        padding: '4px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '0.75rem',
                                                        backgroundColor: 'rgba(var(--primary-rgb), 0.2)',
                                                        color: 'var(--primary)'
                                                    }}>
                                                        {session.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
                                        <p className="text-muted">No upcoming sessions scheduled.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="sidebar">
                        {/* Recent Student Achievements */}
                        <section className="student-feed-section">
                            <h2 style={{ marginBottom: '24px' }}>Student Achievements</h2>
                            <div className="feed-scroll" style={{ maxHeight: '800px', overflowY: 'auto' }}>
                                {achievementFeed.length > 0 ? (
                                    achievementFeed.map(post => (
                                        <AchievementCard
                                            key={post._id}
                                            post={post}
                                            onReact={handleReaction}
                                            showActions={true}
                                        />
                                    ))
                                ) : (
                                    <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                                        <p className="text-muted">No student achievements yet.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MentorDashboard;
