import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from 'react-bootstrap';
import SelectField from "./SelectField";
import { useState, useEffect } from "react";
import MultiSelectField from "./MultiSelectField";
import { ToastContainer, toast } from "react-toastify";
import { get, post } from "./rest";

function AssignRoles() {
    const [formData, setFormData] = useState({});
    const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
    const [optionsRoles, setOptionsRoles] = useState([]);
    const [optionsGroups, setOptionsGroups] = useState([]);
    const [activitiesList, setActivitiesList] = useState([]);
    const [assignedGroups, setAssignedGroups] = useState([]);
    const [organizationPlan, setOrganizationPlan] = useState([]);
    
    useEffect(() => {
        fetchOrganizationOptions();
        fetchRolesOptions();
    }, []);
    
    const fetchOrganizationOptions = async () => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get('organization');
            
            const data = response.response.filter(org => org.id === organizationid);
            const plan = data.map(plan => plan.subscriptionType ? plan.subscriptionType.id :'');
            setOrganizationPlan(plan[0]);
            fetchGroupOptions(plan[0]);

        } catch (error) {
            console.error('Error fetching organization options:', error);
        }
    };
    
    const fetchRolesOptions = async () => {
        try {
            var organizationid = localStorage.getItem("organizationid");

            const response = await get('roles');
            const rolesData = response.response.filter(rol => rol.organization && rol.organization?.id === organizationid);

            const options = rolesData.map(role => ({
                value: role.id,
                label: role.role
            }));
            setOptionsRoles(options);
        } catch (error) {
            console.error('Error fetching roles options:', error);
        }
    };
    
    const fetchGroupOptions = async (plan) => {
        try {
            // Step 1: Fetch subscription-based activities
            const response = await get('subscription_type_activity');
            const subscriptionData = response.response.filter(item => 
                item.subscriptionType === plan
            );
            
            // Step 2: Fetch ALL roleactivity data (not filtered by specific user role)
            // This shows ALL possible activity groups that can be assigned
            const roleActivityResponse = await get('roleactivity');
            
            console.log('📋 Subscription Activities:', subscriptionData.length);
            console.log('📋 Role Activities:', roleActivityResponse.response?.length);
            
            // Step 3: Create a map to store all unique activity groups
            const activityGroupsMap = new Map();
            const activitiesDataMap = new Map();
            
            // Add subscription-based activity groups
            subscriptionData.forEach(item => {
                if (item.activityGroups) {
                    const groupId = item.activityGroups.id;
                    
                    if (!activityGroupsMap.has(groupId)) {
                        activityGroupsMap.set(groupId, item.activityGroups);
                        activitiesDataMap.set(groupId, []);
                    }
                    
                    // Add activities for this group
                    if (item.activity) {
                        const existingActivities = activitiesDataMap.get(groupId);
                        item.activity.forEach(act => {
                            if (!existingActivities.some(a => a.id === act.id)) {
                                existingActivities.push(act);
                            }
                        });
                    }
                }
            });
            
            // Step 4: Add role-based activity groups (this includes Documents!)
            roleActivityResponse.response.forEach(item => {
                if (item.activity_group && item.activity_group._id) {
                    const groupId = item.activity_group._id;
                    
                    if (!activityGroupsMap.has(groupId)) {
                        // New activity group from roleactivity
                        activityGroupsMap.set(groupId, {
                            id: item.activity_group._id,
                            name: item.activity_group.name,
                            icon: item.activity_group.icon,
                            index: item.activity_group.index
                        });
                        activitiesDataMap.set(groupId, []);
                    }
                    
                    // Add activities for this group
                    if (Array.isArray(item.activity)) {
                        const existingActivities = activitiesDataMap.get(groupId);
                        item.activity.forEach(act => {
                            if (act && act._id) {
                                if (!existingActivities.some(a => a.id === act._id)) {
                                    existingActivities.push({
                                        id: act._id,
                                        name: act.name,
                                        url: act.url
                                    });
                                }
                            }
                        });
                    }
                }
            });
            
            // Step 5: Convert maps to arrays
            const allActivityGroups = Array.from(activityGroupsMap.values());
            
            // Sort by index
            allActivityGroups.sort((a, b) => {
                const indexA = a.index || 999;
                const indexB = b.index || 999;
                return indexA - indexB;
            });
            
            // Create activities list in the format expected by the component
            const activitiesList = allActivityGroups.map(group => ({
                activityGroups: group,
                activity: activitiesDataMap.get(group.id) || []
            }));
            
            // Debug output
            console.log('✅ Total Activity Groups:', allActivityGroups.length);
            allActivityGroups.forEach(group => {
                const activities = activitiesDataMap.get(group.id) || [];
                console.log(`📁 ${group.name}: ${activities.length} activities`);
            });
            
            setActivitiesList(activitiesList);
            
            // Create options for the group dropdown
            const groupsOptions = allActivityGroups.map(group => ({
                value: group.id,
                label: group.name
            }));
            
            setOptionsGroups(groupsOptions);
            
        } catch (error) {
            console.error('Error fetching activities options:', error);
        }
    };
    
    const handleGroupChange = (selectedGroupOption, index) => {
        const updatedGroups = [...assignedGroups];
        updatedGroups[index].group = selectedGroupOption;
        
        // Find all activities for the selected group
        const groupActivities = [];
        activitiesList.forEach(item => {
            if (item.activityGroups && item.activityGroups.id === selectedGroupOption) {
                item.activity.forEach(activity => {
                    groupActivities.push({
                        value: activity.id,
                        label: activity.name
                    });
                });
            }
        });
        
        updatedGroups[index].activities = groupActivities || [];
        setAssignedGroups(updatedGroups);
    };
    
    const handleChange = (selectedOption, index) => {
        const updatedGroups = [...assignedGroups];
        updatedGroups[index].selectedActivities = selectedOption;
        setAssignedGroups(updatedGroups);
    };

    const handleAddGroup = () => {
        setAssignedGroups(prevGroups => [
            ...prevGroups,
            { group: null, activities: [], selectedActivities: [] }
        ]);
    };

    const handleRemoveGroup = (indexToRemove) => {
        setAssignedGroups(prevGroups => 
            prevGroups.filter((_, index) => index !== indexToRemove)
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedOptionRoles) {
            toast.error("Please select a role.");
            return;
        }

        for (const group of assignedGroups) {
            if (!group.group) {
                toast.error("Please select a group.");
                return;
            }
            if (!group.selectedActivities.length) {
                toast.error("Please select activities for all assigned groups.");
                return;
            }
        }

        try {
            const dataToSend = assignedGroups.map(group => ({
                role: selectedOptionRoles,
                activity_group: group.group,
                activity: group.selectedActivities.map(activity => activity.value)
            }));
            
            const responseData = await post('/roleactivity/create-many', dataToSend);
    
            if (responseData.statusCode === 201) {
                toast.success("Created Successfully", {
                    onClose: () => {
                        window.location.href = '/rolesassigned';
                    },
                });
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    return (
        <DashboardContent pageTitle="Assign Roles">
            <Row>
                <Col md={12}>
                    <div className="card dashboard-card-ten">
                        <div className="card-body">
                            <div className="heading-layout1">
                                <div className="item-title">
                                    <h3>Assign Roles</h3>
                                </div>
                            </div>
                            <div className="student-info">
                                <Form onSubmit={handleSubmit} id="assignRoles" className="mt-5">
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Roles:</Form.Label>
                                            <SelectField options={optionsRoles} placeholder="Select Role" onChange={setSelectedOptionRoles} required/>
                                        </Col>
                                    </Row>
                                    {assignedGroups.map((assignedGroup, index) => (
                                        <Row key={index}>
                                            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                                <Form.Label>Group:</Form.Label>
                                                <SelectField
                                                    placeholder="Select Group"
                                                    options={optionsGroups}
                                                    onChange={(selectedGroupOption) => handleGroupChange(selectedGroupOption, index)}
                                                    required
                                                />
                                            </Col>
                                            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                                <Form.Label>Activities:</Form.Label>
                                                <MultiSelectField
                                                    options={assignedGroup.activities}
                                                    onChange={(selectedOption) => handleChange(selectedOption, index)}
                                                    required
                                                />
                                            </Col>
                                            <Col md={4} xl={4} lg={4} xs={12} className="form-group d-flex align-items-end">
                                                {assignedGroups.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="danger"
                                                        onClick={() => handleRemoveGroup(index)}
                                                    >
                                                        Remove Group
                                                    </Button>
                                                )}
                                            </Col>
                                        </Row>
                                    ))}
                                    <Row>
                                        <Col md={12} className="form-group">
                                            <Button
                                                type="button"
                                                className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                                                onClick={handleAddGroup}
                                            >
                                                Add Group
                                            </Button>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={12} className="form-group">
                                            <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >Assign Roles</Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                        </div>
                    </div>
                </Col>
            </Row>
            <ToastContainer />
        </DashboardContent>
    );
}

export default AssignRoles;