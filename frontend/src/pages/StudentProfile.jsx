import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import './StudentProfile.css';

const StudentProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', phone: '', college: '', degree: '',
        branch: '', graduationYear: '', cgpa: '', currentSemester: '',
        interests: '', internships: '', projects: ''
    });
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);

    const COMMON_SKILLS = [
        'Python', 'Java', 'C++', 'JavaScript', 'React', 'Node.js', 'HTML/CSS',
        'SQL', 'MongoDB', 'Data Analysis', 'Machine Learning', 'AWS', 'Docker',
        'Git', 'Communication', 'Problem Solving', 'Leadership'
    ];

    useEffect(() => {
        if (skillInput.trim()) {
            const lowerInput = skillInput.toLowerCase();
            const filtered = COMMON_SKILLS.filter(s =>
                s.toLowerCase().includes(lowerInput) && !skills.includes(s)
            );
            setSuggestions(filtered);
        } else {
            setSuggestions([]);
        }
    }, [skillInput, skills]);

    useEffect(() => {
        if (!user || user.role !== 'student') {
            // navigate('/');
            return; // handled mostly by PrivateRoute but double check
        }

        const loadProfile = async () => {
            try {
                const response = await API.getStudentProfile(user.id);
                if (response.success && response.profile) {
                    const p = response.profile;
                    setFormData({
                        firstName: p.first_name || '',
                        lastName: p.last_name || '',
                        phone: p.phone || '',
                        college: p.college || '',
                        degree: p.degree || '',
                        branch: p.branch || '',
                        graduationYear: p.graduation_year || '',
                        cgpa: p.cgpa || '',
                        currentSemester: p.current_semester || '',
                        interests: p.interests || '',
                        internships: p.internships || '',
                        projects: p.projects || ''
                    });

                    if (p.skills) {
                        try {
                            const loadedSkills = typeof p.skills === 'string' ? JSON.parse(p.skills) : p.skills;
                            if (Array.isArray(loadedSkills)) {
                                setSkills(loadedSkills);
                            }
                        } catch (e) {
                            console.error("Skills parse error", e);
                        }
                    }
                }
            } catch (error) {
                console.log("No profile found", error);
            } finally {
                setLoading(false);
            }
        };
        loadProfile();
    }, [user, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };



    const removeSkill = (skillToRemove) => {
        if (window.confirm('Remove this skill?')) {
            setSkills(skills.filter(s => s !== skillToRemove));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (skills.length === 0) {
            alert('Please add at least one skill');
            return;
        }

        const profileData = {
            ...formData,
            graduationYear: parseInt(formData.graduationYear),
            currentSemester: formData.currentSemester ? parseInt(formData.currentSemester) : null,
            cgpa: parseFloat(formData.cgpa),
            skills: skills
        };

        try {
            const res = await API.saveStudentProfile(profileData);
            if (res.success) {
                alert('Profile saved successfully!');
                navigate('/dashboard');
            } else {
                alert('Error: ' + res.message);
            }
        } catch (error) {
            alert('Error saving profile: ' + error.message);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <button className="logout-btn-abs" onClick={() => { logout(); navigate('/login'); }}>Logout</button>

            <div className="container">
                <div className="profile-header">
                    <div className="profile-photo">👨‍🎓</div>
                    <h2>Student Profile</h2>
                    <p>{user?.email}</p>
                </div>

                <div className="glass-card">
                    <form onSubmit={handleSubmit}>
                        <h3 className="section-title" style={{ marginTop: 0 }}>Personal Information</h3>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="firstName">First Name *</label>
                                <input type="text" id="firstName" className="form-control" required value={formData.firstName} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="lastName">Last Name *</label>
                                <input type="text" id="lastName" className="form-control" required value={formData.lastName} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="email">Email *</label>
                                <input type="email" id="email" className="form-control" readOnly value={user?.email || ''} style={{ opacity: 0.7 }} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="phone">Phone Number</label>
                                <input type="tel" id="phone" className="form-control" value={formData.phone} onChange={handleChange} />
                            </div>
                        </div>

                        <h3 className="section-title">Academic Information</h3>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="college">College/University *</label>
                                <input type="text" id="college" className="form-control" required value={formData.college} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="degree">Degree *</label>
                                <select id="degree" className="form-control" required value={formData.degree} onChange={handleChange} style={{ appearance: 'auto' }}>
                                    <option value="">Select Degree</option>
                                    <option value="B.Tech">B.Tech</option>
                                    <option value="B.Sc">B.Sc</option>
                                    <option value="BCA">BCA</option>
                                    <option value="M.Tech">M.Tech</option>
                                    <option value="M.Sc">M.Sc</option>
                                    <option value="MCA">MCA</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="branch">Branch/Specialization *</label>
                                <input type="text" id="branch" className="form-control" placeholder="e.g., Computer Science" required value={formData.branch} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="graduationYear">Graduation Year *</label>
                                <input type="number" id="graduationYear" className="form-control" min="2020" max="2030" required value={formData.graduationYear} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-2">
                            <div className="form-group">
                                <label htmlFor="cgpa">CGPA/Percentage *</label>
                                <input type="number" id="cgpa" className="form-control" step="0.01" min="0" max="10" required value={formData.cgpa} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="currentSemester">Current Semester</label>
                                <select id="currentSemester" className="form-control" value={formData.currentSemester} onChange={handleChange} style={{ appearance: 'auto' }}>
                                    <option value="">Select Semester</option>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}th Semester</option>)}
                                </select>
                            </div>
                        </div>

                        <h3 className="section-title">Skills & Interests</h3>
                        <div className="form-group">
                            <label>Technical Skills *</label>
                            <div className="skills-container">
                                {skills.map((skill, index) => (
                                    <span key={index} className="skill-tag" onClick={() => removeSkill(skill)}>
                                        {skill} <span style={{ marginLeft: '5px', opacity: 0.7 }}>×</span>
                                    </span>
                                ))}
                            </div>

                            <div className="skill-input-group" style={{ position: 'relative', marginTop: '10px' }}>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Type a skill (e.g. Python)"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                if (skillInput.trim() && !skills.includes(skillInput.trim())) {
                                                    setSkills([...skills, skillInput.trim()]);
                                                    setSkillInput('');
                                                }
                                            }
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() => {
                                            if (skillInput.trim() && !skills.includes(skillInput.trim())) {
                                                setSkills([...skills, skillInput.trim()]);
                                                setSkillInput('');
                                            }
                                        }}
                                    >
                                        Add
                                    </button>
                                </div>

                                {suggestions.length > 0 && (
                                    <div className="suggestions-dropdown" style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: 0,
                                        width: '100%',
                                        backgroundColor: 'white',
                                        border: '1px solid #ddd',
                                        borderRadius: '4px',
                                        zIndex: 10,
                                        maxHeight: '150px',
                                        overflowY: 'auto',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}>
                                        {suggestions.map(s => (
                                            <div
                                                key={s}
                                                style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                className="suggestion-item"
                                                onClick={() => {
                                                    setSkills([...skills, s]);
                                                    setSkillInput('');
                                                    setSuggestions([]);
                                                }}
                                            >
                                                {s}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="interests">Career Interests</label>
                            <textarea id="interests" className="form-control" rows="4"
                                placeholder="e.g., Software Development, Data Science, AI/ML, Web Development..."
                                value={formData.interests} onChange={handleChange}></textarea>
                        </div>

                        <h3 className="section-title">Experience & Projects</h3>
                        <div className="form-group">
                            <label htmlFor="internships">Internship Experience</label>
                            <textarea id="internships" className="form-control" rows="3"
                                placeholder="List your internship experiences..."
                                value={formData.internships} onChange={handleChange}></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="projects">Projects</label>
                            <textarea id="projects" className="form-control" rows="4"
                                placeholder="Describe your key projects..."
                                value={formData.projects} onChange={handleChange}></textarea>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                            <button type="submit" className="btn btn-primary">Save Profile</button>
                            <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                                Go to Dashboard
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;
