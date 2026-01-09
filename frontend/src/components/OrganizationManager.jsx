import React, { useState, useEffect } from 'react';
import { API } from '../services/api';
import './OrganizationManager.css';

const OrganizationManager = () => {
    const [orgs, setOrgs] = useState([]);
    const [students, setStudents] = useState([]);
    const [newOrg, setNewOrg] = useState({ name: '', description: '', industry: '' });
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        try {
            const orgData = await API.getOrganizations();
            const studentData = await API.getMentoredStudents();
            if (orgData.success) setOrgs(orgData.orgs);
            if (studentData.success) setStudents(studentData.students);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateOrg = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await API.createOrganization(newOrg);
            if (res.success) {
                setNewOrg({ name: '', description: '', industry: '' });
                fetchData();
            }
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="organization-manager">
            <div className="org-setup glass-panel">
                <h3 className="section-title" style={{ marginTop: 0, borderBottom: 'none' }}>Establish Your Organization</h3>
                <p>Create a professional cluster to manage and showcase your mentored students.</p>
                <form onSubmit={handleCreateOrg}>
                    <input
                        className="form-control"
                        placeholder="Organization Name"
                        required
                        value={newOrg.name}
                        onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                    />
                    <input
                        className="form-control"
                        placeholder="Industry Focus"
                        required
                        value={newOrg.industry}
                        onChange={(e) => setNewOrg({ ...newOrg, industry: e.target.value })}
                    />
                    <textarea
                        className="form-control"
                        placeholder="Organization Mission"
                        required
                        value={newOrg.description}
                        onChange={(e) => setNewOrg({ ...newOrg, description: e.target.value })}
                    />
                    <button className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '16px' }}>
                        {loading ? 'Creating...' : 'Initialize Organization'}
                    </button>
                </form>
            </div>

            <div className="mentored-students-list glass-panel">
                <h3 className="section-title" style={{ marginTop: 0, borderBottom: 'none' }}>Mentored Professionals ({students.length})</h3>
                <div className="student-grid">
                    {students.map(student => (
                        <div key={student._id} className="student-card-mini">
                            <div className="info">
                                <strong>{student.name}</strong>
                                <span>{student.email}</span>
                            </div>
                            <button className="btn btn-secondary-outline btn-sm">View Timeline</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default OrganizationManager;
