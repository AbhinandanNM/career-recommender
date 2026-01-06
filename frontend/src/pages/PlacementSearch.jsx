import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import './PlacementSearch.css';

const PlacementSearch = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [filters, setFilters] = useState({
        skills: '',
        degree: '',
        graduationYear: '',
        minCgpa: ''
    });
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        // Initial search
        handleSearch();
    }, []);

    const handleSearch = async () => {
        setLoading(true);
        setSearched(true);
        try {
            const response = await API.searchCandidates({
                skills: filters.skills,
                degree: filters.degree,
                graduationYear: filters.graduationYear,
                minCgpa: filters.minCgpa
            });
            if (response.success && response.candidates) {
                setCandidates(response.candidates);
            } else {
                setCandidates([]);
            }
        } catch (error) {
            console.error('Search error', error);
            alert('Error searching candidates');
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (receiverId, name) => {
        const message = prompt(`Send message to ${name}:`);
        if (message) {
            try {
                await API.sendPlacementMessage({
                    receiverId,
                    subject: 'Placement Opportunity',
                    content: message,
                    messageType: 'announcement'
                });
                alert('Message sent successfully!');
            } catch (error) {
                alert('Error sending message: ' + error.message);
            }
        }
    };

    const handleViewProfile = (userId) => {
        // This functionality was just an alert in the original
        alert('Profile viewing functionality - Student ID: ' + userId);
    };

    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.id]: e.target.value });
    };

    if (!user || user.role !== 'placement_officer') return null;

    return (
        <div className="container">
            <button className="logout-btn-place" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
            <div className="placement-header">
                <h1>🏢 Search Candidates</h1>
                <p>{user.email}</p>
            </div>

            <div className="search-filters">
                <h3>Filter Candidates</h3>
                <div className="grid grid-2">
                    <div className="form-group">
                        <label htmlFor="skills">Skills</label>
                        <input type="text" id="skills" className="form-control" placeholder="e.g., Python, Java"
                            value={filters.skills} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="degree">Degree</label>
                        <select id="degree" className="form-control" value={filters.degree} onChange={handleChange}>
                            <option value="">All Degrees</option>
                            <option value="B.Tech">B.Tech</option>
                            <option value="M.Tech">M.Tech</option>
                            <option value="BCA">BCA</option>
                            <option value="MCA">MCA</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="graduationYear">Graduation Year</label>
                        <input type="number" id="graduationYear" className="form-control" placeholder="e.g., 2024"
                            value={filters.graduationYear} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="minCgpa">Minimum CGPA</label>
                        <input type="number" id="minCgpa" className="form-control" step="0.1" placeholder="e.g., 7.0"
                            value={filters.minCgpa} onChange={handleChange} />
                    </div>
                </div>
                <button className="btn btn-primary" onClick={handleSearch}>Search Candidates</button>
            </div>

            <div id="resultsContainer">
                {loading ? (
                    <p style={{ textAlign: 'center', color: '#fff' }}>Searching...</p>
                ) : !searched ? (
                    <div className="glass-card" style={{ textAlign: 'center', color: '#aaa' }}>Use filters above to search for candidates</div>
                ) : candidates.length === 0 ? (
                    <div className="glass-card" style={{ textAlign: 'center', color: '#aaa' }}>No candidates found matching your criteria</div>
                ) : (
                    <>
                        <p style={{ color: '#aaa', marginBottom: '20px' }}>Found {candidates.length} candidate(s)</p>
                        {candidates.map(candidate => {
                            const skills = Array.isArray(candidate.skills) ? candidate.skills :
                                (typeof candidate.skills === 'string' ? JSON.parse(candidate.skills || '[]') : []);

                            return (
                                <div key={candidate.user_id} className="candidate-card">
                                    <div className="candidate-header">
                                        <div className="candidate-name">{candidate.first_name} {candidate.last_name}</div>
                                        <div className="cgpa-badge">CGPA: {candidate.cgpa}</div>
                                    </div>
                                    <div className="candidate-details">
                                        <div>📧 {candidate.email}</div>
                                        <div>🎓 {candidate.degree} - {candidate.branch}</div>
                                        <div>📅 Class of {candidate.graduation_year}</div>
                                        <div>🏫 {candidate.college}</div>
                                    </div>
                                    {skills.length > 0 && (
                                        <div style={{ marginTop: '15px' }}>
                                            <strong>Skills:</strong>
                                            <div className="skills-list">
                                                {skills.map((skill, i) => <span key={i} className="skill-badge">{skill}</span>)}
                                            </div>
                                        </div>
                                    )}
                                    <div className="action-btns">
                                        <button className="btn btn-primary" onClick={() => handleSendMessage(candidate.user_id, `${candidate.first_name} ${candidate.last_name}`)}>
                                            Send Message
                                        </button>
                                        <button className="btn btn-secondary" onClick={() => handleViewProfile(candidate.user_id)}>
                                            View Full Profile
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </div>
    );
};

export default PlacementSearch;
