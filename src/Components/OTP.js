import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { post } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import { useLocation } from "react-router-dom";
function OTP() {
    
    // const [OTP, setOTP] = useState("");
    const [formData, setFormData] = useState({
      
      email: '',
      otp: '',
      logo: "https://greenbugmongodb.s3.ap-southeast-2.amazonaws.com/prod/default/Organization/Logos/logo.png"
    });
    const [email, setEmail] = useState(null);
    const [redirectUrl, setRedirectUrl] = useState(null);
    const location = useLocation();
  
    useEffect(() => {
      const searchParams = new URLSearchParams(location.search);
      const id = searchParams.get('email');
      const redirect = searchParams.get('redirectUrl');
      
      setEmail(id);
      setRedirectUrl(redirect);
      setFormData(prevState => ({
        ...prevState,
        email: id
      }));
    }, [location.search]);
  
    const handleChange = (e) => {
      const { name, value } = e.target;
      const numericValue = parseInt(value, 10);
      setFormData(prevState => ({
        ...prevState,
        [name]: numericValue
      }));
    };
    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        
        const responseData = await post('/auth/verify-email-otp', formData);
        if(responseData.statusCode === 201){
          toast.success("OTP verified Successfully", {
            onClose: () => {
              const redirectPath = redirectUrl 
                ? `/setpassword?email=${email}&redirectUrl=${encodeURIComponent(redirectUrl)}`
                : `/setpassword?email=${email}`;
              window.location.href = redirectPath;
            },
          });
        } else {
          toast.error(responseData.response);
      }
      } catch (error) {
        console.error('Error submitting form:', error);
      }
    };
  
    return (
      <>
        <div className="login-page-wrap">
          <div className="login-page-content">
            <div className="login-box">
              <div className="item-logo">
                <p className="menulogoonlog">
                  OTP
                </p>
              </div>
              <Form id="salogin" className="form-box" onSubmit={handleSubmit}>
                <Form.Group className="form-group" controlId="formBasicEmail">
                  <Form.Label>OTP</Form.Label>
                  <Form.Control className="form-control" onChange={handleChange}
                    type="text"
                    placeholder="Enter OTP"
                    name="otp"
                    // onChange={(e) => setOTP(e.target.value)}
                  />
                </Form.Group>

  
                <Button variant="primary" type="submit" className="login-btn btn-fill-lg">
                  Submit OTP
                </Button>
              </Form>
              <div className="sign-up">Back to <a href="/">Login now!</a></div>
              <ToastContainer />
            </div>

          </div>
        </div>
      </>
    );
}

export default OTP;