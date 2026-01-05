import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { get, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import SelectField from "./SelectField";

function EditSubTopic() {
  const [formData, setFormData] = useState({ title: "" });
  const [creating, setCreating] = useState(false);
  const [id, setId] = useState(null);
  const location = useLocation();
  // const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const organizationid = localStorage.getItem("organizationid");

  // useEffect(() => {
  //   const fetchCourses = async () => {
  //     try {
  //       const response = await get('courses');
  //       const authorid = localStorage.getItem("authorid");
  //       const role = localStorage.getItem("roletype");
  //       const options = response.response
  //         .filter(course =>
  //           role === 'organizationadmin'
  //             ? course.organization === organizationid || !course.organization
  //             : course.createdBy?.id === authorid && 
  //               (course.organization === organizationid || !course.organization)
  //         )
  //         .map(course => ({
  //           value: course.id,
  //           label: course.course_title
  //         }));
  //       setCourses(options);
  //     } catch (error) {
  //       console.error('Error fetching courses:', error);
  //     }
  //   };

  //   fetchCourses();
  // }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const chapterId = searchParams.get("id");
    setId(chapterId);
    fetchSubTopics(chapterId);
  }, [location.search]);

  const fetchSubTopics = async (id) => {
    try {
      const response = await get('pqsubtopic/' + id);
      setFormData({ title: response.response.title });
      debugger
      // setSelectedCourse(response.response.course);
      fetchSubjects(response.response.pq_subject?.id);
      setSelectedSubject(response.response.pq_subject?.id);
      fetchTopics(response.response.pq_subject?.id);
      setSelectedTopic(response.response.pq_topic?.id);
    } catch (error) {
      console.error("Error fetching SubTopics:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const updatedFormData = {
        ...formData,
        updatedBy: localStorage.getItem("authorid"),
        academicYear: localStorage.getItem("academicYear"),
        // course: selectedCourse,
        pq_subject: selectedSubject,
        pq_topic: selectedTopic,
      };
      debugger
      const responseData = await put("pqsubtopic/" + id, updatedFormData);

      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/SubTopics";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setCreating(false);
    }
  };
  const fetchSubjects = async (mod) => {
    try {
      const response = await get(`pqsubject`);
      const subjectOptions = response.response
      .filter(subject => subject.organization?.id === organizationid)
      .map(subject => ({
        value: subject.id,
        label: subject.title
      }));
      setSubjects(subjectOptions);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  }
  const fetchTopics = async (subject) => {
    try {
      const response = await get(`pqtopic`);
      const topicOptions = response.response.filter(topic => topic.pq_subject?.id === subject).map(topic => ({
        value: topic.id,
        label: topic.title
      }));
      setTopics(topicOptions);
    } catch (error) {
      console.error('Error fetching topics:', error);
    }
  }
  const handleChangeCourse = async (selectedOption) => {
    debugger
    setSelectedCourse(selectedOption);
    setSelectedSubject(null); // Reset Subject selection

    // Fetch Subjects for the selected course
    try {
      const response = await get(`courseSubject?course=${selectedOption}`);
      const subjectOptions = response.response.map(subject => ({
        value: subject.id,
        label: subject.title
      }));
      debugger
      setSubjects(subjectOptions);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleChangeSubject = (selectedOption) => {
    setSelectedSubject(selectedOption);
    fetchTopics(selectedOption);
  };

  const handleChangeTopic = (selectedOption) => {
    setSelectedTopic(selectedOption);
  };

  return (
    <DashboardContent pageTitle="Edit Sub Topic">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Edit Sub Topic</h3>
                </div>
              </div>
              <Form onSubmit={handleSubmit} id="EditSubTopic" className="mt-5">
                <Row>
                  <Col md={4} className="form-group">
                    <Form.Label>Sub Topic Title:</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      className="form-control"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </Col>
                </Row>
                <Row>
                  {/* <Col md={4} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse}
                      placeholder="Select Course" 
                      onChange={handleChangeCourse}
                      selected={selectedCourse}
                      required
                    />
                  </Col> */}
                  {/* {selectedCourse && ( */}
                    <Col md={4} className="form-group">
                      <Form.Label>Select Subject:</Form.Label>
                      <SelectField 
                        options={subjects}
                        value={selectedSubject}
                        placeholder="Select Subject" 
                        onChange={handleChangeSubject}
                        selected={selectedSubject}
                        required
                      />
                    </Col>
                    <Col md={4} className="form-group">
                      <Form.Label>Select Topics:</Form.Label>
                      <SelectField 
                        options={topics}
                        value={selectedTopic}
                        placeholder="Select Topic" 
                        onChange={handleChangeTopic}
                        selected={selectedTopic}
                        required
                      />
                    </Col>
                  {/* )} */}
                </Row>
       
                <Row>
                  <Col md={4} className="form-group">
                    <Button 
                      type="submit" 
                      disabled={creating} 
                      className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                    >
                      {creating ? 'Updating...' : 'Update Sub Topic'}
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
}

export default EditSubTopic;
