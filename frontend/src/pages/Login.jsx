import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import VideoBackground from '../components/VideoBackground';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { login, user } = useAuth();
    const [role, setRole] = useState('student');
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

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

        try {
            const response = await API.login(formData);
            if (response.success) {
                if (response.user.role !== role) {
                    setError(`This account is registered as ${response.user.role}, not ${role}. Please select the correct role.`);
                    return;
                }
                login(response.user, response.token);
            } else {
                setError(response.message || 'Login failed');
            }
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        }
    };

    return (
        <>
            <VideoBackground />
            <div className="auth-container">
                <div className="header">
                    <h1>🎓 Career Recommender</h1>
                    <p>Sign in to continue</p>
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

                    <form onSubmit={handleSubmit}>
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
                                placeholder="Enter your password"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                            Sign In
                        </button>
                    </form>

                    <div className="auth-link">
                        Don't have an account? <Link to="/register">Sign Up</Link>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Login;

