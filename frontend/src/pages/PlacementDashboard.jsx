import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import AchievementCard from '../components/AchievementCard';
import CandidateCard from '../components/CandidateCard';
import './PlacementDashboard.css';

const PlacementDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [achievementFeed, setAchievementFeed] = useState([]);
    const [trendingCandidates, setTrendingCandidates] = useState([]);
    const [stats, setStats] = useState({ totalCandidates: 0, avgCGPA: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'placement_officer') return;

        const loadData = async () => {
            try {
                // Load trending candidates (top CGPA)
                const candidateRes = await API.searchCandidates({ minCgpa: '7.0' });
                if (candidateRes.success) {
                    const sorted = candidateRes.candidates.sort((a, b) => b.cgpa - a.cgpa);
                    setTrendingCandidates(sorted.slice(0, 6));

                    // Calculate stats
                    if (candidateRes.candidates.length > 0) {
                        const avgCgpa = candidateRes.candidates.reduce((sum, c) => sum + parseFloat(c.cgpa), 0) / candidateRes.candidates.length;
                        setStats({
                            totalCandidates: candidateRes.candidates.length,
                            avgCGPA: avgCgpa.toFixed(2)
                        });
                    }
                }

                // Load recent achievement feed
                const feedRes = await fetch('http://localhost:5000/api/achievements/feed?sortBy=latest');
                const feedData = await feedRes.json();
                if (feedData.success) {
                    setAchievementFeed(feedData.posts.slice(0, 8));
                }
            } catch (error) {
                console.error('Dashboard error:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user]);

    const handleContact = (studentId) => {
        navigate(`/messages?to=${studentId}`);
    };

    const handleReaction = async (postId, type) => {
        try {
            await API.reactToAchievement(postId, type);
            // Refresh feed
            const feedRes = await fetch('http://localhost:5000/api/achievements/feed?sortBy=latest');
            const feedData = await feedRes.json();
            if (feedData.success) {
                setAchievementFeed(feedData.posts.slice(0, 8));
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
        <div className="placement-dashboard-page">
            <Navbar />
            <div className="container">
                <header className="dashboard-header" style={{ margin: '40px 0' }}>
                    <h1>Placement Dashboard</h1>
                    <p className="text-muted">Welcome, {user.name}. Strategic talent intelligence at your fingertips.</p>
                </header>

                {/* Statistics Overview */}
                <section className="stats-overview glass-panel" style={{ padding: '32px', marginBottom: '40px' }}>
                    <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                        <div className="stat-card glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Total Candidates</div>
                            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.totalCandidates}</div>
                        </div>

                        <div className="stat-card glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Average CGPA</div>
                            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.avgCGPA}</div>
                        </div>

                        <div className="stat-card glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Quick Actions</div>
                            <button className="btn-primary" onClick={() => navigate('/placement-search')} style={{ marginTop: '12px', width: '100%' }}>
                                Advanced Search
                            </button>
                        </div>
                    </div>
                </section>

                <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '32px' }}>
                    <div className="main-content">
                        {/* Trending Candidates */}
                        <section className="trending-section" style={{ marginBottom: '40px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <h2>Top Performing Candidates</h2>
                                <button className="btn-secondary btn-sm" onClick={() => navigate('/placement-search')}>
                                    View All
                                </button>
                            </div>

                            <div className="candidate-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                                {trendingCandidates.length > 0 ? (
                                    trendingCandidates.map(candidate => (
                                        <CandidateCard
                                            key={candidate._id}
                                            student={candidate}
                                            onContact={handleContact}
                                        />
                                    ))
                                ) : (
                                    <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', gridColumn: '1/-1' }}>
                                        <p className="text-muted">No candidates found. Try adjusting search criteria.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="sidebar">
                        {/* Recent Achievements */}
                        <section className="activity-feed-section">
                            <h2 style={{ marginBottom: '24px' }}>Recent Activity</h2>
                            <div className="feed-scroll" style={{ maxHeight: '1000px', overflowY: 'auto' }}>
                                {achievementFeed.length > 0 ? (
                                    achievementFeed.map(post => (
                                        <AchievementCard
                                            key={post._id}
                                            post={post}
                                            onReact={handleReaction}
                                            showActions={false}
                                        />
                                    ))
                                ) : (
                                    <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                                        <p className="text-muted">No recent activity.</p>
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

export default PlacementDashboard;
