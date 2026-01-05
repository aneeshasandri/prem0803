import { useEffect, useState } from "react";
import "./Admin.css";
import { Form, Button, Col, Row } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { get, post } from "./rest";
import { useLocation } from "react-router-dom";
import SelectField from "./SelectField";

function SignUp() {
  const location = useLocation();
  // const history = useHistory();
  const [isVisible, setIsVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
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
    const handleChangeMonth = (selectedOption) => {
      setSelectedMonth(selectedOption);
      setFormData(prevState => ({
        ...prevState,
        month: selectedOption.value // Assuming you want to save the month in formData
      }));
    };
    
    const handleChangeAcademicYear = (e) => {
      setAcademicYear(e.target.value);
      setFormData(prevState => ({
        ...prevState,
        academicYear: e.target.value // Save academic year in formData
      }));
    };
  const handleLoginClick = () => {
    // Get the current URL parameters
    const queryParams = new URLSearchParams(location.search);

    if (queryParams.toString()) {
        // If there are any parameters, redirect to login with them
        window.location.href =`/login?${queryParams.toString()}`;
    } else {
        // If there are no parameters, redirect to login normally
        window.location.href =`/login`;
    }
};

    const [formData, setFormData] = useState({
    });
    const [optionsRoles, setOptionsRoles] = useState([]);
    const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
    const [phoneError, setPhoneError] = useState('');
    const [emailExists, setEmailExists] = useState(false);
    var role = localStorage.getItem("roletype");
    var organizationid = localStorage.getItem("organizationid");
    useEffect(() => {
      fetchRolesOptions();
      
        setFormData(prevState => ({
          ...prevState,
          organization: organizationid 
        }));     
      
  }, [organizationid, role]);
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
        //  else {
        //     console.error('Role with slug "Student" not found.');
        // }
        const options = studentRoles.map(role => ({
            value: role.id,
            label: role.role
        }));
        if (options.length === 0) {
            toast.error('No Student roles found for the selected organization.');
        }else {
            // If roles are found, set the first role as the default selected option
            setSelectedOptionRoles(options[0]);
            setFormData(prevState => ({
                ...prevState,
                role: options[0].value // Set the default role in formData
            }));
        }
        setOptionsRoles(options);
    } catch (error) {
        console.error('Error fetching roles options:', error);
    }
  };
  const validatePasswords = (password, confirmPassword) => {
    if (password && confirmPassword && password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }
    setPasswordError(''); // Clear error if passwords match
    return true;
  };
  
  
  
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

    if (name === 'password' || name === 'confirmPassword') {
      validatePasswords(
        name === 'password' ? newValue : formData.password,
        name === 'confirmPassword' ? newValue : confirmPassword
      );
    }
  };
  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    validatePasswords(formData.password, value);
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
    const handleChangeRoles = (selectedOptionRoles) => {
      setSelectedOptionRoles(selectedOptionRoles);
      setFormData(prevState => ({
          ...prevState,
          role: selectedOptionRoles 
      }));
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!validatePasswords()) {
        return;
      }
      try {
        const updatedFormData = {
          ...formData,
          username: formData.firstname,
          password: formData.password, // Now sending the user-entered password
          month: selectedMonth,
          role: "669f9e08346a92314587a215", // Default role for Student
        // password: "abcd123",
        isloginfirsttime: false
        };
    
        debugger
        const responseData = await post('users', updatedFormData); 
        
        if(responseData.statusCode === 201){
          const username = formData.firstname;
          const useremail = formData.email;
          const websiteUrl = localStorage.getItem("websiteUrl");
          const organizationname = localStorage.getItem("organizationname");
          const queryParams = new URLSearchParams(location.search);
          let login = ""
          if (queryParams.toString()) {
              // If there are any parameters, redirect to login with them
             login =`/login?${queryParams.toString()}`;
          } else {
              // If there are no parameters, redirect to login normally
              login =`/login`;
          }
          const userData = {
            userName: username,
            organizationName: organizationname,
            userEmail: useremail,
            passwordResetLink: `${websiteUrl}${login}`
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
                window.location.href='/login';
              },
            });
          }
        } else {
          toast.error("Failed, Check again")
        }
      } catch (error) {
        console.error('Error submitting form:', error);
      }
    };
  return (
    <>
      <div className="login-page-wrap">
        <div className="login-page-content py-5" style={{height:"100%"}}>
          <div className="login-box">
            <div className="item-logo mb-0">
              <p className="menulogoonlog">
                Register
              </p>
            </div>
            <Form onSubmit={handleSubmit} id="createemp">
              <Row>
                  {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Student Username:</Form.Label>
                    <Form.Control type="text" id="username" name="username" className="form-control" onChange={handleChange} required />
                  </Col> */}
                  
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>First name:</Form.Label>
                    <Form.Control type="text" id="firstname" name="firstname" className="form-control" onChange={handleChange} required />
                  </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Last name:</Form.Label>
                    <Form.Control type="text" id="lastname" name="lastname" className="form-control" onChange={handleChange} required />
                  </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        <Form.Label>Phone:</Form.Label>
                        <Form.Control type="tel" id="phoneNumber" name="phoneNumber" className={`form-control ${phoneError ? 'is-invalid' : ''}`} onChange={handleChange} required />
                        {phoneError && <div className="invalid-feedback">{phoneError}</div>}
                    </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Email:</Form.Label>
                    <Form.Control type="email" id="email" name="email" className="form-control" onChange={handleEmailChange} required />
                  </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Password:</Form.Label>
                    <div className="position-relative">
                      <Form.Control 
                        type={isVisible ? 'text' : 'password'} 
                        id="password" 
                        name="password" 
                        className={`form-control ${passwordError ? 'is-invalid' : ''}`} 
                        onChange={handleChange} 
                        required 
                      />
                      <i 
                        className={`fas ${isVisible ? 'fa-eye-slash' : 'fa-eye'}`}
                        onClick={toggleVisibility}
                        style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          cursor: "pointer"
                        }}
                      />
                    </div>
                    {passwordError && <div className="invalid-feedback">{passwordError}</div>}
                  </Col>

                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Confirm Password:</Form.Label>
                    <Form.Control
                      type={isVisible ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      className={`form-control ${passwordError ? 'is-invalid' : ''}`}
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      required
                    />

                    {passwordError && <div className="invalid-feedback">{passwordError}</div>}
                  </Col>

                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>City:</Form.Label>
                    <Form.Control type="text" id="city" name="city" className="form-control" onChange={handleChange} required />
                  </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>State:</Form.Label>
                    <Form.Control type="text" id="state" name="state" className="form-control" onChange={handleChange} required />
                  </Col>
                  {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  </Col> */}
                   {/* <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                      <Form.Label>Role:</Form.Label>
                                      <SelectField options={optionsRoles} onChange={handleChangeRoles} placeholder="Select Role" />     
                  
                                    </Col> */}
                  {/* {showOrganizationField && (
                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        <Form.Label>Organization:</Form.Label>
                        <SelectField options={optionsOrganization} placeholder="Select Organization"  onChange={handleChangeOrganization} />
                      </Col>
                    )}   */}
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Pincode:</Form.Label>
                    <Form.Control type="text" id="pincode" name="pincode" className="form-control" onChange={handleChange} required />
                  </Col>
                  {/*  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                      
                                        <Form.Label>Month:</Form.Label>
                                        <SelectField 
                                          options={months} 
                                          onChange={handleChangeMonth} 
                                          placeholder="Select Month" 
                                        />
                                      </Col>

                                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                        <Form.Label>Academic Year:</Form.Label>
                                        <Form.Control 
                                          type="text" 
                                          id="academicYear" 
                                          name="academicYear" 
                                          className="form-control" 
                                          value={academicYear} 
                                          onChange={handleChangeAcademicYear}
                                        />
                                      </Col> */}
                  <Button type="submit" className="mt-5 login-btn btn-fill-lg" disabled={emailExists}>Create Student</Button>
              <Form.Group className="form-group text-center mt-4">
                <a onClick={handleLoginClick} className="forgot-btn ">
                  Already have an account? Login
                </a>                
              </Form.Group>
                </Row>
              </Form>
          
          </div>
        </div>
      </div>
      <ToastContainer />
    </>
  );
}

export default SignUp;
