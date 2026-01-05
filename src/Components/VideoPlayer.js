import React, { useEffect } from 'react';

const VideoPlayer = ({ videoUrl }) => {
  useEffect(() => {
  }, [videoUrl]);

  return (
    <div>
      <video controls style={{ width: '100%' }}>
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;
