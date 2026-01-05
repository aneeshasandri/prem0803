import React from 'react';

const TruncateText = ({ text, limit }) => {
  const truncatedText = text.length > limit 
    ? `${text.substring(0, limit)}...` 
    : text;

  return <h3>{truncatedText}</h3>;
};

export default TruncateText;