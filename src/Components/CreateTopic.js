import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { get, post } from './rest';
import { toast, ToastContainer } from 'react-toastify';

const CreateTopic = () => {
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]); // For storing Subjects
  // const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [topicTitle, setTopicTitle] = useState('');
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
    const fetchSubjects = async () => {
      try {
        const response = await get('pqsubject');
        let options = [];
        const authorid = localStorage.getItem("authorid");
        const role = localStorage.getItem("roletype");

        if (role === 'organizationadmin') {   
          options = response.response.filter(course => course.organization?.id === organizationid)
            .map(course => ({
              value: course.id,
              label: course.title
            }));
        } else {
          options = response.response.filter(course => 
            (course.organization?.id === organizationid)
          ).map(course => ({
            value: course.id,
            label: course.title
          }));
        }
        setSubjects(options);
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchSubjects();
  }, []);

  // const handleChangeCourse = async (selectedOption) => {
  //   setSelectedCourse(selectedOption);

  //   // Fetch Subjects for the selected course
  //   try {
  //     const response = await get(`courseSubject?course=${selectedOption}`);
  //     const subjectOptions = response.response.map(subject => ({
  //       value: subject.id,
  //       label: subject.title
  //     }));
  //     setSubjects(subjectOptions); // Set subjects for the selected course
  //   } catch (error) {
  //     console.error('Error fetching subjects:', error);
  //   }
  // };

  const handleChangeSubject = (selectedOption) => {
    setSelectedSubject(selectedOption);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");

    // if (!selectedCourse) {
    //   toast.error('Please select a course before creating a Topic');
    //   return;
    // }

    try {
      debugger
      const response = await post('/pqtopic', { 
        title: topicTitle, 
        organization: organizationid, 
        // course: selectedCourse, // Send selected course ID
        pq_subject: selectedSubject ? selectedSubject : null,
        academicYear: localStorage.getItem("academicYear")
      });
        debugger
      if (response.statusCode === 201) {
        toast.success('New topic added successfully', {
          onClose: () => {
            window.location.href = "/topics";
          }
        });
      } else {
        toast.error('Failed to add new topic');
      }
    } catch (error) {
      console.error('Error adding new topic:', error);
      toast.error('Failed to add new topic');
    }
  };

  return (
    <DashboardContent pageTitle="Create Topic">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Topic</h3>
                </div>
              </div>
              <Form onSubmit={handleSubmit} id="CreateTopic" className="mt-5">
                <Row>
                  {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse}
                      placeholder="Select Course" 
                      onChange={handleChangeCourse}
                      required
                    />
                  </Col> */}

                  {/* Show Subject field only when a course is selected */}
                  {/* {selectedCourse && ( */}
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Select Subject:</Form.Label>
                      <SelectField 
                        options={subjects}
                        value={selectedSubject}
                        placeholder="Select Subject" 
                        onChange={handleChangeSubject}
                        required
                      />
                    </Col>
                  {/* )} */}
                  </Row>
                  <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Topic:</Form.Label>
                    <Form.Control
                      type="text"
                      id="title"
                      value={topicTitle}
                      onChange={(e) => setTopicTitle(e.target.value)}
                      required
                    />
                  </Col>
                </Row>

                <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                      Create Topic                        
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

export default CreateTopic;
