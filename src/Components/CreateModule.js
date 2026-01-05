import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { get, post } from './rest';
import { toast, ToastContainer } from 'react-toastify';
import QuillEditor from './QuillEditor';

const CreateModule = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null); // Changed to null initially
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleSummary, setModuleSummary] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');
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
            (course.organization === organizationid)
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

  const handleChangeCourse = (selectedOption) => {
    setSelectedCourse(selectedOption); // Set the entire selected option
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");

    if (!selectedCourse) {
      toast.error('Please select a course before creating a module');
      return;
    }

    try {
        debugger
      const response = await post('/coursemodule', { 
        title: moduleTitle, 
        organization: organizationid, 
        course: selectedCourse,
        module_summary: moduleSummary,
        module_description: moduleDescription,
        academicYear: localStorage.getItem("academicYear")
      });

      if (response.statusCode === 201) {
        toast.success('New module added successfully', {
          onClose: () => {
            window.location.href = "/modules";
          }
        });
      } else {
        toast.error('Failed to add new module');
      }
    } catch (error) {
      console.error('Error adding new module:', error);
      toast.error('Failed to add new module');
    }
  };

  return (
    <DashboardContent pageTitle="Create Module">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Module</h3>
                </div>
              </div>
              <Form onSubmit={handleSubmit} id="createModule" className="mt-5">
                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse} // Should be an object
                      placeholder="Select Course" 
                      onChange={handleChangeCourse}
                      required
                    />
                  </Col>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Module:</Form.Label>
                    <Form.Control
                      type="text"
                      id="title"
                      value={moduleTitle}
                      onChange={(e) => setModuleTitle(e.target.value)}
                      required
                    />
                  </Col>
                  </Row>
                  <Row>
                    
                    <Col md={8} className="form-group">
                      <Form.Label>Module Summary:</Form.Label>
                      <QuillEditor
                        name="module_summary"
                        value={moduleSummary}
                        onChange={(content) => setModuleSummary(content)}
                      />
                    </Col>
                    <Col md={8} className="form-group">
                      <Form.Label>Module Description:</Form.Label>
                      <QuillEditor
                        name="module_description"
                        value={moduleDescription}
                        onChange={(content) => setModuleDescription(content)}
                      />
                    </Col>
                    </Row>
                  <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                      Create Module                        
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

export default CreateModule;
