import React, { useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import { get, post } from './rest';

function EnquiryForm() {
    const [formData, setFormData] = useState({
    });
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
      const handleSubmit = async (e) => {
        e.preventDefault();
        try {
          let updatedFormData = { 
            ...formData,
            organization: localStorage.getItem("organizationid")
          };

          const responseData = await post('/enquiries', updatedFormData);
          if(responseData.statusCode === 201){
          let organizationid = localStorage.getItem("organizationid");
          let authorid = localStorage.getItem("authorid");
          const orgAdminResponse = await get(`/users`);
            const orgAdmins = orgAdminResponse.response.filter(user => 
                user.organization && user.organization?.id === organizationid && user.role && user.role?.roletype === "organizationadmin"
            );
    debugger
        // Post notification to each organization's admin
          for (const orgAdmin of orgAdmins) {
            debugger
            await post('/notifications', {
                  message: `Got A New Enquiry.`,
                  user: orgAdmin.id, // Using organization admin user ID for the specific org
                  organization: organizationid,                
                  type: "enquiries",
                  link:"/leads"
              });

          }
          toast.success("Submitted Successfully", {
            onClose: () => {
              window.location.href='/';
            },
          });

          }
        } catch (error) {
          console.error('Error submitting form:', error);
        }
      };
    return (
        <Container fluid className='enquiryrow'>
            <Row className="enquiry-form-row" >
                <Col md={12} className="bg-white">
                    <Form onSubmit={handleSubmit} className="form-box">
                        <Form.Group className="form-group">
                            <Form.Label>Name</Form.Label>
                            <Form.Control type="text" name="name" placeholder="Enter your name" className="form-control" onChange={handleChange} required/>
                        </Form.Group>

                        <Form.Group className="form-group">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" placeholder="Enter your email" className="form-control" onChange={handleChange} required/>
                        </Form.Group>
                        <Form.Group className="form-group">
                            <Form.Label>Phone:</Form.Label>
                            <Form.Control type="tel" id="phoneNumber" name="phoneNumber" placeholder="Enter Phone number" className={`form-control ${phoneError ? 'is-invalid' : ''}`} onChange={handleChange} required />
                            {phoneError && <div className="invalid-feedback">{phoneError}</div>}
                        </Form.Group>
                        <Form.Group className="form-group">
                            <Form.Label>Message</Form.Label>
                            <Form.Control as="textarea" name="message" rows={3} placeholder="Enter your message" className="form-control" onChange={handleChange} required/>
                        </Form.Group>

                        <Button className='mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark' type="submit">
                            Submit
                        </Button>
                    </Form>
                </Col>
            </Row>
            <ToastContainer />
        </Container>
    );
}

export default EnquiryForm;
