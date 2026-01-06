import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import './MentorProfile.css';

const MentorProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '', bio: '', company: '', position: '', experienceYears: '',
        expertiseAreas: '', qualifications: '', certifications: '',
        priceSingle: '499', priceMonthly: '1999', pricePackage: '4999'
    });

    // NOTE: The original HTML did not load existing profile data, so we follow suit.
    // If the backend supports fetching mentor profile, we should add it here.
    // However, looking at the code, only saveMentorProfile was used in the HTML.

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const profileData = {
            title: formData.title,
            bio: formData.bio,
            company: formData.company,
            position: formData.position,
            experienceYears: formData.experienceYears,
            expertiseAreas: formData.expertiseAreas.split(',').map(s => s.trim()),
            qualifications: formData.qualifications,
            certifications: formData.certifications,
            pricingSingleSession: formData.priceSingle,
            pricingMonthly: formData.priceMonthly,
            pricingPackage: formData.pricePackage
        };

        try {
            const response = await API.saveMentorProfile(profileData);
            if (response.success) {
                alert('Profile saved successfully!');
            } else {
                alert('Error: ' + response.message);
            }
        } catch (error) {
            alert('Error saving profile: ' + error.message);
        }
    };

    if (!user || user.role !== 'mentor') return null;

    return (
        <div>
            <button className="logout-btn-mentor" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
            <div className="container">
                <div className="mentor-header">
                    <div className="mentor-photo">👨‍🏫</div>
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                    <div className="stats-row">
                        <div className="stat-item">
                            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>0</div>
                            <div style={{ fontSize: '13px' }}>Followers</div>
                        </div>
                        <div className="stat-item">
                            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>0</div>
                            <div style={{ fontSize: '13px' }}>Students Mentored</div>
                        </div>
                        <div className="stat-item">
                            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>0.0</div>
                            <div style={{ fontSize: '13px' }}>Reputation</div>
                        </div>
                    </div>
                </div>

                <div className="glass-card">
                    <form onSubmit={handleSubmit}>
                        <h3 className="section-title" style={{ marginTop: 0 }}>Professional Information</h3>
                        <div className="form-group">
                            <label htmlFor="title">Professional Title *</label>
                            <input type="text" id="title" className="form-control"
                                placeholder="e.g., Senior Software Engineer at Google" required
                                value={formData.title} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label htmlFor="bio">Bio *</label>
                            <textarea id="bio" className="form-control" rows="4" placeholder="Tell students about yourself..."
                                required value={formData.bio} onChange={handleChange}></textarea>
                        </div>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="company">Company</label>
                                <input type="text" id="company" className="form-control"
                                    value={formData.company} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="position">Position</label>
                                <input type="text" id="position" className="form-control"
                                    value={formData.position} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="experienceYears">Years of Experience</label>
                                <input type="number" id="experienceYears" className="form-control" min="0"
                                    value={formData.experienceYears} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="expertiseAreas">Expertise Areas (comma-separated)</label>
                                <input type="text" id="expertiseAreas" className="form-control"
                                    placeholder="e.g., Python, AI/ML, Data Science"
                                    value={formData.expertiseAreas} onChange={handleChange} />
                            </div>
                        </div>

                        <h3 className="section-title">Qualifications & Certifications</h3>
                        <div className="form-group">
                            <label htmlFor="qualifications">Qualifications</label>
                            <textarea id="qualifications" className="form-control" rows="3"
                                placeholder="List your degrees and qualifications..."
                                value={formData.qualifications} onChange={handleChange}></textarea>
                        </div>
                        <div className="form-group">
                            <label htmlFor="certifications">Certifications</label>
                            <textarea id="certifications" className="form-control" rows="3"
                                placeholder="List your professional certifications..."
                                value={formData.certifications} onChange={handleChange}></textarea>
                        </div>

                        <h3 className="section-title">Pricing</h3>
                        <div className="grid grid-3">
                            <div className="form-group">
                                <label htmlFor="priceSingle">Single Session (₹)</label>
                                <input type="number" id="priceSingle" className="form-control"
                                    value={formData.priceSingle} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="priceMonthly">Monthly Plan (₹)</label>
                                <input type="number" id="priceMonthly" className="form-control"
                                    value={formData.priceMonthly} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="pricePackage">Placement Package (₹)</label>
                                <input type="number" id="pricePackage" className="form-control"
                                    value={formData.pricePackage} onChange={handleChange} />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                            <button type="submit" className="btn btn-primary">Save Profile</button>
                            <button type="button" className="btn btn-secondary" onClick={() => navigate('/messages')}>
                                View Messages
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default MentorProfile;
