import React from 'react';
import './CandidateCard.css';

const CandidateCard = ({ student, onContact }) => {
    const handleContact = () => {
        if (onContact) {
            onContact(student.user?._id || student.user_id);
        }
    };

    return (
        <div className="candidate-card glass-panel">
            <div className="candidate-header">
                <div>
                    <h3>{student.user?.name || student.name}</h3>
                    <span className="degree-info">{student.degree} • {student.branch}</span>
                </div>
                <div className="cgpa-display">
                    <div className="cgpa-value">{student.cgpa}</div>
                    <div className="cgpa-label">Current CGPA</div>
                </div>
            </div>

            <div className="candidate-skills">
                <div className="skills-label">Verified Skills</div>
                <div className="tech-tags">
                    {student.skills?.map(skill => (
                        <span key={skill} className="skill-tag">{skill}</span>
                    ))}
                </div>
            </div>

            {student.projects && (
                <div className="candidate-projects">
                    <div className="section-label">Projects</div>
                    <p className="truncate-text">{student.projects}</p>
                </div>
            )}

            {student.internships && (
                <div className="candidate-experience">
                    <div className="section-label">Experience</div>
                    <p className="truncate-text">{student.internships}</p>
                </div>
            )}

            <button className="btn-secondary contact-btn" onClick={handleContact}>
                Contact Student
            </button>
        </div>
    );
};

export default CandidateCard;
