import React, { useState, useEffect } from 'react';
import { API } from '../services/api';
import AchievementCard from './AchievementCard';
import './ProfessionalFeed.css';

const ProfessionalFeed = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ domain: '', type: '', sortBy: 'trending' });

    const fetchFeed = async () => {
        setLoading(true);
        try {
            const data = await API.getAchievementFeed(filter);
            if (data.success) {
                setPosts(data.posts);
            }
        } catch (error) {
            console.error('Error fetching feed:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeed();
    }, [filter]);

    const handleDelete = (postId) => {
        setPosts(posts.filter(p => p._id !== postId));
    };

    return (
        <div className="professional-feed">
            <div className="feed-header">
                <h2>Achievement Feed</h2>
                <div className="feed-filters">
                    <select onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
                        <option value="">All Types</option>
                        <option value="Certification">Certifications</option>
                        <option value="Project">Projects</option>
                        <option value="Internship">Internships</option>
                        <option value="Academic Milestone">Academic</option>
                    </select>
                    <select onChange={(e) => setFilter({ ...filter, sortBy: e.target.value })}>
                        <option value="trending">Trending</option>
                        <option value="latest">Latest</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="loader">Loading achievements...</div>
            ) : (
                <div className="feed-container">
                    {posts.length === 0 && <p className="empty-feed">No achievements found yet. Be the first to post!</p>}
                    {posts.map(post => (
                        <AchievementCard
                            key={post._id}
                            post={post}
                            onDelete={handleDelete}
                            showActions={true}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProfessionalFeed;
