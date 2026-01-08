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
  const [organizationName, setOrganizationName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const queryParams = new URLSearchParams(window.location.search);
  const redirectUrlParam = queryParams.get('redirectUrl');
  const courseId = queryParams.get('courseId');
  const courseType = queryParams.get('courseType');
  
  useEffect(() => {
    const initializeOrganization = async () => {
      const orgId = localStorage.getItem("organizationid");
      
      if (orgId && orgId !== "undefined" && orgId !== null) {
        setCurrentOrganizationId(orgId);
        
        // Fetch organization name to display
        try {
          const response = await get("organization");
          const org = response.response.find(o => o.id === orgId);
          if (org) {
            setOrganizationName(org.adminOrganization);
            console.log("✅ Organization loaded:", org.adminOrganization, orgId);
          }
        } catch (error) {
          console.error("❌ Error fetching organization:", error);
        }
      } else {
        console.error("❌ No organization ID found in localStorage");
        toast.error("Organization not detected. Please refresh the page.");
      }
    };
    
    initializeOrganization();
    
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

    if (!email || !email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await get("users");
      
      if (!response || !response.response || !Array.isArray(response.response)) {
        toast.error("Unable to fetch users. Please try again.");
        setIsLoading(false);
        return;
      }
      
      console.log("🔍 Looking for email:", email);
      console.log("🏢 Current organization ID:", currentOrganizationId);
      console.log("🏢 Current organization name:", organizationName);
      
      // ✅ CRITICAL: Find user with matching email AND organization
      const responseData = response.response.filter(
        (user) => user.email === email && user.organization?.id === currentOrganizationId
      );
      
      console.log("📊 Matching users found:", responseData.length);
      
      if (responseData.length === 0) {
        // ✅ Check if email exists in OTHER organizations
        const emailExistsElsewhere = response.response.find(
          (user) => user.email === email && user.organization?.id !== currentOrganizationId
        );
        
        if (emailExistsElsewhere) {
          const otherOrgName = emailExistsElsewhere.organization?.adminOrganization || 'another organization';
          console.error("❌ Email belongs to different org:", otherOrgName);
          
          toast.error(
            `This email (${email}) is registered with "${otherOrgName}". You are trying to access "${organizationName}". Please use the correct website for your organization.`,
            { autoClose: 6000 }
          );
        } else {
          console.error("❌ Email not found in any organization");
          toast.error("Email not found. Please check and try again.");
        }
        setIsLoading(false);
        return;
      }
      
      const user = responseData[0];
      
      // ✅ Double-check organization match (paranoid validation)
      if (user.organization?.id !== currentOrganizationId) {
        console.error("❌ CRITICAL: Organization mismatch detected!");
        console.error("  User org:", user.organization?.id, user.organization?.adminOrganization);
        console.error("  Current org:", currentOrganizationId, organizationName);
        
        toast.error(
          `Access denied! This account belongs to "${user.organization?.adminOrganization}". You are on "${organizationName}" website. Please use the correct URL.`,
          { autoClose: 6000 }
        );
        setIsLoading(false);
        return;
      }
      
      console.log("✅ User validated for organization:", organizationName);
      
      // ✅ Store logo, DON'T overwrite organizationid!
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
          toast.success("OTP sent to your email", {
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
      
      setIsLoading(false);
    } catch (error) {
      console.error("💥 Error in handleContinue:", error);
      toast.error("Something went wrong. Please try again.");
      setIsLoading(false);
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
    
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    
    try {
      const payload = {
        email: email,
        password: password,
        organizationId: currentOrganizationId
      };
      
      console.log("🔐 Login attempt:", {
        email,
        organization: organizationName,
        organizationId: currentOrganizationId
      });
      
      const responseData = await post("auth/login", payload);

      if (responseData.statusCode === 201) {
        if (responseData.response && responseData.response._id) {
          
          // ✅ CRITICAL: Verify user belongs to current organization
          const userOrgId = responseData.response.organization?._id || responseData.response.organization?.id;
          
          console.log("🔍 Validating organization match:");
          console.log("  User's org ID:", userOrgId);
          console.log("  Current org ID:", currentOrganizationId);
          console.log("  User's org name:", responseData.response.organization?.adminOrganization);
          console.log("  Current org name:", organizationName);
          
          if (userOrgId !== currentOrganizationId) {
            const userOrgName = responseData.response.organization?.adminOrganization || 'another organization';
            
            console.error("❌ CRITICAL: Organization mismatch after login!");
            console.error("  User belongs to:", userOrgName, userOrgId);
            console.error("  Trying to access:", organizationName, currentOrganizationId);
            
            toast.error(
              `Access denied! Your account belongs to "${userOrgName}". You are trying to login to "${organizationName}". Please use the correct website.`,
              { autoClose: 6000 }
            );
            setIsLoading(false);
            
            // Clear any stored auth data
            localStorage.removeItem("authorid");
            localStorage.removeItem("roleid");
            return;
          }
          
          console.log("✅ Organization validated successfully!");
          
          // ✅ Organization matches - proceed with login
          if (responseData.response.organization) {
            localStorage.setItem("authorid", responseData.response._id);
            localStorage.setItem("authorname", responseData.response.firstname);
            localStorage.setItem("authoremail", responseData.response.email);
            localStorage.setItem("roleid", responseData.response.role._id);
            localStorage.setItem("roletype", responseData.response.role?.roletype);
            localStorage.setItem("rolename", responseData.response.role.role);
            localStorage.setItem("logo", responseData.response.organization.logo);
            
            // ✅ IMPORTANT: DON'T overwrite organizationid - domain-based ID should remain
            // localStorage.setItem("organizationid", responseData.response.organization._id);
            
            localStorage.setItem(
              "organizationname",
              responseData.response.organization.adminOrganization
            );
            localStorage.setItem("websiteUrl", window.location.origin);

            console.log("🎉 Login successful for:", responseData.response.firstname);

            toast.success(`Welcome to ${organizationName}!`, {
              onClose: () => {
                if (redirectUrl) {
                  window.location.href = redirectUrl;
                } else {
                  window.location.href = "/home";
                }
              },
            });
          } else {
            toast.error("Organization data not found in response");
            setIsLoading(false);
          }
        } else {
          toast.error("Invalid response from server");
          setIsLoading(false);
        }
      } else {
        // Backend returned error
        const errorMessage = responseData.message || `Invalid credentials for ${organizationName}`;
        console.error("❌ Login failed:", errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("💥 Login error:", error);
      toast.error("Login failed. Please check your credentials and try again.");
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="login-page-wrap">
        <div className="login-page-content">
          <div className="login-box">
            <div className="item-logo">
              <p className="menulogoonlog">Login</p>
              {organizationName && (
                <p style={{fontSize: '12px', color: '#666', marginTop: '5px', fontWeight: '500'}}>
                  {organizationName}
                </p>
              )}
            </div>
            <Form id="salogin" className="form-box" onSubmit={handleSubmit}>
              <Form.Group className="form-group" controlId="formBasicEmail">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  className="form-control"
                  type="email"
                  placeholder="Enter Email"
                  name="email"
                  value={email}
                  onChange={handleChange}
                  onKeyPress={handleEmailKeyPress}
                  disabled={isContinueClicked || isLoading}
                  required
                />
              </Form.Group>

              {!isContinueClicked && (
                <Button
                  className="login-btn btn-fill-lg"
                  onClick={handleContinue}
                  disabled={!currentOrganizationId || isLoading || !email}
                >
                  {isLoading ? "Checking..." : "Continue"}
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
                      disabled={isLoading}
                      required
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
                      <i className={`fa-regular ${isVisible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </span>
                  </Form.Group>
                  <Button 
                    type="submit" 
                    className="login-btn btn-fill-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? "Logging in..." : "Login"}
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
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}

export default LoginSuperAdmin;