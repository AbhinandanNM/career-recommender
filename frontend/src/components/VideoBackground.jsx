import React from 'react';

const VideoBackground = () => {
    return (
        <div className="video-bg-container">
            <video className="video-bg" autoPlay loop muted playsInline>
                <source src="/background.mp4" type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            <div className="video-overlay"></div>
        </div>
    );
};

export default VideoBackground;
