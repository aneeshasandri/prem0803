import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import { get, post, put } from "./rest";
import { useLocation } from "react-router-dom";
import { debounce } from "lodash";

function EditStudent() {
  const [formData, setFormData] = useState({
    // username: "",
    // password: "",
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
  const [Students, setStudents] = useState([]);
  const [phoneError, setPhoneError] = useState('');
  const [emailExists, setEmailExists] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [academicYear, setAcademicYear] = useState('');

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
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchStudents(id);
  }, [location.search]);
  useEffect(() => {
    fetchRolesOptions(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  var organizationid = localStorage.getItem("organizationid");

  const fetchRolesOptions = async () => {
    try {
        const response = await get('roles');
        const studentRoles = response.response.filter(role => 
          role?.roletype === "Student" && 
          role?.organization && 
          role?.organization?.id === organizationid
      );
      
        // const roleStudent = response.response.find(role => role.roletype === "Student" && role.organization && role.organization?.id === organizationid);
        // if (roleStudent) {
        //     // setSelectedOptionRoles("669f9e08346a92314587a215");
        //     setFormData(prevState => ({
        //               ...prevState,
        //               role: roleStudent.id 
        //               // role:"669f9e08346a92314587a215"
        //           }));
        // } 
        // else {
        //     console.error('Role with slug "Student" not found.');
        // }
        debugger
        const options = studentRoles.map(role => ({
            value: role.id,
            label: role.role
        }));
        debugger
        setOptionsRoles(options);
    } catch (error) {
        console.error('Error fetching roles options:', error);
    }
  };
  const fetchStudents = async (id) => {
    try {
      get("users/" + id)
        .then((response) => {
          debugger
          setStudents(response.response);
          setFormData(response.response);
          setSelectedOptionRoles(response.response.role);
          setSelectedMonth(response?.response?.month); 
          setAcademicYear(response?.response?.academicYear);
        })
        .catch((error) => console.error("Error fetching data:", error));
    } catch (error) {
      console.error("Error fetching Students:", error);
    }
  };

  //   useEffect(() => {
  //     if (formData?.role) {
  //         const defaultOption = optionsRoles.find(option => option.value === formData?.role);
  //         setSelectedOptionRoles(defaultOption);
  //     }
  // }, [formData?.role, optionsRoles]);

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
  
  // Update the state with the validated value
  setFormData(prevState => ({
    ...prevState,
    [name]: newValue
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
const handleChangeRoles = (selectedOptionRoles) => {
  setSelectedOptionRoles(selectedOptionRoles);
  setFormData(prevState => ({
      ...prevState,
      role: selectedOptionRoles 
  }));
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedFormData = {
        ...formData,
        ...formData,
        month: selectedMonth, 
        academicYear: academicYear, 
        updatedBy: localStorage.getItem("authorid"),
      };
      const responseData = await put("users/" + id, updatedFormData);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/allstudents";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };
  debugger
  return (
    <DashboardContent pageTitle="Edit Student">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3> Edit Student </h3>
                </div>
              </div>
              <div className="student-info">
                <Form onSubmit={handleSubmit} id="editemp" className="mt-5">
                  <Row>
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label htmlFor="empusername">
                        Student Username:
                      </Form.Label>
                      <Form.Control
                        type="text"
                        id="username"
                        name="username"
                        className="form-control"
                        value={formData?.username}
                        onChange={handleChange}
                        required
                      />
                    </Col> */}
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Password:</Form.Label>
                      <Form.Control
                        type={isVisible ? 'text' : 'password'}
                        id="password"
                        name="password"
                        className="form-control"
                        value={formData?.password}
                        onChange={handleChange}
                        required
                      />
                    </Col> */}
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>First name:</Form.Label>
                      <Form.Control
                        type="text"
                        id="firstname"
                        name="firstname"
                        className="form-control"
                        value={formData?.firstname}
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
                        value={formData?.lastname}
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
                        className="form-control"
                        value={formData?.email}
                        onChange={handleEmailChange}
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Phone:</Form.Label>
                      <Form.Control
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        className={`form-control ${phoneError ? 'is-invalid' : ''}`}
                        value={formData?.phoneNumber}
                        onChange={handleChange}
                        required
                      />
                      {phoneError && <div className="invalid-feedback">{phoneError}</div>}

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
                        value={formData?.city}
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
                        value={formData?.state}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    </Row>
                  <Row>
                         <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                        <Form.Label>Pincode:</Form.Label>
                                        <Form.Control type="text" id="pincode" name="pincode" className="form-control" onChange={handleChange} value={formData.pincode} required />
                                      </Col>
                                      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                        <Form.Label>Role:</Form.Label>
                                        <SelectField options={optionsRoles} 
                                        onChange={handleChangeRoles} placeholder="Select Role" 
                                        selected={formData?.role?.id} />     
                    
                                      </Col>
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Role:</Form.Label>
                      <SelectField
                        options={optionsRoles}
                        onChange={handleChangeRoles}
                        selected={formData?.role.id}
                      />
                    </Col> */}
                    {/* <Col
                      md={6}
                      xl={6}
                      lg={6}
                      xs={12}
                      className="form-group"
                    ></Col> */}
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Month:</Form.Label>
                      <SelectField 
                        options={months} 
                        onChange={(option) => setSelectedMonth(option)} 
                        placeholder="Select Month" 
                        value={months.find(month => month.value === formData?.month) || null} // Set the selected month
                        selected={formData.month}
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
                        onChange={(e) => setAcademicYear(e.target.value)} 
                        required 
                      />
                    </Col>
                  </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Button
                        type="submit"
                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                      >
                        Update Student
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

export default EditStudent;
