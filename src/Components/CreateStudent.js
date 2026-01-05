import React, { useEffect, useState } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import { get, post } from './rest';
import SelectField from './SelectField';

function CreateStudent() {
  const [formData, setFormData] = useState({});
  const [optionsRoles, setOptionsRoles] = useState([]);
  const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
  const [phoneError, setPhoneError] = useState('');
  const [emailExists, setEmailExists] = useState(false);
  const [phoneExists, setPhoneExists] = useState(false);
  const [optionsOrganization, setOptionsOrganization] = useState([]);
  const [showOrganizationField, setShowOrganizationField] = useState(true);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  
  const role = localStorage.getItem("roletype");
  const organizationid = localStorage.getItem("organizationid");

  const months = [
    { value: 'January', label: 'January' },
    { value: 'February', label: 'February' },
    { value: 'March', label: 'March' },
    { value: 'April', label: 'April' },
    { value: 'May', label: 'May' },
    { value: 'June', label: 'June' },
    { value: 'July', label: 'July' },
    { value: 'August', label: 'August' },
    { value: 'September', label: 'September' },
    { value: 'October', label: 'October' },
    { value: 'November', label: 'November' },
    { value: 'December', label: 'December' },
  ];

  useEffect(() => {
    fetchRolesOptions();
    if (role === 'superadmin') {
      fetchOrganizationOptions();
    } else {
      setShowOrganizationField(false);
      setFormData(prevState => ({
        ...prevState,
        organization: organizationid,
        createdBy: localStorage.getItem("authorid"),
      }));
    }
  }, [organizationid, role]);

  const fetchRolesOptions = async () => {
    try {
      const response = await get('roles');
      const studentRoles = response.response.filter(role =>
        role?.roletype === "Student" &&
        role?.organization &&
        role?.organization?.id === organizationid
      );

      const options = studentRoles.map(role => ({
        value: role.id,
        label: role.role
      }));
      setOptionsRoles(options);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handlePhoneChange = async (e) => {
    const { name, value } = e.target;

    // Remove any non-numeric characters
    let newValue = value.replace(/\D/g, '');

    // Validate phone number
    if (value !== newValue) {
      setPhoneError('Phone number should contain only numbers.');
      setPhoneExists(false);
    } else if (newValue.length !== 10) {
      setPhoneError('Phone number must be 10 digits long.');
      setPhoneExists(false);
    } else {
      setPhoneError('');

      // Check if phone exists in database only when valid
      try {
        const checkPhoneResponse = await post('auth/check-phone-exists', {
          phoneNumber: newValue
        });

        if (checkPhoneResponse === true || checkPhoneResponse.response === true) {
          setPhoneExists(true);
          toast.error('Phone number already exists!');
        } else {
          setPhoneExists(false);
        }
      } catch (error) {
        console.error('Error checking phone:', error);
        setPhoneExists(false);
      }
    }

    // Restrict to 10 digits
    newValue = newValue.slice(0, 10);

    setFormData(prevState => ({
      ...prevState,
      [name]: newValue
    }));
  };

  const handleEmailChange = async (e) => {
    const { name, value } = e.target;

    // Update form data first
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));

    // Don't check empty emails
    if (!value) {
      setEmailExists(false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailExists(false);
      return;
    }

    try {
      const checkEmailResponse = await post('auth/check-email-exists', { email: value });

      if (checkEmailResponse === true || checkEmailResponse.response === true) {
        setEmailExists(true);
        toast.error('Email already exists!');
      } else {
        setEmailExists(false);
      }
    } catch (error) {
      console.error('Error checking email:', error);
      setEmailExists(false);
    }
  };

  const handleChangeRoles = (selectedOptionRoles) => {
    setSelectedOptionRoles(selectedOptionRoles);
    setFormData(prevState => ({
      ...prevState,
      role: selectedOptionRoles
    }));
  };

  const handleChangeMonth = (selectedOption) => {
    setSelectedMonth(selectedOption);
    setFormData(prevState => ({
      ...prevState,
      month: selectedOption.value
    }));
  };

  const handleChangeAcademicYear = (e) => {
    setAcademicYear(e.target.value);
    setFormData(prevState => ({
      ...prevState,
      academicYear: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if email or phone already exists before submitting
    if (emailExists) {
      toast.error('Email already exists! Please use a different email.');
      return;
    }

    if (phoneExists) {
      toast.error('Phone number already exists! Please use a different phone number.');
      return;
    }

    if (phoneError) {
      toast.error('Please fix the phone number error.');
      return;
    }

    try {
      const updatedFormData = {
        ...formData,
        username: formData.firstname,
        password: "abcd123",
        isloginfirsttime: true,
        month: selectedMonth ? selectedMonth.value : ''
      };

      const responseData = await post('users', updatedFormData);

      if (responseData.statusCode === 201) {
        const username = formData.firstname;
        const useremail = formData.email;
        const websiteUrl = localStorage.getItem("websiteUrl");
        const organizationname = localStorage.getItem("organizationname");

        // Try to send email but don't block success if it fails
        try {
          await post('users/user-password-creation-onboard-confirmation-email', {
            userName: username,
            organizationName: organizationname,
            userEmail: useremail,
            passwordResetLink: `${websiteUrl}/login`,
            logo: localStorage.getItem("logo")
          });
        } catch (emailError) {
          console.error('Error sending email:', emailError);
          // Continue anyway - student was created successfully
        }

        // Show success message
        toast.success("Student Created Successfully!", {
          autoClose: 2000,
          onClose: () => {
            window.location.href = '/allstudents';
          },
        });

      } else {
        toast.error(responseData.message || 'Failed to create student');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to create student. Please try again.');
    }
  };

  return (
    <DashboardContent pageTitle="Create Student">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Student</h3>
                </div>
              </div>
              <div className="student-info">
                <Form onSubmit={handleSubmit} id="createemp" className="mt-5">
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>First name:</Form.Label>
                      <Form.Control
                        type="text"
                        id="firstname"
                        name="firstname"
                        className="form-control"
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Last name:</Form.Label>
                      <Form.Control
                        type="text"
                        id="lastname"
                        name="lastname"
                        className="form-control"
                        onChange={handleChange}
                        required
                      />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Email:</Form.Label>
                      <Form.Control
                        type="email"
                        id="email"
                        name="email"
                        className={`form-control ${emailExists ? 'is-invalid' : ''}`}
                        onChange={handleEmailChange}
                        required
                      />
                      {emailExists && <div className="invalid-feedback">Email already exists!</div>}
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Phone:</Form.Label>
                      <Form.Control
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        className={`form-control ${phoneError || phoneExists ? 'is-invalid' : ''}`}
                        onChange={handlePhoneChange}
                        required
                      />
                      {phoneError && <div className="invalid-feedback">{phoneError}</div>}
                      {phoneExists && <div className="invalid-feedback">Phone number already exists!</div>}
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>City:</Form.Label>
                      <Form.Control
                        type="text"
                        id="city"
                        name="city"
                        className="form-control"
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>State:</Form.Label>
                      <Form.Control
                        type="text"
                        id="state"
                        name="state"
                        className="form-control"
                        onChange={handleChange}
                        required
                      />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Pincode:</Form.Label>
                      <Form.Control
                        type="text"
                        id="pincode"
                        name="pincode"
                        className="form-control"
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Role:</Form.Label>
                      <SelectField
                        options={optionsRoles}
                        onChange={handleChangeRoles}
                        placeholder="Select Role"
                      />
                    </Col>
                    {showOrganizationField && (
                      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                        <Form.Label>Organization:</Form.Label>
                        <SelectField
                          options={optionsOrganization}
                          placeholder="Select Organization"
                          onChange={handleChangeOrganization}
                        />
                      </Col>
                    )}
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Month:</Form.Label>
                      <SelectField
                        options={months}
                        onChange={handleChangeMonth}
                        placeholder="Select Month"
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Academic Year:</Form.Label>
                      <Form.Control
                        type="text"
                        id="academicYear"
                        name="academicYear"
                        className="form-control"
                        value={academicYear}
                        onChange={handleChangeAcademicYear}
                        required
                      />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Button
                        type="submit"
                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                        disabled={emailExists || phoneExists || phoneError}
                      >
                        Create Student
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

export default CreateStudent;