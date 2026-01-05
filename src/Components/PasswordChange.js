import { useState } from "react";
import { Button, Col, Form, Row } from "react-bootstrap";
import { post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import DashboardContent from "./DashboardContent";

function PasswordChange() {
  const [password, setPassword] = useState("");
  const [newPassword, setnewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };
  function validatePassword(value) {
    if (value.length < 8 || !value.match(/[0-9]/) || !value.match(/[a-zA-Z]/)) {
      setPasswordError(
        "Password must be at least 8 characters long and contain at least one letter and one number."
      );
    } else {
      setPasswordError("");
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();

    validatePassword(newPassword);
    const authorid = localStorage.getItem("authorid");
    try {
      const formData = {
        oldPassword: password,
        newPassword: newPassword,
        userId: authorid,
      };

      const responseData = await post("/auth/change-password", formData);

      if (responseData.statusCode === 201) {
        toast.success("Your Password Changed Successfully", {
          onClose: () => {
            // localStorage.removeItem("authorid");
            // localStorage.removeItem("authorname");
            // localStorage.removeItem("roleid");
            window.location = "/";
          },
        });
      } else {
        toast.error(responseData.response);
      }
      setResponse(responseData);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  }
  const [formData, setFormData] = useState({});
  const [response, setResponse] = useState(null);

  //   const handleChange = (e) => {
  //     const { name, value } = e.target;
  //     setFormData(prevState => ({
  //       ...prevState,
  //       [name]: value
  //     }));
  //   };

  return (
    <DashboardContent pageTitle="Change Password">
      <Form id="salogin" className="form-box" onSubmit={handleChangePassword}>
        <Row>
          <Col md={4}>
            <Form.Group
              className="form-group"
              controlId="formBasicPassword"
              style={{ position: "relative" }}
            >
              <Form.Label>Old Password</Form.Label>
              <Form.Control
                className="form-control"
                type={isVisible ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
              />
              <span
                onClick={toggleVisibility}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "75%",
                  transform: "translateY(-50%)",
                  cursor: "pointer",
                }}
              >
                <i className="fa-regular fa-eye"></i>
              </span>
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Col md={4}>
            <Form.Group
              className="form-group"
              controlId="formBasicnewPassword"
              style={{ position: "relative" }}
            >
              <Form.Label>New Password</Form.Label>
              <Form.Control
                className="form-control"
                type={isVisible ? "text" : "password"}
                placeholder="New password"
                value={newPassword}
                onChange={(e) => {
                  setnewPassword(e.target.value);
                  validatePassword(e.target.value);
                }}
              />
              <span
                onClick={toggleVisibility}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "75%",
                  transform: "translateY(-50%)",
                  cursor: "pointer",
                }}
              >
                <i className="fa-regular fa-eye"></i>
              </span>
              {passwordError && (
                <p className="error-message">{passwordError}</p>
              )}
            </Form.Group>
          </Col>
        </Row>

        <Button
          variant="primary"
          type="submit"
          className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
        >
          Change Password
        </Button>
      </Form>

      <ToastContainer />
    </DashboardContent>
  );
}

export default PasswordChange;
