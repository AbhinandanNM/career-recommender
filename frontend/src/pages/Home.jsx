import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Home.css';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'student') navigate('/dashboard');
            else if (user.role === 'mentor') navigate('/mentor-dashboard');
            else if (user.role === 'placement_officer') navigate('/placement-dashboard');
        }
    }, [user, navigate]);

    const features = [
        {
            title: "Local AI Insights",
            desc: "Smart career recommendations based on your unique academic profile and skills."
        },
        {
            title: "Professional Mentorship",
            desc: "Connect with verified mentors to guide your career growth and decision making."
        },
        {
            title: "Achievement Tracking",
            desc: "Build a professional portfolio by documenting your projects and certifications."
        }
    ];

    return (
        <div className="home-page">
            <Navbar />
            <section className="hero-section container">
                <div className="hero-content" style={{ textAlign: 'center', margin: '100px 0' }}>
                    <h1 className="glitch-text" data-text="Career Recommender System" style={{ fontSize: '4rem', fontWeight: '800', marginBottom: '24px' }}>Career Recommender System</h1>
                    <p className="hero-subtitle" style={{ fontSize: '1.5rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 48px' }}>
                        Empowering students with data-driven career paths and professional mentorship.
                    </p>
                    <div className="hero-actions" style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                        <Link to="/register" className="btn-primary btn-large" style={{ padding: '16px 40px' }}>Get Started</Link>
                        <Link to="/login" className="btn-secondary btn-large" style={{ padding: '16px 40px' }}>Login</Link>
                    </div>
                </div>
            </section>

            <section className="features container" style={{ paddingBottom: '100px' }}>
                <div className="grid grid-3" style={{ gap: '32px' }}>
                    {features.map((f, i) => (
                        <div key={i} className="feature-card glass-panel" style={{ padding: '40px' }}>
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--primary)' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
