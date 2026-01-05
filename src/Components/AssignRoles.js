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
            const response = await get('subscription_type_activity');
            
            // Filter items where subscriptionType matches the plan
            const filteredData = response.response.filter(item => item.subscriptionType === plan);
            
            // Extract unique activity groups from the filtered data
            const uniqueGroups = [];
            const groupIds = new Set();
            
            filteredData.forEach(item => {
                if (item.activityGroups && !groupIds.has(item.activityGroups.id)) {
                    groupIds.add(item.activityGroups.id);
                    uniqueGroups.push(item.activityGroups);
                }
            });
            
            // Store the complete filtered data for later use
            setActivitiesList(filteredData);
            
            // Create options for the groups dropdown
            const groupsOptions = uniqueGroups.map(group => ({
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

    // const handleRemoveGroup = (index) => {
    //     
    //     setAssignedGroups(prevGroups => prevGroups.filter((group, i) => i !== index));
    // };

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
                                            {/* <Col md={2} className="form-group d-flex align-items-end">
                                                <Button
                                                    className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                                                    onClick={() => handleRemoveGroup(index)}
                                                >
                                                    Remove
                                                </Button>
                                            </Col> */}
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
