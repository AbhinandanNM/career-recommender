import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import './AIResults.css';

const AIResults = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await API.getAIRecommendations();
                if (res.success) {
                    setRecommendations(res.recommendations);
                } else {
                    setError(res.message);
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    const handleRefresh = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.getAIRecommendations(true);
            if (res.success) {
                setRecommendations(res.recommendations);
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loader">Analyzing Career Paths...</div>;

    return (
        <div className="ai-results-page">
            <Navbar />
            <div className="container" style={{ padding: '40px 20px' }}>
                <header className="page-header" style={{ marginBottom: '40px' }}>
                    <h1>AI Career Insights</h1>
                    <p className="text-muted">Personalized career paths generated based on your profile and achievements.</p>
                </header>

                {error ? (
                    <div className="alert error glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
                        <p style={{ color: '#EF4444' }}>{error}</p>
                        <button className="btn-primary" onClick={() => navigate('/student-profile')} style={{ marginTop: '20px' }}>Complete Profile</button>
                    </div>
                ) : recommendations.length === 0 ? (
                    <div className="empty-state glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
                        <h3>No recommendations found</h3>
                        <p className="text-muted" style={{ margin: '20px 0' }}>Try adding more skills or projects to your profile.</p>
                        <button className="btn-primary" onClick={() => navigate('/student-profile')}>Update Profile</button>
                    </div>
                ) : (
                    <>
                        <div className="recommendations-list">
                            {recommendations.slice(0, visibleCount).map((rec, index) => (
                                <div key={rec.roleId} className="result-card glass-panel" style={{ marginBottom: '32px', padding: '32px', borderLeft: index < 3 ? '4px solid var(--primary)' : '1px solid var(--glass-border)' }}>
                                    <div className="result-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{rec.roleName}</h2>
                                                {index < 3 && <span style={{ background: 'var(--primary)', color: '#000', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>TOP PICK</span>}
                                            </div>
                                            <div className="fitness-tag" style={{ color: rec.fitnessTag.color, fontWeight: 'bold' }}>{rec.matchScore}% Match Score • {rec.fitnessTag.label}</div>
                                        </div>
                                        <div className="salary-info" style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 'bold' }}>Est. Salary</div>
                                            <div style={{ color: 'var(--text-muted)' }}>₹{(rec.salaryRange?.min / 100000).toFixed(1)}L - {(rec.salaryRange?.max / 100000).toFixed(1)}L PA</div>
                                        </div>
                                    </div>

                                    <p style={{ fontSize: '1.1rem', marginBottom: '32px', lineHeight: '1.6' }}>{rec.description}</p>

                                    <div className="roadmap-section" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '24px' }}>
                                        <h4 style={{ marginBottom: '16px' }}>Suggested Roadmap</h4>
                                        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginBottom: '16px' }}>{rec.roadmap?.reasoning}</p>
                                        <div className="timeline">
                                            {rec.roadmap?.timeline?.map((phase, i) => (
                                                <div key={i} className="timeline-phase" style={{ marginBottom: '16px' }}>
                                                    <div style={{ fontWeight: 'bold' }}>{phase.phase} <span style={{ fontWeight: 'normal', color: 'var(--text-muted)' }}>- {phase.duration}</span></div>
                                                    <ul style={{ marginTop: '8px', paddingLeft: '20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                                        {phase.actions.map((action, j) => <li key={j}>{action}</li>)}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="skills-gap" style={{ marginTop: '24px' }}>
                                        <h4 style={{ marginBottom: '8px' }}>Skills to Focus On</h4>
                                        <div className="tags" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            {rec.roadmap?.skillsToLearn?.map(skill => (
                                                <span key={skill} className="skill-tag" style={{ background: '#EF444411', color: '#EF4444', padding: '4px 12px', borderRadius: '4px', fontSize: '0.85rem' }}>{skill}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {visibleCount < recommendations.length && (
                            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                <button className="btn-secondary" onClick={() => setVisibleCount(prev => prev + 5)}>View More Recommendations</button>
                            </div>
                        )}
                    </>
                )}

                <div className="actions" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '40px' }}>
                    <button className="btn-secondary" onClick={handleRefresh}>Refresh recommendations</button>
                    <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
                </div>
            </div>
        </div>
    );
};

export default AIResults;
