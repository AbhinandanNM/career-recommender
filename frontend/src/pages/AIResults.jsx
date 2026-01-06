import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import VideoBackground from '../components/VideoBackground';
import './AIResults.css';

const AIResults = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRecommendations = async (force = false) => {
        setLoading(true);
        setError('');
        try {
            const response = await API.getAIRecommendations(force);
            if (response.success && response.recommendations && response.recommendations.length > 0) {
                setRecommendations(response.recommendations);
            } else {
                setRecommendations([]); // No recs found
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'Error loading recommendations');
        } finally {
            setLoading(false);
        }
    };

    const regenerateRecommendations = () => {
        loadRecommendations(true);
    };

    useEffect(() => {
        if (!user || user.role !== 'student') {
            return;
        }
        loadRecommendations();
    }, [user]);

    if (!user || user.role !== 'student') return null;

    return (
        <>
            <VideoBackground />
            <div>
                <button className="logout-btn-ai" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
                <div className="container">
                    <div className="ai-header">
                        <div className="ai-icon">🤖✨</div>
                        <h1>Your Personalized Career Recommendations</h1>
                        <p>Based on your skills, interests, and academic profile</p>
                    </div>

                    <div id="recommendationsContainer">
                        {loading ? (
                            <p style={{ textAlign: 'center', color: '#fff' }}>Loading recommendations...</p>
                        ) : error ? (
                            <div className="card glass-card">
                                <h3>Error Loading Recommendations</h3>
                                <p>{error}</p>
                                <button className="btn btn-primary" onClick={regenerateRecommendations}>Try Again</button>
                            </div>
                        ) : recommendations.length === 0 ? (
                            <div className="card glass-card">
                                <h3>No Recommendations Found</h3>
                                <p>We couldn't find any recommendations yet. Please ensure your profile is complete.</p>
                                <button className="btn btn-primary" onClick={regenerateRecommendations}>Generate Recommendations</button>
                            </div>
                        ) : (
                            recommendations.map((rec, index) => (
                                <div key={index} className="recommendation-card">
                                    <span className="match-score" style={{ background: rec.fitnessTag?.color }}>
                                        {rec.matchScore}% Match - {rec.fitnessTag?.label}
                                    </span>
                                    <h2 className="job-title">{rec.roleName}</h2>
                                    <p style={{ color: '#ccc' }}>{rec.description || 'No description available'}</p>

                                    <div className="job-details">
                                        <div className="detail-item">
                                            <span>💰</span>
                                            <span><strong>Salary:</strong> ₹{(rec.salaryRange.min / 100000).toFixed(1)}-{(rec.salaryRange.max / 100000).toFixed(1)} LPA</span>
                                        </div>
                                        <div className="detail-item">
                                            <span>📈</span>
                                            <span><strong>Growth:</strong> {rec.growthRate}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span>🏢</span>
                                            <span><strong>Openings:</strong> {rec.totalOpenings}+ companies</span>
                                        </div>
                                        <div className="detail-item">
                                            <span>🎯</span>
                                            <span><strong>Skill Match:</strong> {rec.skillMatchPercentage}%</span>
                                        </div>
                                    </div>

                                    <div className="skills-section">
                                        <strong>✓ Skills You Have:</strong><br />
                                        {rec.matchedSkills.map((skill, i) => (
                                            <span key={i} className="skill-match skill-matched">{skill} ✓</span>
                                        ))}
                                    </div>

                                    {rec.roadmap.skillsToLearn.length > 0 && (
                                        <div className="skills-section">
                                            <strong>📚 Skills to Learn:</strong><br />
                                            {rec.roadmap.skillsToLearn.map((skill, i) => (
                                                <span key={i} className="skill-match skill-learn">{skill}</span>
                                            ))}
                                        </div>
                                    )}

                                    {rec.roadmap.reasoning && (
                                        <div className="reasoning-section" style={{
                                            marginBottom: '20px',
                                            padding: '15px',
                                            background: 'rgba(255,255,255,0.1)',
                                            borderRadius: '8px',
                                            borderLeft: '4px solid #007bff'
                                        }}>
                                            <strong>💡 Why this role?</strong>
                                            <p style={{ margin: '5px 0 0 0', fontStyle: 'italic' }}>"{rec.roadmap.reasoning}"</p>
                                        </div>
                                    )}

                                    <div className="roadmap-section">
                                        <h3>🗺️ Your Learning Roadmap</h3>

                                        {rec.roadmap.timeline && rec.roadmap.timeline.length > 0 ? (
                                            <div className="timeline-container" style={{ marginTop: '20px' }}>
                                                {rec.roadmap.timeline.map((phase, pIndex) => (
                                                    <div key={pIndex} className="timeline-item" style={{
                                                        marginBottom: '15px',
                                                        borderLeft: '2px solid rgba(255,255,255,0.3)',
                                                        paddingLeft: '15px'
                                                    }}>
                                                        <h4 style={{ color: '#fff', marginBottom: '5px' }}>{phase.phase} <span style={{ fontSize: '0.8em', opacity: 0.7 }}>({phase.duration})</span></h4>
                                                        <ul style={{ paddingLeft: '20px', margin: '5px 0' }}>
                                                            {phase.actions.map((action, aIndex) => (
                                                                <li key={aIndex} style={{ color: '#ddd' }}>{action}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            /* Fallback for old data or simpler structure */
                                            rec.roadmap.priorityActions?.length > 0 && (
                                                <>
                                                    <strong>Priority Actions:</strong>
                                                    {rec.roadmap.priorityActions.map((action, i) => (
                                                        <div key={i} className="roadmap-item">
                                                            <strong>Priority {action.priority}:</strong> {action.action}
                                                        </div>
                                                    ))}
                                                </>
                                            )
                                        )}

                                        {rec.roadmap.certifications?.length > 0 && (
                                            <div style={{ marginTop: '15px' }}>
                                                <strong>📜 Recommended Certifications:</strong>
                                                {rec.roadmap.certifications.map((cert, i) => (
                                                    <div key={i} style={{ margin: '5px 0' }}>
                                                        • {cert.name} <span className={`badge badge-${cert.priority === 'High' ? 'primary' : 'secondary'}`}>{cert.priority} Priority</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {rec.roadmap.estimatedTimeMonths && !rec.roadmap.estimatedTime && (
                                            <div style={{ marginTop: '15px' }}>
                                                <strong>⏱️ Estimated Time:</strong> {rec.roadmap.estimatedTimeMonths} months
                                            </div>
                                        )}
                                        {rec.roadmap.estimatedTime && (
                                            <div style={{ marginTop: '15px' }}>
                                                <strong>⏱️ Total Estimated Time:</strong> {rec.roadmap.estimatedTime}
                                            </div>
                                        )}
                                    </div>

                                    {rec.roadmap.suggestedMentors?.length > 0 && (
                                        <div className="mentor-suggestions">
                                            <h4>👨‍🏫 Suggested Mentors for This Path</h4>
                                            {rec.roadmap.suggestedMentors.slice(0, 3).map((mentor, i) => (
                                                <div key={i} className="mentor-card-small">
                                                    <div>
                                                        <strong>{mentor.name}</strong><br />
                                                        <small>{mentor.title}</small><br />
                                                        <small>⭐ {mentor.reputationScore || 0} • {mentor.studentsMentored || 0} students mentored</small>
                                                    </div>
                                                    <div>
                                                        <small>₹{mentor.pricingSingleSession}/session</small>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '30px', paddingBottom: '30px' }}>
                        <button className="btn btn-secondary" onClick={() => navigate('/dashboard')} style={{ marginRight: '10px' }}>
                            ← Back to Dashboard
                        </button>
                        <button className="btn btn-primary" onClick={regenerateRecommendations}>
                            🔄 Regenerate Recommendations
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AIResults;
