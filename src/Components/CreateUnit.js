import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { get, post } from './rest';
import { toast, ToastContainer } from 'react-toastify';
import QuillEditor from './QuillEditor';

const CreateUnit = () => {
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]); // For storing modules
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [unitSummary, setUnitSummary] = useState('');
  const [unitDescription, setUnitDescription] = useState('');
  const [unitTitle, setUnitTitle] = useState('');
  const organizationid = localStorage.getItem("organizationid");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await get('courses');
        let options = [];
        const authorid = localStorage.getItem("authorid");
        const role = localStorage.getItem("roletype");

        if (role === 'organizationadmin') {   
          options = response.response.filter(course => course.organization === organizationid || !course.organization)
            .map(course => ({
              value: course.id,
              label: course.course_title
            }));
        } else {
          options = response.response.filter(course => 
            (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid)) &&
            (course.organization === organizationid || !course.organization)
          ).map(course => ({
            value: course.id,
            label: course.course_title
          }));
        }
        setCourses(options);
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  const handleChangeCourse = async (selectedOption) => {
    setSelectedCourse(selectedOption);

    // Fetch modules for the selected course
    try {
      const response = await get(`courseModule?course=${selectedOption}`);
      const moduleOptions = response.response.map(module => ({
        value: module.id,
        label: module.title
      }));
      setModules(moduleOptions); // Set modules for the selected course
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  const handleChangeModule = (selectedOption) => {
    setSelectedModule(selectedOption);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");

    if (!selectedCourse) {
      toast.error('Please select a course before creating a unit');
      return;
    }

    try {
      debugger
      const response = await post('/coursechapter', { 
        title: unitTitle, 
        organization: organizationid, 
        course: selectedCourse, // Send selected course ID
        courseModule: selectedModule ? selectedModule : null,
        unit_summary: unitSummary,
        unit_description: unitDescription,
        academicYear: localStorage.getItem("academicYear")
      });
        debugger
      if (response.statusCode === 201) {
        toast.success('New unit added successfully', {
          onClose: () => {
            window.location.href = "/units";
          }
        });
      } else {
        toast.error('Failed to add new unit');
      }
    } catch (error) {
      console.error('Error adding new unit:', error);
      toast.error('Failed to add new unit');
    }
  };

  return (
    <DashboardContent pageTitle="Create Unit">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Unit</h3>
                </div>
              </div>
              <Form onSubmit={handleSubmit} id="CreateUnit" className="mt-5">
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse}
                      placeholder="Select Course" 
                      onChange={handleChangeCourse}
                      required
                    />
                  </Col>

                  {/* Show module field only when a course is selected */}
                  {/* {selectedCourse && ( */}
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Select Module:</Form.Label>
                      <SelectField 
                        options={modules}
                        value={selectedModule}
                        placeholder="Select Module" 
                        onChange={handleChangeModule}
                        required
                      />
                    </Col>
                  {/* )} */}
                  </Row>
                  <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Unit:</Form.Label>
                    <Form.Control
                      type="text"
                      id="title"
                      value={unitTitle}
                      onChange={(e) => setUnitTitle(e.target.value)}
                      required
                    />
                  </Col>
                </Row>
                <Row>
                    
                    <Col md={8} className="form-group">
                      <Form.Label>Unit Summary:</Form.Label>
                      <QuillEditor
                        name="unit_summary"
                        value={unitSummary}
                        onChange={(content) => setUnitSummary(content)}
                      />
                    </Col>
                    <Col md={8} className="form-group">
                      <Form.Label>Unit Description:</Form.Label>
                      <QuillEditor
                        name="unit_description"
                        value={unitDescription}
                        onChange={(content) => setUnitDescription(content)}
                      />
                    </Col>
                    </Row>
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                      Create Unit                        
                    </Button>
                  </Col>
                </Row>
              </Form>
            </div>
          </div>
        </Col>
      </Row>
      <ToastContainer />
    </DashboardContent>
  );
};

export default CreateUnit;
