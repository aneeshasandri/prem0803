import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import { get, post, put } from "./rest";
import { useLocation } from "react-router-dom";
import { debounce } from "lodash";

function UpdateProfile() {
  const [formData, setFormData] = useState({
    // username: "",
    password: "",
    firstname: "",
    lastname: "",
    email: "",
    phoneNumber: "",
    city: "",
    state: "",
    role: "",
  });

  const [id, setId] = useState(null);
  const location = useLocation();
  const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
  const [optionsRoles, setOptionsRoles] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [emailExists, setEmailExists] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    if(id){
      fetchProfiles(id);
    } else {
      const authorid = localStorage.getItem("authorid");
      fetchProfiles(authorid);
    }
  }, [location.search]);
  useEffect(() => {
    fetchRolesOptions(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRolesOptions = async () => {
    try {
      const response = await get("roles");
      
      const options = response.response.map((role) => ({
        value: role.role,
        label: role.role,
        isSelected: role.role === selectedOptionRoles,
      }));
      setOptionsRoles(options); // Set optionsRoles directly from the response
    } catch (error) {
      console.error("Error fetching roles options:", error);
    }
  };
  const fetchProfiles = async (id) => {
    try {
      get("users/" + id)
        .then((response) => {
          
          setProfiles(response.response);
          setFormData(response.response);
          setSelectedOptionRoles(response.response.role);
        })
        .catch((error) => console.error("Error fetching data:", error));
    } catch (error) {
      console.error("Error fetching Profiles:", error);
    }
  };

  //   useEffect(() => {
  //     if (formData.role) {
  //         const defaultOption = optionsRoles.find(option => option.value === formData.role);
  //         setSelectedOptionRoles(defaultOption);
  //     }
  // }, [formData.role, optionsRoles]);
  const [phoneError, setPhoneError] = useState('');

  const handleChange = (e) => {
    debugger
    const { name, value } = e.target;
    let newValue = value;

    if (name === 'phoneNumber') {
      // Remove any non-numeric characters
      newValue = value.replace(/\D/g, '');
     debugger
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


    setFormData((prevState) => ({
      ...prevState,
      [name]: newValue,
    }));
  };
  const handleChangeRoles = (selectedOptionRoles) => {
    setSelectedOptionRoles(selectedOptionRoles);
    setFormData((prevState) => ({
      ...prevState,
      role: selectedOptionRoles.value,
    }));
  };
  const handleEmailChange = async (e) => {
    const { name, value } = e.target;

    // Update form data immediately
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    // Call debounced function to check email
    debouncedCheckEmail(value);
  };

  const checkEmailExists = async (value) => {
    try {
      const checkEmailResponse = await post(`/auth/check-email-exists`, { email: value });
      setEmailExists(checkEmailResponse.response);
      if (checkEmailResponse.response === true) {
        toast.error('Email already exists!');
      }
    } catch (error) {
      console.error('Error checking email:', error);
    }
  };

  // Create a debounced version of the checkEmailExists function
  const debouncedCheckEmail = debounce(checkEmailExists, 300); // Adjust the delay as needed

  useEffect(() => {
    // Clean up debounced function on component unmount
    return () => {
      debouncedCheckEmail.cancel();
    };
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      
      const responseData = await put("users/" + id, formData);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href='/profile?id='+ id ;
          },
        });
        localStorage.removeItem("authorname");
        localStorage.setItem("authorname", formData.firstname);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };
  return (
    <DashboardContent pageTitle="Edit Profile">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3> Edit Profile </h3>
                </div>
              </div>
              <div className="student-info">
                <Form onSubmit={handleSubmit} id="edit" className="mt-5">
                  <Row>
                    {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>
                         Username:
                      </Form.Label>
                      <Form.Control
                        type="text"
                        id="username"
                        name="username"
                        className="form-control"
                        value={formData.username}
                        onChange={handleChange}
                        required
                      />
                    </Col> */}
                    {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>Password:</Form.Label>
                      <Form.Control
                        type={isVisible ? 'text' : 'password'}
                        id="password"
                        name="password"
                        className="form-control"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </Col> */}
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>First name:</Form.Label>
                      <Form.Control
                        type="text"
                        id="firstname"
                        name="firstname"
                        className="form-control"
                        value={formData.firstname}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>Last name:</Form.Label>
                      <Form.Control
                        type="text"
                        id="lastname"
                        name="lastname"
                        className="form-control"
                        value={formData.lastname}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>Email:</Form.Label>
                      <Form.Control
                        type="email"
                        id="email"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleEmailChange}
                        required
                      />
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
  <Form.Label>Phone:</Form.Label>
  <Form.Control
    type="tel"
    id="phone"
    name="phoneNumber" // Updated name to match formData key
    className={`form-control ${phoneError ? 'is-invalid' : ''}`}
    value={formData.phoneNumber} // Ensure value matches formData key
    onChange={handleChange}
    required
  />
  {phoneError && <div className="invalid-feedback">{phoneError}</div>}
</Col>

                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>City:</Form.Label>
                      <Form.Control
                        type="text"
                        id="city"
                        name="city"
                        className="form-control"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>State:</Form.Label>
                      <Form.Control
                        type="text"
                        id="state"
                        name="state"
                        className="form-control"
                        value={formData.state}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group d-none">
                      <Form.Label>Role:</Form.Label>
                      <SelectField
                        options={optionsRoles}
                        onChange={handleChangeRoles}
                        selected={formData.role.id}
                      />
                    </Col>
                    
                    {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                     </Col> */}
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Button
                        type="submit"
                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                      >
                        Update  Profile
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

export default UpdateProfile;
