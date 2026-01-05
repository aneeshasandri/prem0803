import React, { useState, useEffect } from "react";
import { get } from "./rest";
import DOMPurify from "dompurify";
import { Link } from "react-router-dom";
import Card from 'react-bootstrap/Card'; // Import Card component from React Bootstrap

function AssessmentsNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await get('notifications');
            const authorId = localStorage.getItem("authorid");
            const notificationsList = response.response.filter(
                (notif) => notif.user && notif.user.id === authorId
            );
            setNotifications(notificationsList);
        } catch (error) {
            setError('Error fetching notifications.');
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCreatedAt = (date) => {
        // Implement your date formatting logic here
        return new Date(date).toLocaleString();
    };

    return (
        <div className="notifications-container">
            {loading ? (
                <p>Loading...</p>
            ) : error ? (
                <p>{error}</p>
            ) : notifications.length > 0 ? (
                notifications.map(notification => (
                    <Card key={notification.id} className="notification-card mb-3">
                        <Card.Body>
                            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(notification.message) }}></div>
                            {notification.link && (
                                notification.link.startsWith('http') ? (
                                    <a href={notification.link} target="_blank" rel="noopener noreferrer">Click here</a>
                                ) : (
                                    <Link to={notification.link}>Get Your Link - Click here</Link>
                                )
                            )}
                            <p className="item-time">{formatCreatedAt(notification.createdAt)}</p>
                        </Card.Body>
                    </Card>
                ))
            ) : (
                <p>No messages available.</p>
            )}
        </div>
    );
}

export default AssessmentsNotifications;
