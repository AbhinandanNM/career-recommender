import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../services/api';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { login, user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [role, setRole] = useState('student');
    const [formData, setFormData] = useState({ email: '', password: '', verificationCode: '' });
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
        <div className="auth-container">
            <button className="theme-toggle-corner" onClick={toggleTheme}>
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>

            <div className="auth-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 className="auth-title" style={{ fontSize: '3rem', fontWeight: '800' }}>Career Recommender</h1>
                <p className="auth-subtitle" style={{ color: 'var(--text-muted)' }}>Login to access your personalized career guide</p>
            </div>

            <div className="auth-form-wrapper" style={{ maxWidth: '450px', margin: '0 auto' }}>
                <div className="role-selector" style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px' }}>
                    {['student', 'mentor', 'placement_officer'].map((r) => (
                        <div
                            key={r}
                            className={`role-tab ${role === r ? 'active' : ''}`}
                            onClick={() => {
                                setRole(r);
                                setFormData({ ...formData, verificationCode: '' });
                            }}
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

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email Address</label>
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
                            <label>Security Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="••••••••"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        {role === 'placement_officer' && (
                            <div className="form-group">
                                <label>Verification Code</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter PO Code"
                                    required
                                    value={formData.verificationCode}
                                    onChange={(e) => setFormData({ ...formData, verificationCode: e.target.value })}
                                />
                                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '8px', display: 'block' }}>Required for credential validation.</small>
                            </div>
                        )}

                        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '24px', padding: '14px' }}>
                            Access Dashboard
                        </button>
                    </form>

                    <div className="auth-footer" style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        New to the platform? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>Create Academy Account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
