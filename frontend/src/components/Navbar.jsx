import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = {
        student: [
            { name: 'Dashboard', path: '/dashboard' },
            { name: 'AI Analysis', path: '/ai-results' },
            { name: 'Mentors', path: '/mentors' },
            { name: 'Messages', path: '/messages' },
            { name: 'Profile', path: '/student-profile' }
        ],
        mentor: [
            { name: 'Dashboard', path: '/mentor-dashboard' },
            { name: 'Profile', path: '/mentor-profile' },
            { name: 'Pricing', path: '/mentor-pricing' },
            { name: 'Messages', path: '/messages' }
        ],
        placement_officer: [
            { name: 'Dashboard', path: '/placement-dashboard' },
            { name: 'Talent Search', path: '/placement-search' },
            { name: 'Messages', path: '/messages' }
        ]
    };

    const links = navLinks[user.role] || [];

    return (
        <nav className="navbar glass-panel">
            <div className="nav-brand">
                <Link to="/">Career Recommender</Link>
            </div>

            <div className="nav-links">
                {links.map(link => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`nav-item ${location.pathname === link.path ? 'active' : ''}`}
                    >
                        {link.name}
                    </Link>
                ))}
            </div>

            <div className="nav-actions">
                <button className="theme-toggle" onClick={toggleTheme}>
                    {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
                <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                        src={user.avatar ? (user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`) : (user.display_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`)}
                        alt="Profile"
                        style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--glass-border)', objectFit: 'cover' }}
                    />
                    <span className="user-role-badge">{user.role.replace('_', ' ')}</span>
                    <button className="btn-logout" onClick={handleLogout}>Logout</button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
