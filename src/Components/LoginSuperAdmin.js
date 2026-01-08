import { useEffect, useState } from "react";
import "./Admin.css";
import { Form, Button } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { get, post } from "./rest";

function LoginSuperAdmin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isContinueClicked, setIsContinueClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [currentOrganizationId, setCurrentOrganizationId] = useState("");
  
  const queryParams = new URLSearchParams(window.location.search);
  const redirectUrlParam = queryParams.get('redirectUrl');
  const courseId = queryParams.get('courseId');
  const courseType = queryParams.get('courseType');
  
  useEffect(() => {
    const orgId = localStorage.getItem("organizationid");
    if (orgId && orgId !== "undefined" && orgId !== null) {
      setCurrentOrganizationId(orgId);
      console.log("Current Organization ID:", orgId);
    } else {
      toast.error("Organization not detected. Please refresh the page.");
    }
    
    if (redirectUrlParam) {
      setRedirectUrl(redirectUrlParam); 
    }  
  }, [redirectUrlParam]);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "email") {
      setEmail(value);
    } else if (name === "password") {
      setPassword(value);
    }
  };

  const handleContinue = async () => {
    if (!currentOrganizationId) {
      toast.error("Organization not detected. Please refresh the page.");
      return;
    }

    try {
      const response = await get("users");
      
      if (!response || !response.response || !Array.isArray(response.response)) {
        toast.error("Unable to fetch users. Please try again.");
        return;
      }
      
      const responseData = response.response.filter(
        (user) => user.email === email && user.organization?.id === currentOrganizationId
      );
      
      if (responseData.length > 0) {
        const user = responseData[0];
        
        if (user.organization?.id !== currentOrganizationId) {
          toast.error("Email not found in this organization. Please check and try again.");
          return;
        }
        
        // ✅ ONLY store logo, DON'T overwrite organizationid!
        if (user.organization?.logo) {
          localStorage.setItem("logo", user.organization.logo);
        }
        
        if (user && user.isloginfirsttime) {
          const otpResponse = await post("/auth/send-email-otp", {
            logo: user.organization?.logo || localStorage.getItem("logo"),
            email: email,
            organizationId: currentOrganizationId
          });
          
          if (otpResponse.statusCode === 201) {
            toast.success("OTP sent to your Mail", {
              onClose: () => {
                const otpRedirect = redirectUrl 
                  ? `/otp?email=${email}&redirectUrl=${encodeURIComponent(redirectUrl)}`
                  : `/otp?email=${email}`;
                window.location.href = otpRedirect;
              },
            });
          } else {
            toast.error(otpResponse.response || "Failed to send OTP");
          }
        } else {
          setShowPassword(true);
          setIsContinueClicked(true);
        }
      } else {
        toast.error("Email not found in this organization. Please check and try again.");
      }
    } catch (error) {
      console.error("Error in handleContinue:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleEmailKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleContinue();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentOrganizationId) {
      toast.error("Organization not detected. Please refresh the page.");
      return;
    }
    
    try {
      const payload = {
        email: email,
        password: password,
        organizationId: currentOrganizationId
      };
      
      console.log("Login payload:", payload);
      
      const responseData = await post("auth/login", payload);

      if (responseData.statusCode === 201) {
        if (responseData.response && responseData.response._id) {
          // ✅ Verify organization matches
          if (responseData.response.organization?._id !== currentOrganizationId) {
            toast.error("Invalid organization access. This user belongs to a different organization.");
            return;
          }
          
          if (responseData.response.organization) {
            localStorage.setItem("authorid", responseData.response._id);
            localStorage.setItem("authorname", responseData.response.firstname);
            localStorage.setItem("authoremail", responseData.response.email);
            localStorage.setItem("roleid", responseData.response.role._id);
            localStorage.setItem("roletype", responseData.response.role?.roletype);
            localStorage.setItem("rolename", responseData.response.role.role);
            localStorage.setItem("logo", responseData.response.organization.logo);
            
            // ✅ DON'T overwrite - URL organization ID should remain
            // localStorage.setItem("organizationid", responseData.response.organization._id);
            
            localStorage.setItem(
              "organizationname",
              responseData.response.organization.adminOrganization
            );
            localStorage.setItem("websiteUrl", window.location.origin);

            toast.success("Login Successful", {
              onClose: () => {
                if (redirectUrl) {
                  window.location.href = redirectUrl;
                } else {
                  window.location.href = "/home";
                }
              },
            });
          } else {
            toast.error("Organization not found");
          }
        } else {
          toast.error("Invalid response from server");
        }
      } else {
        toast.error(responseData.message || "Invalid credentials for this organization");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <>
      <div className="login-page-wrap">
        <div className="login-page-content">
          <div className="login-box">
            <div className="item-logo">
              <p className="menulogoonlog">Login</p>
              {currentOrganizationId && (
                <p style={{fontSize: '10px', color: '#999', marginTop: '5px'}}>
                  Org: {currentOrganizationId.substring(0, 8)}...
                </p>
              )}
            </div>
            <Form id="salogin" className="form-box" onSubmit={handleSubmit}>
              <Form.Group className="form-group" controlId="formBasicEmail">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  className="form-control"
                  type="text"
                  placeholder="Enter Email"
                  name="email"
                  value={email}
                  onChange={handleChange}
                  onKeyPress={handleEmailKeyPress}
                  disabled={isContinueClicked}
                />
              </Form.Group>

              {!isContinueClicked && (
                <Button
                  className="login-btn btn-fill-lg"
                  onClick={handleContinue}
                  disabled={!currentOrganizationId}
                >
                  Continue
                </Button>
              )} 

              {showPassword && (
                <> 
                  <Form.Group
                    className="form-group"
                    controlId="formBasicPassword"
                    style={{ position: "relative" }}
                  >
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      className="form-control"
                      type={isVisible ? "text" : "password"}
                      placeholder="Enter password"
                      name="password"
                      value={password}
                      onChange={handleChange}
                    />
                    <span
                      onClick={toggleVisibility}
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "55%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                      }}
                    >
                      <i className="fa-regular fa-eye"></i>
                    </span>
                  </Form.Group>
                  <Button type="submit" className="login-btn btn-fill-lg">
                    Login
                  </Button>
                </>
              )} 

              <Form.Group className="form-group d-flex text-left">
                <a href="/forgotpassword" className="forgot-btn">
                  Forgot Password?
                </a>
              </Form.Group>

              <Form.Group className="form-group mt-4 d-flex justify-content-end">
                <a href="/signup" className="forgot-btn">
                  Student SignUp
                </a>
              </Form.Group>
            </Form>
          </div>
        </div>
      </div>
      <ToastContainer />
    </>
  );
}

export default LoginSuperAdmin;