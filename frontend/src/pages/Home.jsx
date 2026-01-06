import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoBackground from '../components/VideoBackground';
import './Home.css';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const getDashboardUrl = (role) => {
        switch (role) {
            case 'student': return '/dashboard';
            case 'mentor': return '/mentor-profile';
            case 'placement_officer': return '/placement-search';
            default: return '/dashboard';
        }
    };

    useEffect(() => {
        if (user) {
            navigate(getDashboardUrl(user.role));
        }
    }, [user, navigate]);

    return (
        <>
            <VideoBackground />
            <div className="container">
                <div className="hero-section glass-card">
                    <div className="hero-title">🎓 Career Recommender System</div>
                    <div className="hero-subtitle">
                        AI-Powered Career Guidance for Students<br />
                        Connect with Mentors • Get Personalized Recommendations • Find Your Dream Job
                    </div>
                    <div className="cta-buttons">
                        <button className="btn btn-primary btn-large" onClick={() => navigate('/login')}>
                            Login
                        </button>
                        <button className="btn btn-accent btn-large" onClick={() => navigate('/register')}>
                            Get Started
                        </button>
                    </div>
                </div>

                <div className="features-grid">
                    <div className="feature-card glass-card">
                        <div className="feature-icon">🤖</div>
                        <div className="feature-title">AI Recommendations</div>
                        <div className="feature-desc">
                            Get personalized career recommendations based on your skills, interests, and academic profile
                        </div>
                    </div>

                    <div className="feature-card glass-card">
                        <div className="feature-icon">👨‍🏫</div>
                        <div className="feature-title">Expert Mentors</div>
                        <div className="feature-desc">
                            Connect with industry professionals and get guidance for your career path
                        </div>
                    </div>

                    <div className="feature-card glass-card">
                        <div className="feature-icon">🗺️</div>
                        <div className="feature-title">Learning Roadmap</div>
                        <div className="feature-desc">
                            Get detailed roadmaps with skills to learn, certifications, and estimated timelines
                        </div>
                    </div>

                    <div className="feature-card glass-card">
                        <div className="feature-icon">💼</div>
                        <div className="feature-title">Placement Support</div>
                        <div className="feature-desc">
                            Placement officers can search and connect with qualified candidates instantly
                        </div>
                    </div>

                    <div className="feature-card glass-card">
                        <div className="feature-icon">📊</div>
                        <div className="feature-title">Match Scoring</div>
                        <div className="feature-desc">
                            Advanced algorithms analyze your profile and provide accurate job match scores
                        </div>
                    </div>

                    <div className="feature-card glass-card">
                        <div className="feature-icon">💬</div>
                        <div className="feature-title">Messaging</div>
                        <div className="feature-desc">
                            Direct communication between students, mentors, and placement officers
                        </div>
                    </div>
                </div>

                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <h2 style={{ marginBottom: '20px' }}>Ready to Find Your Perfect Career?</h2>
                    <button className="btn btn-primary btn-large" onClick={() => navigate('/register')}>
                        Create Free Account →
                    </button>
                </div>
            </div>
        </>
    );
};

export default Home;
