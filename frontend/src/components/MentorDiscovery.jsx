import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../services/api';
import BookingModal from './BookingModal';

const MentorDiscovery = () => {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMentor, setSelectedMentor] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMentors = async () => {
            try {
                const res = await API.getMentors();
                if (res.success) {
                    setMentors(res.mentors);
                }
            } catch (err) {
                console.error('Error fetching mentors:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMentors();
    }, []);

    const handleMessage = (mentorId) => {
        navigate(`/messages?to=${mentorId}`);
    };

    if (loading) return <div className="loader">Finding available mentors...</div>;

    return (
        <div className="mentor-discovery-container">
            <h2 style={{ marginBottom: '24px' }}>Expert Mentors</h2>
            <div className="container" style={{ padding: 0 }}>
                <div className="mentor-grid grid-3">
                    {mentors.length === 0 && <p className="text-muted">No mentors available at the moment.</p>}
                    {mentors.map(mentor => (
                        <div key={mentor.user._id} className="mentor-card glass-panel" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                <img
                                    src={mentor.user.avatar ? (mentor.user.avatar.startsWith('http') ? mentor.user.avatar : `http://localhost:5000${mentor.user.avatar}`) : (mentor.user.display_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.user.name}`)}
                                    alt={mentor.user.name}
                                    style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', background: 'var(--glass-border)' }}
                                    onError={(e) => e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.user.name}`}
                                />
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{mentor.user.name}</h4>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)', marginTop: '4px' }}>{mentor.title || 'Professional Mentor'}</div>
                                </div>
                            </div>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 0 20px', lineHeight: '1.5', flex: 1 }}>
                                {mentor.bio ? (mentor.bio.length > 100 ? mentor.bio.substring(0, 100) + '...' : mentor.bio) : 'No bio available.'}
                            </p>
                            <div style={{ display: 'flex', gap: '12px', marginTop: 'auto' }}>
                                <button className="btn-primary" style={{ flex: 1 }} onClick={() => handleMessage(mentor.user._id)}>Message</button>
                                <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedMentor(mentor)}>Book Session</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {selectedMentor && (
                <BookingModal
                    mentor={selectedMentor}
                    onClose={() => setSelectedMentor(null)}
                />
            )}
        </div>
    );
};

export default MentorDiscovery;
