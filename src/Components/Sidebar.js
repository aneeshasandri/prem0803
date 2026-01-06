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


    const fetchMenuData = useCallback(async () => {
        try {
            const userRoleId = localStorage.getItem("roleid");
            const response = await fetch(`http://sigmaai.campusplus360.in/api/roleactivity/role/${userRoleId}`);
            const data = await response.json();
            const sortedMenuData = data.response.sort((a, b) => a.activity_group?.index - b.activity_group?.index);
            setMenuData(sortedMenuData);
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
                debugger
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
        const roletype = localStorage.getItem("roletype");
        if(roletype.toLocaleLowerCase() === 'organizationadmin'){
            fetchOrganizationOptions();
        } else {
            fetchMenuData();
        }
    }, [fetchMenuData, fetchOrganizationOptions]);

    // const fetchSuperMenuData = async () => {
    //     try {
    //         get('activitygroups')
    //         .then(response => {
    //             const filteredSuperMenuData = response.response.filter(item => !['plans', 'results', 'students', 'website'].includes(item.name.toLowerCase()));
    //             setSuperMenuData(filteredSuperMenuData);
    //         })
    //         .catch(error => console.error('Error fetching data:', error));            
      
    //     } catch (error) {
    //         console.error('Error fetching menu data:', error);
    //     }
    // };

    // const toggleSidebar = () => {
    //     console.log('Sidebar toggle clicked');

    //     setSidebarOpen(!sidebarOpen);
    // };
    const handleToggleSidebar = () => {
        debugger
        setSidebarOpen(prev => !prev);
      };
      const handleToggleMobileMenu = () => {
        setMobileMenuOpen(prev => !prev);
    };
    const toggleSubMenu = (index) => {
        setActiveItemIndex(index === activeItemIndex ? null : index); 
    };

    return (
        <>
       {/* Toggle Button Positioned Outside the Sidebar */}
       {/* <div className="toggle-button-container">
                <Button type="button" className="item-link" onClick={handleToggleSidebar}>
                    <span className="btn-icon-wrap">
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </Button>
            </div> */}

            <div className={`sidebar-main sidebar-menu-one sidebar-expand-md sidebar-expand-sm sidebar-color ${sidebarOpen || isOpen  ? 'sidebar-collapsed' : ''}`}>
                <div className="nav-bar-header-one desktop-navbar">
                <div className="header-logo">
                <a href="/home" target="_blank" rel="noopener noreferrer">
                    <a href="/home" className="menulogo" target="_blank" rel="noopener noreferrer">
                        <img src={logo} alt={organizationname} style={{ height: '50px' }} />
                    </a>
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
            {/* Mobile Menu Toggle Button */}
            {/* <div className="mobile-sidebar-header">
                    <button 
                        className="toggle-button mobile-toggle" 
                        onClick={handleToggleMobileMenu}
                    >
                        ☰
                    </button>
                </div> */}

                {/* Mobile Menu Items */}
                {/* {mobileMenuOpen && (
                    <div className="mobile-menu-content">
                        <ul className="nav nav-mobile-menu">
                            {menuData.length > 0 && menuData.map((item, index) => (
                                <li className="nav-item" key={item._id}>
                                    <a href={item.activity_group.url} className="nav-link">
                                        <i className={`fa fa-${item.activity_group.icon}`}></i><span>{item.activity_group.name}</span>
                                    </a>
                                </li>
                            ))}
                             {superMenuData.length > 0 && superMenuData.map((item, index) => (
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
                        </ul>
                    </div>
                )} */}
            {/* <div class="d-md-none mobile-nav-bar">
                    <button class="navbar-toggler pulse-animation" type="button" data-toggle="collapse" data-target="#mobile-navbar" aria-expanded="false">
                        <i class="far fa-arrow-alt-circle-down"></i>
                    </button>
                    <button type="button" class="navbar-toggler sidebar-toggle-mobile" onClick={handleToggleSidebar}>
                        <i class="fas fa-bars" onClick={handleToggleSidebar}></i>
                    </button>
                    <div className="toggle-button sidebar-toggle">
                     <Button type="button" className="item-link" onClick={toggleSidebar}>
                        <span className="btn-icon-wrap">
                            <span></span>
                            <span></span>
                            <span></span>
                        </span>
                    </Button> 
                </div>
                </div> */}
            
            {/* <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
                ☰
            </button> */}
            <div className="sidebar-menu-content">
                <ul className="nav nav-sidebar-menu sidebar-toggle-view">
                    {/* <li className="nav-item sidebar-nav-item">
                    <a href="/home" className="nav-link" >
                                <i className={`fa fa-home`}></i><span>Home</span>
                            </a>
                    </li> */}
                    {menuData.length > 0 && menuData.map((item, index) => (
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
                    {superMenuData.length > 0 && superMenuData.map((item, index) => (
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

                </ul>
            </div>
        </div>
        </>
    );
}

export default Sidebar;
