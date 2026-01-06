import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import VideoBackground from '../components/VideoBackground';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { user, login } = useAuth();
    const [role, setRole] = useState('student');
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            const response = await API.register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role
            });

            if (response.success) {
                setSuccess('Registration successful! Logging you in...');
                // Auto-login
                login(response.user, response.token);
                // Redirect will happen automatically via useEffect when user state changes
            } else {
                setError(response.message || 'Registration failed');
            }
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <>
            <VideoBackground />
            <div className="auth-container">
                <div className="header">
                    <h1>🎓 Career Recommender</h1>
                    <p>Create your account</p>
                </div>

                <div className="role-selector">
                    {['student', 'mentor', 'placement_officer'].map((r) => (
                        <div
                            key={r}
                            className={`role-card ${role === r ? 'active' : ''}`}
                            onClick={() => setRole(r)}
                        >
                            <div className="role-icon">
                                {r === 'student' ? '👨‍🎓' : r === 'mentor' ? '👨‍🏫' : '💼'}
                            </div>
                            <div className="role-name">
                                {r === 'student' ? 'Student' : r === 'mentor' ? 'Mentor' : 'Placement Officer'}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="auth-form glass-card">
                    {error && <div className="error-message">{error}</div>}
                    {success && <div className="success-message">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                className="form-control"
                                placeholder="Enter your full name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                className="form-control"
                                placeholder="Enter your email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                className="form-control"
                                placeholder="Create a password (min 6 characters)"
                                minLength="6"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                className="form-control"
                                placeholder="Confirm your password"
                                required
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                            Create Account
                        </button>
                    </form>

                    <div className="auth-link">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Register;
