import { useState } from "react";
import { Button, Col, Form, Row } from "react-bootstrap";
import { post } from './rest';
import { ToastContainer, toast } from 'react-toastify';

function ChangePassword() {
    const [password, setPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [confirmPasswordError, setConfirmPasswordError] = useState("");
    const [isVisible, setIsVisible] = useState(false);

    const toggleVisibility = () => {
        setIsVisible(!isVisible);
    };
    // Validate new password
    function validatePassword(value) {
        if (value.length < 8 || !value.match(/[0-9]/) || !value.match(/[a-zA-Z]/)) {
            setPasswordError("Password must be at least 8 characters long and contain at least one letter and one number.");
        } else {
            setPasswordError("");
        }
    }

    // Validate confirm password
    function validateConfirmPassword(value) {
        if (value !== newPassword) {
            setConfirmPasswordError("Passwords do not match.");
        } else {
            setConfirmPasswordError("");
        }
    }

    // Handle password change submission
    async function handleChangePassword(e) {
        e.preventDefault();

        // Validate both new password and confirm password
        validatePassword(newPassword);
        validateConfirmPassword(confirmPassword);

        const authorid = localStorage.getItem("authorid");

        // Proceed only if there are no validation errors
        if (!passwordError && !confirmPasswordError) {
            try {
                const formData = {
                    oldPassword: password,
                    newPassword: newPassword,
                    userId: authorid
                };
                debugger
                const responseData = await post('/auth/change-password', formData);

                if (responseData.statusCode === 201) {
                    toast.success(responseData.response, {
                        onClose: () => {
                            window.location = '/';
                        }
                    });

                    // Reset form after success
                    setPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                } else {
                    toast.error(responseData.response);
                }
            } catch (error) {
                console.error('Error changing password:', error);
                toast.error("An error occurred while changing the password.");
            }
        }
    }

    return (
        <>
            <div className="login-page-wrap">
                <div className="login-page-content">
                    <div className="login-box">
                        <div className="item-logo">
                            <p className="menulogoonlog">Change Password</p>
                        </div>
                        <Form id="salogin" className="form-box" onSubmit={handleChangePassword}>
                            <Row>
                                <Col md={8} xl={8} lg={8} xs={12} className="form-group" style={{ position: 'relative' }}>
                                    <Form.Label>Current Password</Form.Label>
                                    <Form.Control
                                        type={isVisible ? 'text' : 'password'}
                                        placeholder="Enter Current Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <span
                                        onClick={toggleVisibility}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '55%',
                                            transform: 'translateY(-50%)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <i className="fa-regular fa-eye"></i>
                                    </span>
                                </Col>
                                <Col md={8} xl={8} lg={8} xs={12} className="form-group" style={{ position: 'relative' }}>
                                    <Form.Label>New Password</Form.Label>
                                    <Form.Control
                                        type={isVisible ? 'text' : 'password'}
                                        placeholder="Enter New Password"
                                        value={newPassword}
                                        onChange={(e) => {
                                            setNewPassword(e.target.value);
                                            validatePassword(e.target.value);
                                        }}
                                    />
                                    <span
                                        onClick={toggleVisibility}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '55%',
                                            transform: 'translateY(-50%)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <i className="fa-regular fa-eye"></i>
                                    </span>
                                    {passwordError && <p className="error-message text-danger">{passwordError}</p>}
                                </Col>
                                <Col md={8} xl={8} lg={8} xs={12} className="form-group" style={{ position: 'relative' }}>
                                    <Form.Label>Confirm New Password</Form.Label>
                                    <Form.Control
                                        type={isVisible ? 'text' : 'password'}
                                        placeholder="Confirm Password"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
                                            validateConfirmPassword(e.target.value);
                                        }}
                                    />
                                    <span
                                        onClick={toggleVisibility}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '55%',
                                            transform: 'translateY(-50%)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <i className="fa-regular fa-eye"></i>
                                    </span>
                                    {confirmPasswordError && <p className="error-message text-danger">{confirmPasswordError}</p>}
                                </Col>
                            </Row>
                            <Row>
                                <Button 
                                    variant="primary" 
                                    type="submit" 
                                    className="login-btn btn-fill-lg"
                                    disabled={passwordError || confirmPasswordError || !password || !newPassword || !confirmPassword}
                                >
                                    Change Password
                                </Button>
                            </Row>
                        </Form>
                    </div>
                    <ToastContainer />
                </div>
            </div>
        </>
    );
}

export default ChangePassword;
