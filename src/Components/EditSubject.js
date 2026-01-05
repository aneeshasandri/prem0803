import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { get, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";

function EditSubject() {
  const [formData, setFormData] = useState({
  });
  const [subjects, setSubjects] = useState([]);
  // const [courses, setCourses] = useState([]);
  // const [selectedCourse, setSelectedCourse] = useState(null);
  const [id, setId] = useState(null);
  const location = useLocation();
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id); // Set the ID value in the state variable
    fetchSubjects(id); // Fetch Subjects data based on the ID
  }, [location.search]);

  const fetchSubjects = async (id) => {
    try {
        const response = await get('pqsubject/' + id);
        setSubjects(response.response);
        // setSelectedCourse(response.response.course?.id);
      // Update form data with fetched organization data
      setFormData(response.response);
      
    } catch (error) {
      console.error("Error fetching Subjects:", error);
    }
  };
  const [response, setResponse] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };
  // const handleChangeCourse = (selectedOption) => {
  //   setSelectedCourse(selectedOption);
  //   setFormData((prevState) => ({
  //     ...prevState,
  //     course: selectedOption,
  //   }));
  // };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const updatedFormData = {
      ...formData,
      updatedBy : localStorage.getItem("authorid"),
      academicYear: localStorage.getItem("academicYear"),
    };
    try {
      const responseData = await put("pqsubject/" + id, updatedFormData);
      setResponse(responseData);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/Subjects";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
    }
  };

  return (
    <DashboardContent pageTitle="Edit Subject">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Edit Subject</h3>
                </div>
              </div>
              <div className="student-info">
                <Form
                  onSubmit={handleSubmit}
                  id="editSubject"
                  className="mt-5"
                >
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label htmlFor="subject">
                        Subject Title:
                      </Form.Label>
                      <Form.Control
                        type="text"
                        id="subject"
                        name="title"
                        className="form-control"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse} // Should be an object
                      placeholder="Select Course" 
                      selected={selectedCourse}
                      onChange={handleChangeCourse}
                      required
                    />
                  </Col> */}
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >
                        Update Subject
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

export default EditSubject;
