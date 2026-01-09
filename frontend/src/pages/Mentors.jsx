import React from 'react';
import Navbar from '../components/Navbar';
import MentorDiscovery from '../components/MentorDiscovery';

const Mentors = () => {
    return (
        <div className="mentors-page">
            <Navbar />
            <div className="container" style={{ padding: '40px 20px' }}>
                <MentorDiscovery />
            </div>
        </div>
    );
};

export default Mentors;
