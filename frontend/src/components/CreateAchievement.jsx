import React, { useState, useEffect } from 'react';
import { API } from '../services/api';
import './CreateAchievement.css';

const CreateAchievement = ({ onPostCreated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'Project',
        domainTags: '',
        proofLinks: '',
        media: null,
        mentorId: '',
        organizationId: ''
    });
    const [orgs, setOrgs] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                // Use API service here if possible, but keep simple for now
                const response = await fetch('http://localhost:5000/api/mentorship/organizations');
                const data = await response.json();
                if (data.success) setOrgs(data.orgs);
            } catch (error) {
                console.error('Error fetching orgs:', error);
            }
        };
        fetchOrgs();
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFormData({ ...formData, media: e.target.files[0] });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = new FormData();
            payload.append('title', formData.title);
            payload.append('description', formData.description);
            payload.append('type', formData.type);
            payload.append('domainTags', formData.domainTags);
            payload.append('proofLinks', formData.proofLinks);
            if (formData.media) {
                payload.append('media', formData.media);
            }
            if (formData.mentorId) payload.append('mentorId', formData.mentorId);
            if (formData.organizationId) payload.append('organizationId', formData.organizationId);

            const data = await API.createAchievement(payload);

            if (data.success) {
                alert('Achievement posted successfully!');
                setFormData({ title: '', description: '', type: 'Project', domainTags: '', proofLinks: '', media: null, mentorId: '', organizationId: '' });
                if (onPostCreated) onPostCreated();
            }
        } catch (error) {
            alert('Error creating post: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-achievement-container glass-panel">
            <h3 style={{ textAlign: 'left', marginBottom: '24px' }}>Share New Achievement</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Title</label>
                    <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="Project or Certification title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Category</label>
                    <select
                        className="form-control"
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                        <option value="Project">Project</option>
                        <option value="Certification">Certification</option>
                        <option value="Internship">Internship</option>
                        <option value="Hackathon">Hackathon</option>
                        <option value="Research">Research</option>
                        <option value="Academic Milestone">Academic Milestone</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        required
                        className="form-control"
                        rows="3"
                        placeholder="What did you achieve?"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Upload Media (Image or Video)</label>
                    <input
                        type="file"
                        className="form-control"
                        accept="image/*,video/*"
                        onChange={handleFileChange}
                    />
                    <small className="text-muted">Supported: JPG, PNG, WEBP, MP4, WEBM (Max 50MB)</small>
                </div>

                <div className="form-group" style={{ marginTop: '16px' }}>
                    <label>Proof Links / GitHub (comma separated)</label>
                    <input
                        type="text"
                        className="form-control"
                        value={formData.proofLinks}
                        onChange={(e) => setFormData({ ...formData, proofLinks: e.target.value })}
                    />
                </div>

                <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '24px' }}>
                    {loading ? 'Posting...' : 'Post Achievement'}
                </button>
            </form>
        </div>
    );
};

export default CreateAchievement;
