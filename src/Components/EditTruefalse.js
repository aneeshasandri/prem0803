import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { get, put } from "./rest";
import { useLocation } from "react-router-dom";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";

function EditTruefalse() {
  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    correctanswer: "",
    course:null
  });

  const [id, setId] = useState(null);
  const location = useLocation();
  const [selectedOptionRoles, setSelectedOptionRoles] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchAssessments(id);
  }, [location.search]);

  const fetchAssessments = async (id) => {
    try {
      const response = await get("assessment/" + id); // Define response only once
      const correctAnswer = response.response.correctanswer;
      setSelectedOption(correctAnswer); // Set the correct answer from API to selectedOption
      setFormData(response.response);
    } catch (error) {
      console.error("Error fetching Questions:", error);
    }
  };

  // useEffect(() => {
  //   fetchCourseOptions();
  // }, []);
  const fetchCourseOptionsselected = async () => {
    try {
      const response = await get('courses');
      const options = response.response.map(course => ({
        value: course.id,
        label: course.course_title,
        isSelected: course.id === formData.course.id
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  const fetchCourseOptions = async () => {
    try {
      const response = await get('courses');
      const options = response.response.map(course => ({
        value: course.id,
        label: course.course_title,
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  if(formData.course !== null){
    if(formData.course !== undefined){
      fetchCourseOptionsselected();
    }
    else{
      fetchCourseOptions();
    }
  } else {
    fetchCourseOptions();
  }
  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses);
    setFormData(prevState => ({
      ...prevState,
      course: selectedOptionCourses,
      courseid: selectedOptionCourses
    }));
    
  };
  //   useEffect(() => {
  //     if (formData.role) {
  //         const defaultOption = optionsRoles.find(option => option.value === formData.role);
  //         setSelectedOptionRoles(defaultOption);
  //     }
  // }, [formData.role, optionsRoles]);
  const [selectedOption, setSelectedOption] = useState(null);

  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData((prevState) => ({
  //     ...prevState,
  //     [name]: value,
  //   }));
  // };
  const handleEditorChange = (name, content) => {
    setFormData((prevState) => ({
      ...prevState,
      [name]: content,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataWithAnswer = {
        ...formData,
        correctanswer: selectedOption, // Add the selected answer to the form data
      };
      const responseData = await put("assessment/" + id, formDataWithAnswer);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/questionbank";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <DashboardContent pageTitle="Edit Question">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3> Edit Question </h3>
                </div>
              </div>
              <div className="student-info hidecheckox">
                <Form
                  onSubmit={handleSubmit}
                  id="editQuestion"
                  className="mt-5"
                >
                  <Row>
                    <Col md={12} className="form-group">
                      <Form.Group controlId="question">
                        <Form.Label>Question</Form.Label>
                        <QuillEditor
                          name="question"
                          value={formData.question}
                          onChange={(content) =>
                            handleEditorChange("question", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Group controlId="answer1">
                        <Form.Label>Answer 1</Form.Label>
                        <QuillEditor
                          name="answer1"
                          value={formData.answer1}
                          onChange={(content) =>
                            handleEditorChange("answer1", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Group controlId="answer2">
                        <Form.Label>Answer 2</Form.Label>
                        <QuillEditor
                          name="answer2"
                          value={formData.answer2}
                          onChange={(content) =>
                            handleEditorChange("answer2", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Group controlId="answer3">
                        <Form.Label>Answer 3</Form.Label>
                        <QuillEditor
                          name="answer3"
                          value={formData.answer3}
                          onChange={(content) =>
                            handleEditorChange("answer3", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Group controlId="answer4">
                        <Form.Label>Answer 4</Form.Label>
                        <QuillEditor
                          name="answer4"
                          value={formData.answer4}
                          onChange={(content) =>
                            handleEditorChange("answer4", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                      <Form.Label>Correct Answer</Form.Label>
                      <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Answer 1"
                          name="Answers"
                          id="Answer1"
                          value="Answer1"
                          checked={selectedOption === "Answer1"}
                          onChange={() => setSelectedOption("Answer1")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 2"
                          name="Answers"
                          id="Answer2"
                          value="Answer2"
                          checked={selectedOption === "Answer2"}
                          onChange={() => setSelectedOption("Answer2")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 3"
                          name="Answers"
                          id="Answer3"
                          value="Answer3"
                          checked={selectedOption === "Answer3"}
                          onChange={() => setSelectedOption("Answer3")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 4"
                          name="Answers"
                          id="Answer4"
                          value="Answer4"
                          checked={selectedOption === "Answer4"}
                          onChange={() => setSelectedOption("Answer4")}
                        />
                      </Form.Group>
                    </Col>
                    {
                      (formData.course !== undefined && formData.course !== null) ? (
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Label>Course:</Form.Label>
                          <SelectField options={optionsCourses} placeholder="Select Course" onChange={handleChangeCourses} selected={formData.course.id} />
                        </Col>
                      ) : (
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Label>Course:</Form.Label>
                          <SelectField options={optionsCourses} placeholder="Select Course" onChange={handleChangeCourses}/>
                        </Col>
                      )
                    }


                    
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Button
                        type="submit"
                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                      >
                        Update Question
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

export default EditTruefalse;
