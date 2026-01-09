import React, { useState, useRef } from 'react';
import { API } from '../services/api';
import './AvatarSelector.css';

const DEFAULT_AVATARS = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Sorelle',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Kiki',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Brooklynn'
];

const AvatarSelector = ({ currentAvatar, onUpdate, role }) => {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const [preview, setPreview] = useState(null);

    const handleDefaultSelect = async (avatarUrl) => {
        setUploading(true);
        try {
            const res = await API.updateAvatar({ avatar: avatarUrl });
            if (res.success) {
                // Update preview immediately
                setPreview(avatarUrl);
                // Call parent update callback
                if (onUpdate) {
                    onUpdate(avatarUrl);
                }
                // Show success message briefly
                setTimeout(() => setPreview(null), 1000);
            }
        } catch (err) {
            console.error('Avatar update failed', err);
            alert('Failed to update avatar');
        } finally {
            setUploading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        // Start preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload
        const formData = new FormData();
        formData.append('avatar', file);

        setUploading(true);
        try {
            const res = await API.updateAvatar(formData);
            if (res.success && res.avatar) {
                // Determine full URL if it's a relative path from backend
                const fullUrl = res.avatar.startsWith('http') ? res.avatar : `http://localhost:5000${res.avatar}`;

                // Call parent update callback
                if (onUpdate) {
                    onUpdate(fullUrl);
                }

                // Clear preview after a brief moment
                setTimeout(() => setPreview(null), 1000);
            }
        } catch (err) {
            console.error('File upload failed', err);
            alert('Failed to upload image. Max size 5MB.');
            setPreview(null);
        } finally {
            setUploading(false);
        }
    };

    const displayAvatar = preview || currentAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${role || 'User'}`;

    return (
        <div className="avatar-selector glass-panel">
            <div className="current-avatar-section">
                <div className="avatar-large" style={{ backgroundImage: `url(${displayAvatar})` }}>{uploading && <div className="avatar-loader"></div>}</div>
                <div className="avatar-controls">
                    <h3>Profile Picture</h3>
                    <p className="text-muted">Choose a default look or upload your own.</p>

                    <div className="action-buttons">
                        <button className="btn-secondary btn-sm" onClick={() => fileInputRef.current.click()} disabled={uploading}>
                            Upload Photo
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleFileUpload}
                        />
                    </div>
                </div>
            </div>

            <div className="default-avatars">
                <p className="section-label">Quick Select</p>
                <div className="avatar-grid">
                    {DEFAULT_AVATARS.map((url, index) => (
                        <div
                            key={index}
                            className={`avatar-option ${currentAvatar === url ? 'selected' : ''}`}
                            onClick={() => handleDefaultSelect(url)}
                            style={{ backgroundImage: `url(${url})` }}
                        ></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AvatarSelector;
