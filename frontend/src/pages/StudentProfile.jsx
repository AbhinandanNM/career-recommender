import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import Navbar from '../components/Navbar';
import AvatarSelector from '../components/AvatarSelector';
import './StudentProfile.css';

const StudentProfile = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [viewMode, setViewMode] = useState(false);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        college: '',
        degree: '',
        branch: '',
        graduationYear: new Date().getFullYear(),
        currentSemester: 1,
        cgpa: '',
        skills: '',
        interests: '',
        projects: '',
        internships: '',
        linkedinUrl: '',
        githubUrl: ''
    });

    const handleAvatarUpdate = async (newUrl) => {
        // Update local user context immediately
        updateUser({ avatar: newUrl });
        alert('Profile picture updated successfully!');
    };

    useEffect(() => {
        if (!user) return;

        const fetchProfile = async () => {
            try {
                const res = await API.getStudentProfile(user.id);
                if (res.success && res.profile) {
                    const p = res.profile;
                    setFormData({
                        firstName: p.firstName || '',
                        lastName: p.lastName || '',
                        phone: p.phone || '',
                        college: p.college || '',
                        degree: p.degree || '',
                        branch: p.branch || '',
                        graduationYear: p.graduationYear || new Date().getFullYear(),
                        currentSemester: p.currentSemester || 1,
                        cgpa: p.cgpa?.toString() || '',
                        skills: Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || ''),
                        interests: p.interests || '',
                        projects: p.projects || '',
                        internships: p.internships || '',
                        linkedinUrl: p.linkedinUrl || '',
                        githubUrl: p.githubUrl || ''
                    });

                    // If profile has basic data, default to view mode
                    if (p.firstName && p.degree) {
                        setViewMode(true);
                    }
                }
            } catch (err) {
                console.error('Error fetching profile:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: '', type: '' });

        try {
            const dataToSave = {
                ...formData,
                cgpa: parseFloat(formData.cgpa) || 0,
                graduationYear: parseInt(formData.graduationYear),
                currentSemester: parseInt(formData.currentSemester),
                skills: formData.skills ? formData.skills.toLowerCase() : ''
            };

            const res = await API.saveStudentProfile(dataToSave);
            if (res.success) {
                setMessage({ text: 'Profile saved successfully!', type: 'success' });
                // Switch to view mode on success to show summary
                setTimeout(() => setViewMode(true), 500);
            } else {
                setMessage({ text: res.message || 'Error saving profile', type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Error: Could not save profile', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="loader">Loading Profile...</div>;

    if (viewMode) {
        return (
            <div className="profile-page">
                <Navbar />
                <div className="container" style={{ maxWidth: '900px', padding: '40px 20px' }}>
                    <div className="profile-summary-card glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
                        <div className="summary-header">
                            <img
                                src={user.avatar ? (user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`) : (user.display_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`)}
                                alt="Profile"
                                style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--primary)', marginBottom: '24px' }}
                            />
                            <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{formData.firstName} {formData.lastName}</h1>
                            <p className="text-muted" style={{ fontSize: '1.2rem' }}>{formData.degree} in {formData.branch}</p>
                            <p style={{ marginTop: '8px' }}>{formData.college} • Class of {formData.graduationYear}</p>
                        </div>

                        <div className="summary-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '40px', textAlign: 'left' }}>
                            <div className="stat-card glass-card" style={{ padding: '20px' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>CGPA</label>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formData.cgpa}</div>
                            </div>
                            <div className="stat-card glass-card" style={{ padding: '20px' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Semester</label>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formData.currentSemester}</div>
                            </div>
                        </div>

                        <div className="summary-content" style={{ textAlign: 'left', marginTop: '40px' }}>
                            <div style={{ marginBottom: '32px' }}>
                                <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', marginBottom: '16px' }}>Skills</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {formData.skills.split(',').map(skill => (
                                        <span key={skill} className="skill-tag" style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '6px 16px', borderRadius: '20px', fontSize: '0.9rem' }}>{skill.trim()}</span>
                                    ))}
                                </div>
                            </div>

                            {formData.projects && (
                                <div style={{ marginBottom: '32px' }}>
                                    <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', marginBottom: '16px' }}>Projects</h3>
                                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{formData.projects}</p>
                                </div>
                            )}

                            {formData.internships && (
                                <div style={{ marginBottom: '32px' }}>
                                    <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', marginBottom: '16px' }}>Internships</h3>
                                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{formData.internships}</p>
                                </div>
                            )}
                        </div>

                        <div className="summary-actions" style={{ marginTop: '40px' }}>
                            <button className="btn-primary" onClick={() => setViewMode(false)} style={{ padding: '12px 32px' }}>Edit Profile</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <Navbar />
            <div className="container" style={{ maxWidth: '900px', padding: '40px 20px' }}>
                <div className="profile-header" style={{ marginBottom: '32px' }}>
                    <h1>Edit Profile</h1>
                    <p className="text-muted">Fill in your details to get accurate career recommendations.</p>
                </div>

                <AvatarSelector
                    currentAvatar={user?.avatar || user?.display_avatar}
                    onUpdate={handleAvatarUpdate}
                    role="student"
                />

                <form onSubmit={handleSubmit} className="glass-panel profile-form" style={{ padding: '32px' }}>
                    {message.text && (
                        <div className={`alert ${message.type}`} style={{ padding: '12px', borderRadius: '8px', marginBottom: '24px', background: message.type === 'success' ? '#10B98122' : '#EF444422', color: message.type === 'success' ? '#10B981' : '#EF4444' }}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-section">
                        <h3>Personal Details</h3>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                            <div className="form-group">
                                <label>First Name</label>
                                <input type="text" className="form-control" name="firstName" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input type="text" className="form-control" name="lastName" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input type="tel" className="form-control" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>College Name</label>
                                <input type="text" className="form-control" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Academic Information</h3>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                            <div className="form-group">
                                <label>Degree</label>
                                <input type="text" className="form-control" value={formData.degree} onChange={e => setFormData({ ...formData, degree: e.target.value })} placeholder="e.g. B.Tech" required />
                            </div>
                            <div className="form-group">
                                <label>Branch</label>
                                <input type="text" className="form-control" value={formData.branch} onChange={e => setFormData({ ...formData, branch: e.target.value })} placeholder="e.g. Computer Science" />
                            </div>
                            <div className="form-group">
                                <label>Graduation Year</label>
                                <input type="number" className="form-control" value={formData.graduationYear} onChange={e => setFormData({ ...formData, graduationYear: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>CGPA</label>
                                <input type="number" step="0.01" className="form-control" value={formData.cgpa} onChange={e => setFormData({ ...formData, cgpa: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Current Semester</label>
                                <input type="number" className="form-control" value={formData.currentSemester} onChange={e => setFormData({ ...formData, currentSemester: e.target.value })} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Skills & Interests</h3>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label>Skills (comma separated)</label>
                            <textarea className="form-control" rows="3" value={formData.skills} onChange={e => setFormData({ ...formData, skills: e.target.value })} placeholder="Python, React, Data Analysis..." required />
                        </div>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label>Interests</label>
                            <input type="text" className="form-control" value={formData.interests} onChange={e => setFormData({ ...formData, interests: e.target.value })} placeholder="Web Development, AI, Cloud..." />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Projects & Experience</h3>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label>Major Projects</label>
                            <textarea className="form-control" rows="2" value={formData.projects} onChange={e => setFormData({ ...formData, projects: e.target.value })} />
                        </div>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label>Internships</label>
                            <textarea className="form-control" rows="2" value={formData.internships} onChange={e => setFormData({ ...formData, internships: e.target.value })} />
                        </div>
                    </div>

                    <div className="form-sections">
                        <h3>Social Links</h3>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-group">
                                <label>LinkedIn URL</label>
                                <input type="url" className="form-control" value={formData.linkedinUrl} onChange={e => setFormData({ ...formData, linkedinUrl: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>GitHub URL</label>
                                <input type="url" className="form-control" value={formData.githubUrl} onChange={e => setFormData({ ...formData, githubUrl: e.target.value })} />
                            </div>
                        </div>
                    </div>

                    <div className="form-actions" style={{ display: 'flex', gap: '16px', marginTop: '40px' }}>
                        <button type="submit" className="btn-primary" disabled={saving} style={{ flex: 1, padding: '14px' }}>
                            {saving ? 'Saving...' : 'Save Profile'}
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setViewMode(true)} style={{ padding: '0 32px' }}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudentProfile;
