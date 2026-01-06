import React, { useState, useEffect } from "react";
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { put, get } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import Select from "react-select";

function UploadDocument() {
  const [formData, setFormData] = useState({});
  const [docData, setDocData] = useState({});
  const [docURL, setDocURL] = useState('');
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedCourseName, setSelectedCourseName] = useState(null);
  const [selectedCourseInstructor, setSelectedCourseInstructor] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [students, setStudents] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [users, setUsers] = useState([]);

  const role = localStorage.getItem("roletype");
  const authorid = localStorage.getItem("authorid");

  useEffect(() => {
    if (role.toLocaleLowerCase() === 'student') {
      setSelectedUserId(authorid);
    }
  }, [role, authorid]);

  const fetchCourseOptions = async () => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get('courses');
      let options = response.response
        .filter(course => course.organization === organizationid || !course.organization)
        .map(course => ({
          value: course.id,
          label: course.course_title
        }));
      setOptionsCourse([{ value: null, label: 'Select an option' }, ...options]);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  const fetchUserCourses = async () => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get('usercourseenrollment');
      let options = response.response
      .filter(admin => admin.organization && admin.organization.id === organizationid && admin.user && admin.user.id === authorid && admin.course?.status === true )
        // .filter(course => course.organization === organizationid || !course.organization)
        .map(course => ({
          value: course.course.id,
          label: course.course.course_title,
          instructor: !course.course.updatedBy ? course.course.createdBy?.id : course.course.updatedBy?.id,
        }));
      setOptionsCourse([{ value: null, label: 'Select an option' }, ...options]);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  const fetchAllStudents = async () => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get('users');
      const allStudentsData = response.response
        .filter(user => user.organization && user.organization.id === organizationid)
        .map(user => ({
          value: user.id,
          label: `${user.firstname} ${user.lastname} (${user.email})`
        }));
      const allOrgUsers = response.response
        .filter(user => user.organization && user.organization.id === organizationid);
      setUsers(allOrgUsers);
      setAllStudents([{ value: null, label: 'Select an option' }, ...allStudentsData]);
      setStudents([{ value: null, label: 'Select an option' }, ...allStudentsData]);
    } catch (error) {
      console.error('Error fetching Students:', error);
    }
  };

  const fetchStudentsByCourse = async (courseId) => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get('usercourseenrollment');
      const courseStudentsData = response.response
        .filter(user => user.organization && user.organization.id === organizationid && user.course.id === courseId)
        .map(user => ({
          value: user.user.id,
          label: `${user.user.firstname} ${user.user.lastname} (${user.user.email})`
        }));
      setStudents(courseStudentsData);
    } catch (error) {
      console.error('Error fetching course-specific Students:', error);
    }
  };

  useEffect(() => {
    if (role.toLocaleLowerCase() !== 'student') {
      fetchAllStudents();
      fetchCourseOptions();
    } else {
      fetchAllStudents();
      fetchUserCourses();
    }
  }, [role]);

  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses ? selectedOptionCourses.value : null);
    setSelectedCourseName(selectedOptionCourses ? selectedOptionCourses.label : null);
    setSelectedCourseInstructor(selectedOptionCourses ? selectedOptionCourses.instructor : null);

    if (selectedOptionCourses) {
      fetchStudentsByCourse(selectedOptionCourses.value);
    } else {
      setStudents(allStudents);
    }
  };

  const handleDocumentChange = async (event) => {
    setUploading(true);
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('files', file);
    formData.append('path', 'prod/default/users/documents/' + selectedUserId);

    try {
      const response = await fetch('http://sigmaai.campusplus360.in/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (response.status === 201) {
        const data = await response.json();
        if (data.response.length > 0) {
          const firstObject = data.response[0];
          setDocURL(firstObject.url);
          toast.success('Uploaded successfully');
        }
      } else {
        toast.error('Failed to upload');
      }
    } catch (error) {
      console.error('Error uploading:', error);
      toast.error('Failed to upload');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (role.toLocaleLowerCase() === 'student' && !selectedOptionCourses) {
      toast.error("Course selection is mandatory for students.");
      return;
    }
    try {

      let id = selectedUserId;
     let existingDocData = [];
     const newDocument = {
        course: selectedOptionCourses,
        coursename: selectedCourseName,
        name: docData.title,
        url: docURL,
        uploadedBy: authorid,
      };
      let autherdetails = users.find(user => user.id === authorid);
      if (autherdetails) {
        newDocument.uploadedByName = `${autherdetails?.firstname} ${autherdetails?.lastname}`;
        newDocument.uploadedByEmail = autherdetails?.email || 'Unknown';
      }
      let selectedUser = users.find(user => user.id === selectedUserId);
      if(role.toLocaleLowerCase() === 'student') {
        id  = selectedCourseInstructor;
        selectedUser = users.find(user => user.id === selectedCourseInstructor);
        
      }

      if(selectedUser && selectedUser.docURL) {
          existingDocData = selectedUser.docURL || [];
          existingDocData.push(newDocument);
        }else{
          existingDocData = [newDocument];
        }
    
      const updatedFormData = {
        ...formData,
        updatedBy: authorid,
        docURL: existingDocData
      };

      

      const responseData = await put('users/' + id, updatedFormData);
      if (responseData.statusCode === 200) {
        toast.success("Created Successfully", {
          onClose: () => {
            window.location.href = '/documents';
          },
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <DashboardContent pageTitle="Upload Document">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <Form onSubmit={handleSubmit} id="createRole">
                <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Course:</Form.Label>
                    <Select
                      options={optionsCourses}
                      placeholder="Select Course"
                      onChange={handleChangeCourses}
                      isSearchable
                      required
                    />
                  </Col>

                  {role.toLocaleLowerCase() !== 'student' && (
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Users:</Form.Label>
                      <Select
                        options={students}
                        placeholder="Select User"
                        onChange={(selected) => setSelectedUserId(selected?.value || null)}
                        isSearchable
                        required
                      />
                    </Col>
                  )}
                </Row>

                <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Document Name:</Form.Label>
                    <Form.Control
                      type="text"
                      id="title"
                      name="title"
                      className="form-control"
                      onChange={(e) => setDocData({ ...docData, title: e.target.value })}
                      required
                    />
                  </Col>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Upload Document:</Form.Label>
                    <Form.Control
                      type="file"
                      id="imgfile"
                      className="form-control"
                      onChange={handleDocumentChange}
                      required
                    />
                  </Col>
                </Row>

                <Row>
                  <Col md={4} className="mb-5">
                    <Button
                      type="submit"
                      disabled={uploading}
                      className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                    >
                      {uploading ? 'Uploading...' : 'Upload Document'}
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

export default UploadDocument;