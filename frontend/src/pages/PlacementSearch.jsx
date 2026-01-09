import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import CandidateCard from '../components/CandidateCard';
import './PlacementSearch.css';

const PlacementSearch = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        skill: '',
        minCgpa: '',
        branch: ''
    });

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            const res = await API.searchCandidates(filters);
            if (res.success) {
                setStudents(res.candidates);
            }
        } catch (err) {
            console.error('Search failed', err);
        } finally {
            setLoading(false);
        }
    };

    const handleContact = (studentId) => {
        navigate(`/messages?to=${studentId}`);
    };



    return (
        <div className="placement-page">
            <Navbar />
            <div className="container" style={{ marginTop: '40px', paddingBottom: '100px' }}>
                <header className="page-header" style={{ marginBottom: '60px' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '600' }}>Candidate Search</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Search and analyze institutional talent for strategic placements.</p>
                </header>

                <div className="search-controls glass-panel" style={{ padding: '32px', marginBottom: '48px' }}>
                    <form onSubmit={handleSearch} className="grid grid-3" style={{ alignItems: 'end', gap: '20px' }}>
                        <div className="form-group">
                            <label>Technical Competency (Skill)</label>
                            <input type="text" className="form-control" placeholder="e.g. Python" value={filters.skill} onChange={e => setFilters({ ...filters, skill: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Minimum Academic Standing (CGPA)</label>
                            <input type="number" step="0.1" className="form-control" placeholder="e.g. 8.5" value={filters.minCgpa} onChange={e => setFilters({ ...filters, minCgpa: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Academic Branch</label>
                            <input type="text" className="form-control" placeholder="e.g. CSE" value={filters.branch} onChange={e => setFilters({ ...filters, branch: e.target.value })} />
                        </div>
                        <button type="submit" className="btn-primary" style={{ height: '50px' }}>Search Candidates</button>
                    </form>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '100px' }}>
                        <div className="loading-spinner"></div>
                        <p style={{ marginTop: '20px', color: 'var(--text-muted)' }}>Filtering Metadata...</p>
                    </div>
                ) : (
                    <div className="candidate-grid">
                        {students.length > 0 ? students.map(student => (
                            <CandidateCard
                                key={student._id}
                                student={student}
                                onContact={handleContact}
                            />
                        )) : (
                            <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '60px' }}>
                                <p style={{ color: 'var(--text-muted)' }}>No candidates match the specified search criteria.</p>
                            </div>
                        )}
                    </div>
                )}


            </div>
        </div>
    );
};

export default PlacementSearch;
