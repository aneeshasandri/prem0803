import React, { useCallback, useEffect, useState } from 'react';
import '../Assets/Icons/fonts/flaticon.css';
import '../App.css'; 
import { Button, Image } from 'react-bootstrap';
import { get } from './rest';

function Sidebar({ isOpen, toggleSidebar }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [subMenuOpen, setSubMenuOpen] = useState(false); 
    const [menuData, setMenuData] = useState([]);
    const [superMenuData, setSuperMenuData] = useState([]);
    const [activeItemIndex, setActiveItemIndex] = useState(null); 
    const [activitiesList, setActivitiesList] = useState([]);
    const [optionsGroups, setOptionsGroups] = useState([]);
    const logo = localStorage.getItem("logo");
    const organizationname = localStorage.getItem("organizationname");
    const roletype = localStorage.getItem("roletype");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [lessonsMenu, setLessonsMenu] = useState(null);

    const fetchMenuData = useCallback(async () => {
        try {
            const userRoleId = localStorage.getItem("roleid");
            const data = await get(`roleactivity/role/${userRoleId}`);
            
            const sortedMenuData = data.response.sort((a, b) => a.activity_group?.index - b.activity_group?.index);
            
            // If student, fetch only Lessons from subscription-based menus
            if (roletype === 'Student') {
                const organizationid = localStorage.getItem("organizationid");
                const orgResponse = await get('organization');
                const orgData = orgResponse.response.filter(org => org.id === organizationid);
                const plan = orgData.map(p => p.subscriptionType ? p.subscriptionType.id : '');
                
                if (plan[0]) {
                    const subscriptionResponse = await get('subscription_type_activity');
                    const subscriptionData = subscriptionResponse.response.filter(item => item.subscriptionType === plan[0]);
                    
                    // Filter to get ONLY Lessons menu - check for "Lessons" name
                    const lessonsData = subscriptionData.find(item => 
                        item.activityGroups?.name?.toLowerCase() === 'lessons'
                    );
                    
                    if (lessonsData) {
                        setLessonsMenu({
                            activityGroup: lessonsData.activityGroups,
                            activities: lessonsData.activity
                        });
                    }
                }
            }
            
            setMenuData(sortedMenuData);
        } catch (error) {
            console.error('Error fetching menu data:', error);
        }
    }, [roletype]);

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
            // Step 1: Fetch subscription-based activities
            const response = await get('subscription_type_activity');            
            const responseData = response.response.filter(item => item.subscriptionType === plan);
            
            // Step 2: Fetch role-based activities
            const userRoleId = localStorage.getItem("roleid");
            let roleActivityResponse;
            
            try {
                roleActivityResponse = await get(`roleactivity/role/${userRoleId}`);
                console.log('📋 Role Activities fetched:', roleActivityResponse.response?.length);
            } catch (error) {
                console.error('Error fetching role activities:', error);
                roleActivityResponse = { response: [] };
            }
            
            // Step 3: Filter subscription data based on role type
            let filteredMenuData;
            if (roletype !== 'Student') {
                // For non-students (teachers, OA), filter out only student-specific menus
                filteredMenuData = responseData.filter(item => 
                     item.activityGroups?.id !== '6646060d11186b9c4822592d' &&
                    item.activityGroups?.id !== '66f2976d48530cc83b4b35d4'
                );
            } else {
                // For students, show all allowed menus
                filteredMenuData = responseData;
            }
            
            // Step 4: Convert subscription data to standard format
            const subscriptionActivities = filteredMenuData.map(item => ({
                activityGroup: item.activityGroups,
                activities: item.activity || []
            }));

            // Step 5: Process role activities and group by activity_group (remove duplicates)
            const roleActivities = [];
            if (roleActivityResponse.response && roleActivityResponse.response.length > 0) {
                const groupedByActivityGroup = {};
                
                roleActivityResponse.response.forEach(item => {
                    const groupId = item.activity_group?._id;
                    const groupData = item.activity_group;
                    
                    // Only process active items with valid activity_group
                    if (groupId && groupData && item.status === true) {
                        if (!groupedByActivityGroup[groupId]) {
                            groupedByActivityGroup[groupId] = {
                                activityGroup: groupData,
                                activities: []
                            };
                        }
                        
                        // Add activities to the group (avoid duplicates)
                        if (Array.isArray(item.activity)) {
                            item.activity.forEach(act => {
                                if (act && act._id) {
                                    const activityExists = groupedByActivityGroup[groupId].activities.some(
                                        existing => existing._id === act._id
                                    );
                                    
                                    if (!activityExists) {
                                        groupedByActivityGroup[groupId].activities.push(act);
                                    }
                                }
                            });
                        }
                    }
                });
                
                // Convert grouped object to array
                roleActivities.push(...Object.values(groupedByActivityGroup));
            }

            // Step 6: Merge subscription and role activities
            const mergedActivities = [...subscriptionActivities];
            
            roleActivities.forEach(roleItem => {
                const existingIndex = mergedActivities.findIndex(subItem => 
                    subItem.activityGroup?._id === roleItem.activityGroup?._id
                );
                
                if (existingIndex >= 0) {
                    // Activity group exists in subscription, merge activities
                    const existingActivities = mergedActivities[existingIndex].activities || [];
                    const newActivities = roleItem.activities || [];
                    
                    const combinedActivities = [...existingActivities];
                    newActivities.forEach(newAct => {
                        if (!combinedActivities.some(act => act._id === newAct._id)) {
                            combinedActivities.push(newAct);
                        }
                    });
                    
                    mergedActivities[existingIndex].activities = combinedActivities;
                } else {
                    // New activity group from roleactivity, add it
                    mergedActivities.push(roleItem);
                }
            });

            // Step 7: Sort by index
            mergedActivities.sort((a, b) => {
                const indexA = a.activityGroup?.index || 999;
                const indexB = b.activityGroup?.index || 999;
                return indexA - indexB;
            });

            // Debug output
            console.log('✅ Final merged activities:', mergedActivities.length);
            mergedActivities.forEach(item => {
                console.log(`📁 ${item.activityGroup?.name}: ${item.activities?.length || 0} activities`);
            });

            setActivitiesList(mergedActivities.map(item => item.activityGroup));
            setSuperMenuData(mergedActivities);
        } catch (error) {
            console.error('Error fetching activities options:', error);
        }
    };
    
    useEffect(() => {
        const roletype = localStorage.getItem("roletype");
        if(roletype?.toLowerCase() === 'organizationadmin'){
            fetchOrganizationOptions();
        } else {
            fetchMenuData();
        }
    }, [fetchMenuData, fetchOrganizationOptions]);

    const handleToggleSidebar = () => {
        setSidebarOpen(prev => !prev);
    };
    
    const handleToggleMobileMenu = () => {
        setMobileMenuOpen(prev => !prev);
    };
    
    const toggleSubMenu = (index) => {
        setActiveItemIndex(index === activeItemIndex ? null : index); 
    };

    // Function to add "Add student to quiz" menu item
    const addQuizCohortToMenu = (menuItems) => {
        return menuItems.map(item => {
            // Check if this is the Quiz/Assessment menu (check for common quiz menu names)
            const isQuizMenu = item.activity_group?.name?.toLowerCase().includes('quiz') || 
                               item.activity_group?.name?.toLowerCase().includes('assessment');
            
            if (isQuizMenu && item.activity) {
                // Add "Add student to quiz" to the activities
                const hasQuizCohort = item.activity.some(act => act.name?.toLowerCase() === 'add student to quiz');
                
                if (!hasQuizCohort) {
                    return {
                        ...item,
                        activity: [
                            ...item.activity,
                            {
                                _id: 'quiz-cohort-custom',
                                name: 'Add student to quiz',
                                url: '/quizcohort'
                            }
                        ]
                    };
                }
            }
            return item;
        });
    };

    // Function to add "Add student to quiz" to super menu
    const addQuizCohortToSuperMenu = (menuItems) => {
        return menuItems.map(item => {
            const isQuizMenu = item.activityGroup?.name?.toLowerCase().includes('quiz') || 
                               item.activityGroup?.name?.toLowerCase().includes('assessment');
            
            if (isQuizMenu && item.activities) {
                const hasQuizCohort = item.activities.some(act => act.name?.toLowerCase() === 'add student to quiz');
                
                if (!hasQuizCohort) {
                    return {
                        ...item,
                        activities: [
                            ...item.activities,
                            {
                                _id: 'quiz-cohort-custom',
                                name: 'Add student to quiz',
                                url: '/quizcohort'
                            }
                        ]
                    };
                }
            }
            return item;
        });
    };

    // Apply the modifications to menu data
    const modifiedMenuData = addQuizCohortToMenu(menuData);
    const modifiedSuperMenuData = addQuizCohortToSuperMenu(superMenuData);

    return (
        <>
            <div className={`sidebar-main sidebar-menu-one sidebar-expand-md sidebar-expand-sm sidebar-color ${sidebarOpen || isOpen  ? 'sidebar-collapsed' : ''}`}>
                <div className="nav-bar-header-one desktop-navbar">
                    <div className="header-logo">
                        <a href="/home" target="_blank" rel="noopener noreferrer">
                            <img src={logo} alt={organizationname} style={{ height: '50px' }} />
                        </a>
                    </div>
                    <div className="toggle-button sidebar-toggle">
                        <Button type="button" className="item-link" onClick={handleToggleSidebar}>
                            <span className="btn-icon-wrap">
                                <span></span>
                                <span></span>
                                <span></span>
                            </span>
                        </Button>
                    </div>
                </div>
            
                <div className="sidebar-menu-content">
                    <ul className="nav nav-sidebar-menu sidebar-toggle-view">
                        {modifiedMenuData.length > 0 && modifiedMenuData.map((item, index) => (
                            <li className="nav-item sidebar-nav-item" key={item._id}>
                                <a href={item.activity_group?.url} className={`nav-link ${index === activeItemIndex ? 'active' : ''}`} onClick={() => toggleSubMenu(index)}>
                                    <i className={`fa fa-${item.activity_group?.icon}`}></i><span>{item.activity_group?.name}</span>
                                </a>
                                {item.activity && (
                                    <ul className={`nav sub-group-menu ${index === activeItemIndex ? 'sub-group-active' : ''}`}>
                                        {item.activity.map((subItem) => (
                                            <li className="nav-item" key={subItem._id}>
                                                <a href={subItem.url} className="nav-link">
                                                    <i className="fas fa-angle-right"></i>{subItem.name}
                                                </a>
                                            </li> 
                                        ))}
                                    </ul>
                                )}                                        
                            </li>
                        ))}                
                        
                        {modifiedSuperMenuData.length > 0 && modifiedSuperMenuData.map((item, index) => (
                            <li className="nav-item sidebar-nav-item" key={item.activityGroup._id}>
                                <a href="#" className={`nav-link ${index === activeItemIndex ? 'active' : ''}`} onClick={() => toggleSubMenu(index)}>
                                    <i className={`fa fa-${item.activityGroup.icon}`}></i><span>{item.activityGroup.name}</span>
                                </a>
                                {item.activities && (
                                    <ul className={`nav sub-group-menu ${index === activeItemIndex ? 'sub-group-active' : ''}`}>
                                        {item.activities.map((subItem) => (
                                            <li className="nav-item" key={subItem._id}>
                                                <a href={subItem.url} className="nav-link">
                                                    <i className="fas fa-angle-right"></i>{subItem.name}
                                                </a>
                                            </li> 
                                        ))}
                                    </ul>
                                )}                                        
                            </li>
                        ))}

                        {/* ONLY Lessons menu for Students */}
                        {roletype === 'Student' && lessonsMenu && (
                            <li className="nav-item sidebar-nav-item">
                                <a href="#" className={`nav-link ${activeItemIndex === 'lessons' ? 'active' : ''}`} onClick={() => toggleSubMenu('lessons')}>
                                    <i className={`fa fa-${lessonsMenu.activityGroup.icon}`}></i><span>{lessonsMenu.activityGroup.name}</span>
                                </a>
                                {lessonsMenu.activities && (
                                    <ul className={`nav sub-group-menu ${activeItemIndex === 'lessons' ? 'sub-group-active' : ''}`}>
                                        {lessonsMenu.activities
                                            .filter(subItem => subItem.name?.toLowerCase() !== 'create lesson')
                                            .map((subItem) => (
                                                <li className="nav-item" key={subItem._id}>
                                                    <a href={subItem.url} className="nav-link">
                                                        <i className="fas fa-angle-right"></i>{subItem.name}
                                                    </a>
                                                </li>
                                            ))}
                                    </ul>
                                )}
                            </li>
                        )}

                        {/* Course Calendar menu item for Students */}
                        {roletype === 'Student' && (
                            <li className="nav-item sidebar-nav-item">
                                <a href="/coursecalendar" className="nav-link">
                                    <i className="fa fa-calendar"></i><span>Course Calendar</span>
                                </a>
                            </li>
                        )}
                        {roletype === 'organizationadmin' && (
    <li className="nav-item sidebar-nav-item">
        <a href="/pending-verifications" className="nav-link">
            <i className="fa fa-clock"></i><span>Pending Verifications</span>
        </a>
    </li>
)}
                    </ul>
                </div>
            </div>
        </>
    );
}

export default Sidebar;