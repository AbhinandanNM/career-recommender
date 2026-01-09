import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API } from '../services/api';
import './AchievementCard.css';

const AchievementCard = ({ post, onDelete, showActions = true }) => {
    const { user } = useAuth();
    const [likes, setLikes] = useState(post.reactionCount || 0);
    const [isLiked, setIsLiked] = useState(false); // ideally we check if user reacted
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [commentsLoaded, setCommentsLoaded] = useState(false);

    const isOwner = user && post.student && (post.student._id === user.id || post.student === user.id);

    // Image URL helper
    const getUrl = (path) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        return `http://localhost:5000${path}`;
    };

    const handleLike = async () => {
        try {
            // Optimistic update
            setLikes(prev => prev + 1);
            setIsLiked(true);
            await API.reactToAchievement(post._id, 'Like');
        } catch (err) {
            console.error("Like failed", err);
            setLikes(prev => prev - 1);
            setIsLiked(false);
        }
    };

    const toggleComments = async () => {
        if (!showComments && !commentsLoaded) {
            try {
                const res = await API.getComments(post._id);
                if (res.success) {
                    setComments(res.comments);
                    setCommentsLoaded(true);
                }
            } catch (err) {
                console.error("Load comments failed", err);
            }
        }
        setShowComments(!showComments);
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            const res = await API.addComment(post._id, newComment);
            if (res.success) {
                setComments([...comments, res.comment]);
                setNewComment('');
            }
        } catch (err) {
            console.error("Comment failed", err);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this post?")) return;
        try {
            await API.deleteAchievement(post._id);
            if (onDelete) onDelete(post._id);
        } catch (err) {
            alert("Failed to delete");
        }
    };

    return (
        <div className="achievement-card glass-card">
            <div className="card-header">
                <div className="user-info">
                    <img
                        src={getUrl(post.student?.avatar) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.student?.name}`}
                        alt="avatar"
                        className="post-avatar"
                        onError={(e) => e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.student?.name}`}
                    />
                    <div>
                        <h4 className="student-name">{post.student?.name || 'Student'}</h4>
                        <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                {isOwner && (
                    <button onClick={handleDelete} className="delete-btn" title="Delete Post">
                        ×
                    </button>
                )}
            </div>

            <div className="card-content">
                <h3 className="post-title">{post.title}</h3>
                <span className="achievement-type-badge">{post.type}</span>
                <p className="post-desc">{post.description}</p>

                {post.imageUrl && (
                    <img src={getUrl(post.imageUrl)} alt="Post content" className="post-image" />
                )}

                <div className="tags-container">
                    {post.domainTags?.map(tag => (
                        <span key={tag} className="tag-pill">{tag}</span>
                    ))}
                </div>
            </div>

            {showActions && (
                <div className="card-footer">
                    <div className="action-buttons">
                        <button onClick={handleLike} className={`action-btn ${isLiked ? 'liked' : ''}`}>
                            ❤️ {likes > 0 ? likes : 'Like'}
                        </button>
                        <button onClick={toggleComments} className="action-btn">
                            💬 Comment
                        </button>
                    </div>

                    {showComments && (
                        <div className="comments-section">
                            <div className="comments-list">
                                {comments.map(c => (
                                    <div key={c._id} className="comment-item">
                                        <strong>{c.user?.name}:</strong> {c.text}
                                    </div>
                                ))}
                            </div>
                            <form onSubmit={handlePostComment} className="comment-form">
                                <input
                                    type="text"
                                    value={newComment}
                                    onChange={e => setNewComment(e.target.value)}
                                    placeholder="Write a comment..."
                                />
                                <button type="submit">Post</button>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AchievementCard;
