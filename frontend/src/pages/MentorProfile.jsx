import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import OrganizationManager from '../components/OrganizationManager';
import AvatarSelector from '../components/AvatarSelector';
import './MentorProfile.css';

const MentorProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const [formData, setFormData] = useState({
        title: '',
        bio: '',
        expertise_areas: '',
        experience_years: '',
        linkedIn_url: '',
        github_url: '',
        portfolio_url: '',
        organization: '',
    });

    const handleAvatarUpdate = async (newUrl) => {
        // The avatar has been updated in the backend
        alert('Profile picture updated successfully!');
        // Avatar will update on next navigation/refresh
    };

    useEffect(() => {
        if (!user) return;
        const fetchProfile = async () => {
            try {
                const res = await API.getMentorProfile(user.id);
                if (res.success && res.profile) {
                    const p = res.profile;
                    setFormData({
                        title: p.title || '',
                        bio: p.bio || '',
                        expertise_areas: Array.isArray(p.expertise_areas) ? p.expertise_areas.join(', ') : (p.expertise_areas || ''),
                        experience_years: p.experience_years || '',
                        linkedIn_url: p.linkedIn_url || '',
                        github_url: p.github_url || '',
                        portfolio_url: p.portfolio_url || '',
                        organization: p.organization || '',
                    });
                }
            } catch (err) {
                console.error('Error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = {
                title: formData.title,
                bio: formData.bio,
                experienceYears: parseInt(formData.experience_years) || 0,
                expertiseAreas: formData.expertise_areas,
                linkedInUrl: formData.linkedIn_url,
                githubUrl: formData.github_url,
                portfolioUrl: formData.portfolio_url,
                organization: formData.organization
            };
            const res = await API.saveMentorProfile(data);
            if (res.success) {
                setMessage({ text: 'Professional profile updated.', type: 'success' });
            } else {
                setMessage({ text: res.message, type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Update failed.', type: 'error' });
        } finally {
            setSaving(false);
        }
    };



    if (loading) return (
        <div style={{ padding: '100px', textAlign: 'center' }}>
            <div className="loading-spinner"></div>
            <p style={{ marginTop: '20px', color: 'var(--text-muted)' }}>Synchronizing Professional Data...</p>
        </div>
    );

    return (
        <div className="mentor-profile-page">
            <Navbar />
            <div className="container" style={{ marginTop: '40px', paddingBottom: '100px' }}>
                <header className="page-header" style={{ marginBottom: '60px' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '600' }}>Mentor Profile</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your institutional mentorship presence and organization affiliations.</p>
                </header>

                <div className="grid grid-2" style={{ alignItems: 'start', gap: '40px' }}>
                    <div className="profile-form glass-panel" style={{ padding: '40px' }}>
                        {message.text && <div className={`message-banner ${message.type}`} style={{ padding: '16px', borderRadius: '8px', marginBottom: '24px', background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: message.type === 'success' ? '#10B981' : '#EF4444' }}>{message.text}</div>}

                        <AvatarSelector
                            currentAvatar={user?.avatar || user?.display_avatar}
                            onUpdate={handleAvatarUpdate}
                            role="mentor"
                        />

                        <form onSubmit={handleSubmit} style={{ marginTop: '32px' }}>
                            <div className="form-group">
                                <label>Professional Title</label>
                                <input type="text" className="form-control" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Senior Software Architect" required />
                            </div>

                            <div className="form-group">
                                <label>Professional Biography</label>
                                <textarea className="form-control" rows="4" value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} placeholder="Describe your professional journey..." required></textarea>
                            </div>

                            <div className="grid grid-2">
                                <div className="form-group">
                                    <label>Years of Experience</label>
                                    <input type="number" className="form-control" value={formData.experience_years} onChange={e => setFormData({ ...formData, experience_years: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Expertise Areas (comma separated)</label>
                                    <input type="text" className="form-control" value={formData.expertise_areas} onChange={e => setFormData({ ...formData, expertise_areas: e.target.value })} placeholder="React, Node.js, AI" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>LinkedIn URL</label>
                                <input type="url" className="form-control" value={formData.linkedIn_url} onChange={e => setFormData({ ...formData, linkedIn_url: e.target.value })} />
                            </div>

                            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '24px' }} disabled={saving}>
                                {saving ? 'Synchronizing...' : 'Update Professional Profile'}
                            </button>
                        </form>
                    </div>

                    <div className="organization-section">
                        <h2 className="section-title" style={{ textAlign: 'left', marginBottom: '24px' }}>Institutional Affiliations</h2>
                        <OrganizationManager />


                    </div>
                </div>
            </div>
        </div>
    );
};

export default MentorProfile;
