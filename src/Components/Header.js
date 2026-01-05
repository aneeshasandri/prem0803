import React, { useCallback, useEffect, useState } from 'react';
import { Navbar, Nav, NavDropdown, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { get, post, put } from './rest';
import DOMPurify from 'dompurify';
import { format, isToday, isThisWeek, parseISO } from 'date-fns';

function Header({ toggleSidebar }) {
    const authorid = localStorage.getItem("authorid");
    const authorname = localStorage.getItem("authorname");
    const authorrole = localStorage.getItem("rolename");
    const [notifications, setNotifications] = useState([]);
    const [notificationsCount, setNotificationsCount] = useState(0);
    const [messsages, setMessages] = useState([]);
    const [messagesCount, setMessagesCount] = useState(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false); 
    const [menuData, setMenuData] = useState([]);
    const [superMenuData, setSuperMenuData] = useState([]);
    const [activitiesList, setActivitiesList] = useState([]);
    const roletype = localStorage.getItem("roletype");
    const [activeItemIndex, setActiveItemIndex] = useState(null); 
    const [openGroupId, setOpenGroupId] = useState(null);

    const handleLogout = () => {
        if (authorid) {
            localStorage.removeItem("authorid");
            localStorage.removeItem("authorname");
            localStorage.removeItem("roleid");
            localStorage.removeItem("roletype");
            localStorage.removeItem("rolename");
            // localStorage.removeItem("organizationid");
            window.location.href = "/";
        }
    };

    const fetchNotifications = async () => {
        try {
            const response = await get('notifications');
            const authorId = localStorage.getItem("authorid");
            const notificationslist = response.response.filter(qun => qun.user && qun.user.id === authorId && qun.isRead === false && (qun.type === 'quizcalendar'|| qun.type === 'subscription' || qun.type === 'enquiries'));
            const messageslist = response.response.filter(qun => qun.user && qun.user.id === authorId && qun.isRead === false && (qun.type === 'chat' ));
            // Sort notifications by creation date in descending order
            notificationslist.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            messageslist.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            setNotifications(notificationslist);
            setMessages(messageslist);
            setNotificationsCount(notificationslist.length);
            setMessagesCount(messageslist.length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };
    const handleNotificationClick = async (notification) => {
        try {
            const formData = {
                isRead : true
            }
            
            // Update the notification to mark it as read
            await put(`notifications/${notification.id}`, formData);
            
            // Fetch the notifications again to update the list
            fetchNotifications();
            
            // Handle the link navigation
            if (notification.link) {
                if (notification.link.startsWith('http')) {
                    window.open(notification.link, '_blank');
                } else {
                    // Handle internal links
                    if (notification.type && notification.type === "quizcalendar") {
                        window.location.href = "/assignedquiz";
                    } else {
                        window.location.href = notification.link;
                    }
                }
            }
        } catch (error) {
            console.error('Error updating notification:', error);
        }
    };
    const formatCreatedAt = (dateString) => {
      try {
          const date = new Date(dateString);
          if (isNaN(date.getTime())) {
              throw new Error("Invalid date");
          }
  
          if (isToday(date)) {
              return format(date, 'HH:mm'); // Show time without seconds if the date is today
          }
  
          if (isThisWeek(date)) {
              return format(date, 'EEEE, MMM d'); // Show week day and date if the date is in the same week
          }
  
          return format(date, 'EEE, MMM d'); // Show date and week day for other dates
      } catch (error) {
          console.error("Error parsing date:", error);
          return "Invalid date"; // Fallback for invalid dates
      }
  };
  
  const fetchMenuData = useCallback(async () => {
    try {
        const userRoleId = localStorage.getItem("roleid");
        const response = await get(`roleactivity/role/${userRoleId}`);
        const sortedMenuData = response.response.sort((a, b) => a.activity_group?.index - b.activity_group?.index);
        setMenuData(sortedMenuData); // Set menu data

     
    } catch (error) {
        console.error('Error fetching menu data:', error);
    }
}, []);

  const fetchOrganizationOptions = useCallback(async () => {
        try {
          
            const organizationid = localStorage.getItem("organizationid");
            const response = await get('organization');
            
            const data = response.response.filter(org => org.id === organizationid);
            const plan = data.map(plan => plan.subscriptionType ? plan.subscriptionType.id :'');
            fetchGroupOptions(plan[0]);
        } catch (error) {
            console.error('Error fetching organization options:', error);
        }
      }, []);
      const fetchGroupOptions = async (plan) => {
        try {
            const response = await get('subscription_type_activity');            
            const responseData = response.response.filter(item => item.subscriptionType === plan);
            let filteredMenuData; // Declare the variable here

            if (roletype !== 'Student') {
                
                // filteredMenuData = responseData.filter(item => item.activityGroups?.roletype !== 'Student');
                filteredMenuData = responseData.filter(item => 
                    item.activityGroups?.id !== '6646060d11186b9c4822592d' && 
                    item.activityGroups?.id !== '66f2976d48530cc83b4b35d4'
                );
                
            } else {
                filteredMenuData = responseData;
            }
            // Extract activity groups and activities
            const activities = filteredMenuData.map(item => ({
                activityGroup: item.activityGroups,
                activities: item.activity
            }));
    
            // Set activities list and super menu data
            setActivitiesList(activities.map(item => item.activityGroup));
            setSuperMenuData(activities);
        } catch (error) {
            console.error('Error fetching activities options:', error);
        }
    };
    useEffect(() => {
        fetchNotifications();

        if (roletype === 'organizationadmin') {
            fetchOrganizationOptions();
        } else {
            fetchMenuData();
        }
    }, [roletype, fetchMenuData, fetchOrganizationOptions]);

const handleMobileMenuToggle = () => {
    setMobileMenuOpen(prev => !prev); // Toggle mobile menu visibility
};
const toggleSubMenu = (index) => {
    setActiveItemIndex(index === activeItemIndex ? null : index); 
};
const toggleGroup = (groupId) => {
    setOpenGroupId(prev => prev === groupId ? null : groupId);
};
const mergedMenu = [
    ...menuData.map(item => ({ ...item, source: 'menuData' })),
    ...superMenuData.map(item => ({ ...item, source: 'superMenuData' })),
  ];
  
    return (
        <>
        <Navbar expand="md" className="header-main-menu">
            <div className='d-flex align-items-center'>
             {authorname ? (
                                <h5 className="item-title me-2">{authorname}</h5>
                            ):''} <p className='mb-2'> ({authorrole}) </p>
            </div>
            <Navbar.Toggle aria-controls="responsive-navbar-nav" />
            <Navbar.Collapse id="responsive-navbar-nav" className='justify-content-between'>
                <Nav className="">
                    
                    <ul className="navbar-nav">
                        <li className="navbar-item header-search-bar">
                            <div className="input-group stylish-input-group">
                           
                            </div>
                        </li>
                    </ul>
                </Nav>
                <Nav className="ms-auto navbar-nav header-message">
                <NavDropdown className='navbar-nav-link mx-4' title={
                        <>
                            <i className="far fa-comment"></i>
                            {messagesCount > 0 && <span className='header-number'>{messagesCount}</span>}
                        </>
                    } id="message-nav-dropdown">
                      <div style={{height:400, overflowY: 'scroll'}}>
                        <h6 className="item-title d-md-none text-16 mg-l-10">Messages</h6>
                        <div className="item-header">
                            <h6 className="item-title">{messagesCount} Messages</h6>
                        </div>
                        {messsages.length > 0 ? (
                                messsages.map(notification => (
                                    <Dropdown.Item key={notification.id} onClick={() => handleNotificationClick(notification)}>
                                        <div>
                                            <ul className="item-content">
                                                <li>
                                                    <div className="media">
                                                        <div className="item-title">

                                                            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(notification.message) }}></div>
                                                            {notification.link && (
                                                                notification.link.startsWith('http') ? (
                                                                    <a href={notification.link} target="_blank" rel="noopener noreferrer">Click here</a>
                                                                ) : (
                                                                    notification.type && notification.type === "chat" ? (
                                                                        
                                                                        <Link to={notification.link}>Check and Reply - Click here</Link>
                                                                    ) : (
                                                                        <>
                                                                        <Link to={notification.link}>Get Your Link - Click here</Link>
                                                                        
                                                                        </>
                                                                    )
                                                                )
                                                            )}
                                                            <p className="item-time">{formatCreatedAt(notification.createdAt)}</p>
                                                            
                                                        </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        </div>
                                    </Dropdown.Item>
                                ))
                            ) : (
                                <Dropdown.Item>
                                    <div>
                                        <ul className="item-content">
                                            <li>
                                                <p>No messages available.</p>
                                            </li>
                                        </ul>
                                    </div>
                                </Dropdown.Item>
                            )}
                        </div>
                    </NavDropdown>
                    <NavDropdown className='navbar-nav-link mx-4' title={
                        <>
                            <i className="far fa-bell"></i>
                            {notificationsCount > 0 && <span className='header-number'>{notificationsCount}</span>}
                        </>
                    } id="message-nav-dropdown">
                      <div style={{height:400, overflowY: 'scroll'}}>
                        <h6 className="item-title d-md-none text-16 mg-l-10">Notifications</h6>
                        <div className="item-header">
                            <h6 className="item-title">{notificationsCount} Notifications</h6>
                        </div>
                        {notifications.length > 0 ? (
                                notifications.map(notification => (
                                    <Dropdown.Item key={notification.id} onClick={() => handleNotificationClick(notification)}>
                                        <div>
                                            <ul className="item-content">
                                                <li>
                                                    <div className="media">
                                                        <div className="item-title">
                                                            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(notification.message) }}></div>
                                                            {notification.link && (
                                                                notification.link.startsWith('http') ? (
                                                                    <a href={notification.link} target="_blank" rel="noopener noreferrer">Click here</a>
                                                                ) : (
                                                                    notification.type && notification.type === "enquiries" ? (                                                                        
                                                                        <Link to={notification.link}>Check Now</Link>
                                                                    ) : (
                                                                        <Link to={notification.link}>Get Your Link - Click here</Link>
                                                                    )
                                                                )
                                                            )}
                                                            <p className="item-time">{formatCreatedAt(notification.createdAt)} - {notification.isRead === false ? "New" : notification.isRead === true ? "Seen" : "No value"}</p>

                                                        </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        </div>
                                    </Dropdown.Item>
                                ))
                            ) : (
                                <Dropdown.Item>
                                    <div>
                                        <ul className="item-content">
                                            <li>
                                                <p>No Notifications available.</p>
                                            </li>
                                        </ul>
                                    </div>
                                </Dropdown.Item>
                            )}
                        </div>
                    </NavDropdown>
                    <NavDropdown title={
                        <div className="navbar-item dropdown header-admin">
                            <a className="navbar-nav-link dropdown-toggle" href="#!" role="button" data-toggle="dropdown" aria-expanded="false">
                                
                                <div className="admin-img px-4">
                                    <i className='fa-regular fa-user'></i>
                                </div>
                            </a>
                        </div>
                    } id="user-nav-dropdown">
                        <NavDropdown.Item className="admin-title">
                {authorname ? (
                    <h5 className="item-title">{authorname}</h5>
                ):''}
                    <span>{authorrole}</span>
                </NavDropdown.Item>
                        <NavDropdown.Item as={Link} to={`/profile?id=${authorid}`}>
                            <i className="fa-solid fa-user"></i>My Profile
                        </NavDropdown.Item>
                        <NavDropdown.Item as={Link} to={`/updateprofile?id=${authorid}`}>
                            <i className="fa fa-gear"></i>Edit Profile
                        </NavDropdown.Item>
                        <NavDropdown.Item as={Link} to={`/changepassword?id=${authorid}`}>
                            <i className="fa fa-unlock"></i>Update Password
                        </NavDropdown.Item>
                        <NavDropdown.Item as={Link} to={`/academicyear?id=${authorid}`}>
                            <i className="fa fa-calendar"></i>Academic Year
                        </NavDropdown.Item>
                        <NavDropdown.Item href="#!" id='logout' onClick={handleLogout}>
                            <i className="fa-solid fa-power-off"></i>Log Out
                        </NavDropdown.Item>
                    </NavDropdown>
                </Nav>
            </Navbar.Collapse>
          {/* Mobile Toggle Button */}
          <button 
                    className="toggle-button mobile-toggle" 
                    onClick={handleMobileMenuToggle}
                >
                    ☰
                </button>

                {/* Mobile Menu Items */}
                {mobileMenuOpen && (
                    <div className="mobile-menu-content">
                        <ul className="nav nav-mobile-menu">
                        {mergedMenu.map((item, index) => {
                            const isActive = index === activeItemIndex;
                            const group = item.source === 'menuData' ? item.activity_group : item.activityGroup;
                            const subItems = item.source === 'menuData' ? item.activity : item.activities;

                            return (
                                <li className="nav-item sidebar-nav-item" key={group._id}>
                                <a
                                    href="#"
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                    onClick={(e) => {
                                    e.preventDefault();
                                    toggleSubMenu(index);
                                    }}
                                >
                                    <i className={`fa fa-${group.icon}`}></i>
                                    <span>{group.name}</span>
                                </a>

                                {isActive && subItems && (
                                    <ul className="nav sub-group-menu sub-group-active">

                                    {subItems.map((subItem) => (
                                        <li className="nav-item" key={subItem._id}>
                                        <a href={subItem.url} className="nav-link">
                                            <i className="fas fa-angle-right"></i>{subItem.name}
                                        </a>
                                        </li>
                                    ))}
                                    </ul>
                                )}
                                </li>
                            );
                        })}

                            <li className="nav-item">
                                <button className="nav-link" onClick={handleLogout}>Log Out</button>
                            </li>
                        </ul>
                    </div>
                )}
        </Navbar>
        
              </>
    );
}

export default Header;
