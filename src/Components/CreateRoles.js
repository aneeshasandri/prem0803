import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from 'react-bootstrap';
import { get, post } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import { useState, useEffect } from "react";

function CreateRoles() {
    const [formData, setFormData] = useState({});
    const [roleExists, setRoleExists] = useState(false); // State to track if the role exists
    const [existingRoles, setExistingRoles] = useState([]); // State to store existing roles
    const organizationid = localStorage.getItem("organizationid");
    const [roleTypes, setRoleTypes] = useState([]);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const response = await get('roles');
                const rolesresponse = response.response
                setExistingRoles(rolesresponse); // Store existing roles
                 // Fetch role types
                 const roleTypesResponse = await get('Roletype');
                 debugger
                 setRoleTypes(roleTypesResponse.response || []);
            } catch (error) {
                console.error('Error fetching roles:', error);
            }
        };

        fetchRoles(); // Fetch roles when component mounts
    }, []);

    const handleChange = async (e) => {
        const { name, value } = e.target;

        // Update the form data state
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));

        // Check if the role already exists
        if (name === 'role') {
            const slug = value.trim().replace(/\s+/g, '-').toLowerCase(); // Normalize the slug
            const exists = existingRoles.some(rol => rol.slug === slug && rol.organization?.id === organizationid);

            setRoleExists(exists); // Set roleExists state based on check

            if (exists) {
                toast.error('Role already exists!'); // Show error message if role exists
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Prevent adding a student role
        if (formData.role && formData.role.toLowerCase().includes("student")) {
            toast.error('You cannot create a student role!');
            return;
        }

        try {
            const slug = formData.role.trim().replace(/\s+/g, '-').toLowerCase(); // Normalize the slug for submission
            const organizationid = localStorage.getItem("organizationid");

            // Add the slug to the form data
            const formDataWithSlug = {
                ...formData,
                slug: slug,
                organization: organizationid,
                createdBy: localStorage.getItem("authorid"),
                academicYear: localStorage.getItem("academicYear")
            };

            const responseData = await post('roles', formDataWithSlug);
            if (responseData.statusCode === 201) {
                toast.success("Created Successfully", {
                    onClose: () => {
                        window.location.href = '/roles';
                    },
                });
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    return (
        <DashboardContent pageTitle="Create Role">
            <Row>
                <Col md={12}>
                    <div className="card dashboard-card-ten">
                        <div className="card-body">
                            <div className="heading-layout1">
                                <div className="item-title">
                                    <h3>Create Role</h3>
                                </div>
                            </div>
                            <div className="student-info">
                                <Form onSubmit={handleSubmit} id="createRole" className="mt-5">
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Role:</Form.Label>
                                            <Form.Control
                                                type="text"
                                                id="role"
                                                name="role"
                                                className={`form-control ${roleExists ? 'is-invalid' : ''}`}
                                                onChange={handleChange}
                                                required
                                            />
                                            {roleExists && <Form.Text className="text-danger">This role already exists!</Form.Text>}
                                        </Col>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Role Type:</Form.Label>
                                            <Form.Control 
                                                as="select" 
                                                className="form-control" 
                                                id="roletype" 
                                                name="roletype" 
                                                onChange={handleChange} 
                                                required
                                            >
                                                <option value="">Select Role Type</option>
                                                {roleTypes.map(type => (
                                                    <option key={type.id} value={type.roletype}>
                                                        {type.roletype}
                                                    </option>
                                                ))}
                                            </Form.Control>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Button
                                                type="submit"
                                                className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                                                disabled={roleExists} // Disable button if role exists
                                            >
                                                Create Role
                                            </Button>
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

export default CreateRoles;
