import React, { useEffect, useState } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { ToastContainer, toast } from 'react-toastify';
import { get, post } from './rest';

function CreateOrganizationAdmin() {
  const [formData, setFormData] = useState({

  });
  const [optionsRoles, setOptionsRoles] = useState([]);
  const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
  const [optionsOrganization, setOptionsOrganization] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [showOrganizationField, setShowOrganizationField] = useState(true); // State to control organization field visibility
  const [emailExists, setEmailExists] = useState(false);
  var role = localStorage.getItem("roletype");
  var organizationid = localStorage.getItem("organizationid");

  useEffect(() => {
    fetchRolesOptions();
    if( role === 'superadmin'){
      fetchOrganizationOptions();
    } else{
      setShowOrganizationField(false);
      setFormData(prevState => ({
        ...prevState,
        organization: organizationid 
      }));     
    }
}, [organizationid, role]);
  const fetchRolesOptions = async () => {
    try {
        const response = await get('roles');
        
        var role = localStorage.getItem("roletype");
        var organizationid = localStorage.getItem("organizationid");
        var filteredOptions ='';
        if (role === 'superadmin') {
          filteredOptions = response.response.filter(role => role?.roletype !== 'superadmin' && role?.roletype !== 'Student');
        } else if (role === 'organizationadmin') {
          filteredOptions = response.response.filter(role => role?.roletype !== 'superadmin' && role?.roletype !== 'organizationadmin' && role.organization && role.organization?.id === organizationid && role?.roletype !== 'Student');
        } else {
          filteredOptions = response.response.filter(role => role?.roletype !== 'superadmin' && role?.roletype !== 'organizationadmin' && role.organization && role.organization?.id === organizationid && role?.roletype !== 'Student');
        }

        const options = filteredOptions.map(role => ({
            value: role.id, // Assuming _id is unique and can be used as the value
            label: role.role // Using the role property as the label
        }));
        setOptionsRoles(options); // Set optionsRoles directly from the response
    } catch (error) {
        console.error('Error fetching roles options:', error);
    }
};
const fetchOrganizationOptions = async () => {
  try {
      const response = await get('organization');
      const options = response.response.map(org => ({
          value: org._id,
          label: org.adminOrganization
      }));
      setOptionsOrganization(options);
  } catch (error) {
      console.error('Error fetching organization options:', error);
  }
};
const handleChangeOrganization = (selectedOrganization) => {
  setSelectedOrganization(selectedOrganization);
  setFormData(prevState => ({
    ...prevState,
    organization: selectedOrganization 
}));
};
const [phoneError, setPhoneError] = useState('');
  
const handleChange = (e) => {
  const { name, value } = e.target;
  let newValue = value;

 if (name === 'phoneNumber') {
  // Remove any non-numeric characters
  newValue = value.replace(/\D/g, '');

  // Check if the original value contains any non-numeric characters
  if (value !== newValue) {
    setPhoneError('Phone number should contain only numbers.');
  } else if (newValue.length !== 10) {
    // Validate if the phone number has exactly 10 digits
    setPhoneError('Phone number must be 10 digits long.');
  } else {
    setPhoneError('');
  }

  // Restrict to 10 digits (this ensures newValue is always 10 digits)
  newValue = newValue.slice(0, 10);
}



  setFormData(prevState => ({
    ...prevState,
    [name]: newValue
  }));
};

const handleEmailChange = async (e) => {
  const { name, value } = e.target;
  try {
    // Make an API call to check if the email already exists
    const checkEmailResponse = await post(`/auth/check-email-exists`, { email: value });
    
    setEmailExists(checkEmailResponse.response);
    // If the email already exists in the database
    if (checkEmailResponse.response === true) {
      toast.error('Email already exists!');
    } else {
      // If the email is unique, update the form data
      setFormData(prevState => ({
        ...prevState,
        [name]: value
      }));
    }
  } catch (error) {
    console.error('Error checking email:', error);
  }
};
const authorid = localStorage.getItem("authorid");
  const handleChangeRoles = (selectedOptionRoles) => {
    setSelectedOptionRoles(selectedOptionRoles);
    
    setFormData(prevState => ({
        ...prevState,
        role: selectedOptionRoles,
        createdBy: authorid
    }));

};
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (phoneError) {
      // Show toast message or handle the error as per your requirement
      return;
    }
    try {
      const updatedFormData = {
        ...formData,
        username: formData.firstname,
      password: "abcd123",
      isloginfirsttime: true,
      academicYear: localStorage.getItem("academicYear")
      };
      const responseData = await post('users', updatedFormData);
      if(responseData.statusCode === 201){
        const username = formData.firstname;
        const useremail = formData.email;
        const websiteUrl = localStorage.getItem("websiteUrl");
        const organizationname = localStorage.getItem("organizationname");
        const userData = {
          userName: username,
          organizationName: organizationname,
          userEmail: useremail,
          passwordResetLink: `${websiteUrl}/login`,
          logo: localStorage.getItem("logo")
        }
        
        const mailData = await post('/users/user-password-creation-onboard-confirmation-email', {
          userName: username,
          organizationName: organizationname,
          userEmail: useremail,
          passwordResetLink: `${websiteUrl}/login`,
          logo: localStorage.getItem("logo")
        });
        if(mailData.statusCode === 201){
          toast.success("Created Successfully", {
            onClose: () => {
              window.location.href='/employees';
            },
          });
        } else {
          toast.error("User Created but something Went Wrong");
        }
        // toast.success("Created Successfully", {
        //   onClose: () => {
        //     window.location.href='/employees';
        //   },
        // });
      } else {
        toast.error("Something Went Wrong");
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };
  return (
    <DashboardContent pageTitle="Create Employee">
    <Row>
    <Col md={12}>
        <div className="card dashboard-card-ten">
          <div className="card-body">
            <div className="heading-layout1">
              <div className="item-title">
                <h3> Create Employee </h3>
              </div>
            </div>
            <div className="student-info">
              <Form onSubmit={handleSubmit} id="createemp" className="mt-5">
              <Row>
                  {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Username:</Form.Label>
                    <Form.Control type="text" id="username" name="username" className="form-control" onChange={handleChange} required />
                  </Col> */}
                  {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Password:</Form.Label>
                    <Form.Control type={isVisible ? 'text' : 'password'} id="password" name="password" className="form-control" onChange={handleChange} required />
                  </Col> */}
                </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>First name:</Form.Label>
                    <Form.Control type="text" id="firstname" name="firstname" className="form-control" onChange={handleChange} required />
                  </Col>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Last name:</Form.Label>
                    <Form.Control type="text" id="lastname" name="lastname" className="form-control" onChange={handleChange} required />
                  </Col>
                </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Email:</Form.Label>
                    <Form.Control type="email" id="email" name="email" className="form-control" onChange={handleEmailChange} required />
                  </Col>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Phone:</Form.Label>
                    <Form.Control type="tel" id="phoneNumber" name="phoneNumber" className={`form-control ${phoneError ? 'is-invalid' : ''}`} onChange={handleChange} required />
                    {phoneError && <div className="invalid-feedback">{phoneError}</div>}
                  </Col>
                  </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>City:</Form.Label>
                    <Form.Control type="text" id="city" name="city" className="form-control" onChange={handleChange} required />
                  </Col>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>State:</Form.Label>
                    <Form.Control type="text" id="state" name="state" className="form-control" onChange={handleChange} required />
                  </Col>
                  </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Role:</Form.Label>
                    <SelectField options={optionsRoles} placeholder="Select Role" onChange={handleChangeRoles} required/>     

                  </Col>
                  {showOrganizationField && (
                      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                        <Form.Label>Organization:</Form.Label>
                        <SelectField options={optionsOrganization} placeholder="Select Organization" onChange={handleChangeOrganization} />
                      </Col>
                    )}                    
                </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" disabled={emailExists}>Create Employee</Button>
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

export default CreateOrganizationAdmin;
