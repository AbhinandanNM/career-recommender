import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../services/api';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { user, login } = useAuth();
    const { theme, toggleTheme } = useTheme();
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
                setSuccess('Registration successful! Accessing platform...');
                login(response.user, response.token);
            } else {
                setError(response.message || 'Registration failed');
            }
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="auth-container">
            <button className="theme-toggle-corner" onClick={toggleTheme}>
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>

            <div className="auth-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 className="auth-title" style={{ fontSize: '3rem', fontWeight: '800' }}>Join Career Recommender</h1>
                <p className="auth-subtitle" style={{ color: 'var(--text-muted)' }}>Create your account to start your journey</p>
            </div>

            <div className="auth-form-wrapper" style={{ maxWidth: '450px', margin: '0 auto' }}>
                <div className="role-selector" style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px' }}>
                    {['student', 'mentor', 'placement_officer'].map((r) => (
                        <div
                            key={r}
                            className={`role-tab ${role === r ? 'active' : ''}`}
                            onClick={() => setRole(r)}
                            style={{
                                flex: 1,
                                textAlign: 'center',
                                padding: '10px',
                                cursor: 'pointer',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                transition: 'all 0.3s',
                                background: role === r ? 'var(--primary)' : 'transparent',
                                color: role === r ? '#000' : 'var(--text-muted)'
                            }}
                        >
                            {r === 'student' ? 'Student' : r === 'mentor' ? 'Mentor' : 'PO'}
                        </div>
                    ))}
                </div>

                <div className="auth-form glass-panel" style={{ padding: '40px' }}>
                    {error && <div className="error-message" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>{error}</div>}
                    {success && <div className="success-message" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Legal Full Name</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="e.g., Jane Smith"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Institutional Email</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="name@institution.edu"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Create Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Minimum 6 characters"
                                minLength="6"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Re-enter password"
                                required
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '24px', padding: '14px' }}>
                            Initialize Account
                        </button>
                    </form>

                    <div className="auth-footer" style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        Already have credentials? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Sign In</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
