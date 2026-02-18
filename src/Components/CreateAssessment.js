import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { get, post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import LessonSelectField from "./LessonSelectField";

function CreateAssessment() {
  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    answer5: "",
    correct_answer: "",
  });
  const [selectedOption, setSelectedOption] = useState(null);
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
  const [selectedOptionModule, setSelectedOptionModule] = useState(null);
  const [optionsUnitModule, setOptionsUnitModule] = useState([]);
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]);
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null);
  const [existingAssessments, setExistingAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [newQuizFormData, setNewQuizFormData] = useState({
    title: "",
    description: "",
  });
  const [newModuleFormData, setNewModuleFormData] = useState({
    title: "",
  });
  const [newUnitFormData, setNewUnitFormData] = useState({
    title: "",
  });
  const [newLessonFormData, setLessonFormData] = useState({
    lesson_title: "",
  });
  const [isDraft, setIsDraft] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    fetchCourseOptions();
    fetchExistingAssessments();
  }, []);

  const fetchExistingAssessments = async () => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`assessmentquiz`);
      const role = localStorage.getItem("roletype");
      let option = "";
      if (role === "organizationadmin") {
        option = response.response.filter(
          (cours) => cours.organization && cours.organization === organizationid
        );
      } else {
        option = response.response.filter(
          (cours) =>
            cours.organization &&
            cours.organization === organizationid &&
            (cours.updatedBy?.id === authorid ||
              (!cours.updatedBy && cours.createdBy?.id === authorid))
        );
      }
      const assessments = option
        .filter(
          (assessment) =>
            assessment.organization === organizationid &&
            assessment.type === "Standard"
        )
        .map((assessment) => ({
          value: assessment.id,
          label: assessment.title,
        }));

      setExistingAssessments(assessments);
    } catch (error) {
      console.error("Error fetching existing assessments:", error);
    }
  };

  const fetchCourseOptions = async () => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get("courses");
      const role = localStorage.getItem("roletype");
      let option = "";
      if (role === "organizationadmin") {
        option = response.response.filter(
          (cours) => cours.organization && cours.organization === organizationid
        );
      } else {
        option = response.response.filter(
          (cours) =>
            cours.organization &&
            cours.organization === organizationid &&
            (cours.updatedBy?.id === authorid ||
              (!cours.updatedBy && cours.createdBy?.id === authorid))
        );
      }
      const options = option.map((course) => ({
        value: course.id,
        label: course.course_title,
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error("Error fetching Courses options:", error);
    }
  };

  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses);
    setFormData((prevState) => ({
      ...prevState,
      course: selectedOptionCourses,
    }));
    fetchCourseModuleOption(selectedOptionCourses);
    setOptionsUnitModule([]);
    fetchExistingAssessments(selectedOptionCourses);
  };

  const fetchCourseModuleOption = async (selectedOptionCourses) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(
        `coursemodule?course=${selectedOptionCourses}`
      );
      const options = response.response
        .map((module) => {
          if (module.organization === organizationid) {
            return {
              value: module.id,
              label: module.title,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsModuleCourse(options);
    } catch (error) {
      console.error("Error fetching Module options:", error);
    }
  };

  const handleChangeModule = (selectedModule) => {
    setSelectedOptionModule(selectedModule);
    setFormData((prevState) => ({
      ...prevState,
      coursemodule: selectedModule,
    }));
    fetchCourseUnitOption(selectedModule);
  };

  const fetchCourseUnitOption = async (selectedOptionModule) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(
        `coursechapter?courseModule=${selectedOptionModule}`
      );
      const options = response.response
        .map((unit) => {
          if (unit.organization === organizationid) {
            return {
              value: unit.id,
              label: unit.title,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsUnitModule(options);
    } catch (error) {
      console.error("Error fetching Unit options:", error);
    }
  };

  const handleChangeUnit = (selectedUnit) => {
    setSelectedOptionUnit(selectedUnit);
    setFormData((prevState) => ({
      ...prevState,
      coursechapter: selectedUnit,
    }));
    fetchCourseLessonOption(selectedUnit);
  };

  const fetchCourseLessonOption = async (selectedOptionUnit) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`lms?courseChapter=${selectedOptionUnit}`);
      const options = response.response
        .map((lesson) => {
          if (lesson.organization === organizationid) {
            return {
              value: lesson.id,
              label: lesson.lesson_title,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsLessonUnit(options);
    } catch (error) {
      console.error("Error fetching Module options:", error);
    }
  };

  const handleChangeLesson = (selectedLesson) => {
    setSelectedOptionLesson(selectedLesson);
    setFormData((prevState) => ({
      ...prevState,
      lms: selectedLesson,
    }));
  };

  const [checkTimeout, setCheckTimeout] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    if (name === "shortquestion" && value) {
      if (checkTimeout) clearTimeout(checkTimeout);

      const newTimeout = setTimeout(async () => {
        const response = await get("assessment");
        const existingQuestions = response.response.filter(
          (question) =>
            question.organization?.id === localStorage.getItem("organizationid")
        );

        const isDuplicate = existingQuestions.some(
          (question) =>
            question.shortquestion?.toLowerCase() === value.toLowerCase()
        );

        if (isDuplicate) {
          toast.error(
            "This short question already exists. Please use a unique question."
          );
        }
      }, 500);

      setCheckTimeout(newTimeout);
    }
  };

  const handleEditorChange = (name, content) => {
    setFormData((prevState) => ({
      ...prevState,
      [name]: content,
    }));
  };

  const handleAssessmentChange = (selectedAssessment, event) => {
    if (event) {
      event.stopPropagation();
    }
    setSelectedAssessment(selectedAssessment.value);
    setFormData((prevState) => ({
      ...prevState,
      assessmentQuiz: selectedAssessment.value,
    }));
  };

  const fetchCourseModuleOptionfilter = async (courseId, filter) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`coursemodule?course=${courseId}`);
      const options = response.response
        .map((module) => {
          if (module.organization === organizationid) {
            return {
              value: module.id,
              label: module.title,
              isselected: module.title === filter,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsModuleCourse(options);
      const selectedModule = options.find(
        (module) => module.label === filter || module.value === filter
      );

      if (selectedModule) {
        setSelectedOptionModule(selectedModule.value);
        setFormData((prevState) => ({
          ...prevState,
          coursemodule: selectedModule.value,
        }));
      }
    } catch (error) {
      console.error("Error fetching Module options:", error);
    }
  };

  const fetchCourseUnitOptionfilter = async (moduleId, filter) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`coursechapter?courseModule=${moduleId}`);
      const options = response.response
        .map((unit) => {
          if (unit.organization === organizationid) {
            return {
              value: unit.id,
              label: unit.title,
              isselected: unit.title === filter,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsUnitModule(options);

      const selectedUnit = options.find(
        (Unit) => Unit.label === filter || Unit.value === filter
      );

      if (selectedUnit) {
        setSelectedOptionUnit(selectedUnit.value);
        setFormData((prevState) => ({
          ...prevState,
          coursechapter: selectedUnit.value,
        }));
      }
    } catch (error) {
      console.error("Error fetching Unit options:", error);
    }
  };

  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    if (!selectedOptionCourses) {
      toast.error("Please select a course before creating a module");
      return;
    }

    try {
      const response = await post("/coursemodule", {
        title: filter,
        organization: organizationid,
        course: selectedOptionCourses,
        academicYear: localStorage.getItem("academicYear"),
      });
      if (response.statusCode === 201) {
        toast.success("New module added successfully", {
          onClose: () => {
            fetchCourseModuleOptionfilter(selectedOptionCourses, filter);
            setNewModuleFormData({ title: "" });
            setSelectedOptionUnit(null);
            handleChangeUnit(selectedOptionUnit);
          },
        });
      } else {
        toast.error("Failed to add new module");
      }
    } catch (error) {
      console.error("Error adding new module:", error);
      toast.error("Failed to add new module");
    }
  };

  const handleUnitSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    if (!selectedOptionModule) {
      toast.error("Please select a Module before creating a Unit");
      return;
    }

    try {
      const response = await post("/coursechapter", {
        title: filter,
        organization: organizationid,
        courseModule: selectedOptionModule,
        academicYear: localStorage.getItem("academicYear"),
      });
      if (response.statusCode === 201) {
        toast.success("New Unit added successfully", {
          onClose: () => {
            setNewUnitFormData({ title: "" });
            fetchCourseUnitOptionfilter(selectedOptionModule, filter);
          },
        });
      } else {
        toast.error("Failed to add new Unit");
      }
    } catch (error) {
      console.error("Error adding new Unit:", error);
      toast.error("Failed to add new Unit");
    }
  };

  const handleQuizSubmit = () => {
    fetchExistingAssessments(selectedOptionCourses);
  };

  const authorid = localStorage.getItem("authorid");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isDraft && !isPublished) {
      toast.error("Please select either Draft or Publish before submitting.");
      return;
    }
    try {
      const roleid = localStorage.getItem("roleid");
      const roletype = localStorage.getItem("roletype");
      formData.type = "multipleChoice";
      const organizationid = localStorage.getItem("organizationid");
      var CourseCluster = "";
      var assessmentCluster = "";
      if (roletype === "superadmin") {
        CourseCluster = "65eef8496cbe0baacc3aab6f";
        assessmentCluster = "6607a835f89bfe1c7d5f0807";
      } else {
        CourseCluster = "65eef8586cbe0baacc3aae21";
        assessmentCluster = "6607a83df89bfe1c7d5f0809";
        formData.organization = organizationid;
      }
      const formDataWithAnswer = {
        ...formData,
        correct_answer: selectedOption,
        assessmentCluster: assessmentCluster,
        courseCluster: CourseCluster,
        role: roleid,
        createdBy: authorid,
        academicYear: localStorage.getItem("academicYear"),
        isDraft: isDraft,
        isPublished: isPublished,
        status: isPublished,
      };
      const responseData = await post("assessment", formDataWithAnswer);
      if (responseData.statusCode === 201) {
        toast.success("Created Successfully", {
          onClose: () => {
            setFormData((prevState) => ({
              ...prevState,              // keeps course, coursemodule, coursechapter, lms, assessmentQuiz
              question: "",
              shortquestion: "",
              difficultyLevel: "",
              correct_answer: "",
              answer1: "",
              answer2: "",
              answer3: "",
              answer4: "",
              answer5: "",
              explanation: "",
            }));
            setSelectedOption(null);   // ✅ reset correct answer radio only
            // ✅ selectedOptionCourses, selectedOptionModule,
            //    selectedOptionUnit, selectedOptionLesson,
            //    selectedAssessment are NOT reset — stays selected
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const handleLessonSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    if (!selectedOptionUnit) {
      toast.error("Please select a Unit before creating a Lesson");
      return;
    }

    try {
      const response = await post("/lms", {
        lesson_title: filter,
        organization: organizationid,
        course: selectedOptionCourses,
        courseModule: selectedOptionModule,
        courseChapter: selectedOptionUnit,
      });
      if (response.statusCode === 201) {
        toast.success("New Lesson added successfully", {
          onClose: () => {
            fetchUnitLessonOptionfilter(selectedOptionUnit, filter);
          },
        });
      } else {
        toast.error("Failed to add new Unit");
      }
    } catch (error) {
      console.error("Error adding new Unit:", error);
      toast.error("Failed to add new Unit");
    }
  };

  const fetchUnitLessonOptionfilter = async (unitId, filter) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`lms?courseChapter=${unitId}`);
      const options = response.response
        .map((unit) => {
          if (unit.organization === organizationid) {
            return {
              value: unit.id,
              label: unit.lesson_title,
              isselected: unit.lesson_title === filter,
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsLessonUnit(options);

      const selectedLesson = options.find(
        (Unit) => Unit.label === filter || Unit.value === filter
      );

      if (selectedLesson) {
        setSelectedOptionUnit(selectedLesson?.value);
        setFormData((prevState) => ({
          ...prevState,
          lms: selectedLesson?.value,
        }));
      }
    } catch (error) {
      console.error("Error fetching Unit options:", error);
    }
  };

 
  const selectedCourseValue = optionsCourses.find(
    (o) => o.value === selectedOptionCourses
  ) || null;

  const selectedModuleValue = optionsModuleCourse.find(
    (o) => o.value === selectedOptionModule
  ) || null;

  const selectedUnitValue = optionsUnitModule.find(
    (o) => o.value === selectedOptionUnit
  ) || null;

  const selectedLessonValue = optionsLessonUnit.find(
    (o) => o.value === selectedOptionLesson
  ) || null;

  const selectedAssessmentValue = existingAssessments.find(
    (o) => o.value === selectedAssessment
  ) || null;

  return (
    <DashboardContent pageTitle="Create Question - Multiple Choice">
      <Row>
        <Col md={12}>
          <div className="student-info hidecheckox">
            <Form onSubmit={handleSubmit} id="createQuestion" className="mt-5">
              <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Course:</Form.Label>
                  {/* ✅ FIX: value prop added — dropdown stays selected after submit */}
                  <SelectField
                    options={optionsCourses}
                    placeholder="Select Course"
                    onChange={handleChangeCourses}
                    value={selectedCourseValue}
                  />
                </Col>
              </Row>
              <Row>
                {selectedOptionCourses && (
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* ✅ FIX: value prop added */}
                    <CustomSelectField
                      options={optionsModuleCourse}
                      placeholder="Select Module"
                      onChange={handleChangeModule}
                      isSearchable
                      selected={formData.coursemodule}
                      value={selectedModuleValue}
                      handleModuleSubmit={handleModuleSubmit}
                    />
                  </Col>
                )}
                {selectedOptionModule && (
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* ✅ FIX: value prop added */}
                    <UnitSelectField
                      options={optionsUnitModule}
                      placeholder="Select Unit"
                      onChange={handleChangeUnit}
                      isSearchable
                      selected={formData.coursechapter}
                      value={selectedUnitValue}
                      handleUnitSubmit={handleUnitSubmit}
                    />
                  </Col>
                )}
                {selectedOptionUnit && (
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* ✅ FIX: value prop added */}
                    <LessonSelectField
                      options={optionsLessonUnit}
                      placeholder="Select Lesson"
                      onChange={handleChangeLesson}
                      selected={formData.lms}
                      value={selectedLessonValue}
                      isSearchable
                      handleLessonSubmit={handleLessonSubmit}
                    />
                  </Col>
                )}
                {selectedOptionCourses && (
                  <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                    <Form.Label>Assessment Title:</Form.Label>
                    {/* ✅ FIX: value prop added */}
                    <SelectFieldQuiz
                      options={existingAssessments}
                      value={selectedAssessmentValue}
                      selectedAssessment={selectedAssessment}
                      handleAssessmentChange={handleAssessmentChange}
                      isSearchable
                      selectedOptionCourses={selectedOptionCourses}
                      selectedOptionModule={selectedOptionModule}
                      selectedOptionUnit={selectedOptionUnit}
                      selectedOptionLesson={selectedOptionLesson}
                      handleQuizSubmit={handleQuizSubmit}
                      placeholder="Select a Quiz"
                    />
                  </Col>
                )}
                <Col md={12} className="form-group">
                  <Form.Group controlId="shortquestion">
                    <Form.Label>Short Question</Form.Label>
                    <Form.Control
                      className="form-control"
                      name="shortquestion"
                      placeholder="Enter Short Form of Question"
                      type="text"
                      value={formData.shortquestion}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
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
                  <Form.Group>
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
                  <Form.Group>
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
                  <Form.Group>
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
                  <Form.Group>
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
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 5(Optional)</Form.Label>
                    <QuillEditor
                      name="answer5"
                      value={formData.answer5}
                      onChange={(content) =>
                        handleEditorChange("answer5", content)
                      }
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                  <Form.Label>Correct Answer</Form.Label>
                  <Form.Group className="mt-3">
                    <Form.Check
                      type="radio"
                      label="Answer 1"
                      name="Answers"
                      id="Answer1"
                      checked={selectedOption === "Answer1"}
                      onChange={() => setSelectedOption("Answer1")}
                    />
                    <Form.Check
                      type="radio"
                      label="Answer 2"
                      name="Answers"
                      id="Answer2"
                      checked={selectedOption === "Answer2"}
                      onChange={() => setSelectedOption("Answer2")}
                    />
                    <Form.Check
                      type="radio"
                      label="Answer 3"
                      name="Answers"
                      id="Answer3"
                      checked={selectedOption === "Answer3"}
                      onChange={() => setSelectedOption("Answer3")}
                    />
                    <Form.Check
                      type="radio"
                      label="Answer 4"
                      name="Answers"
                      id="Answer4"
                      checked={selectedOption === "Answer4"}
                      onChange={() => setSelectedOption("Answer4")}
                    />
                    <Form.Check
                      type="radio"
                      label="Answer 5"
                      name="Answers"
                      id="Answer5"
                      checked={selectedOption === "Answer5"}
                      onChange={() => setSelectedOption("Answer5")}
                    />
                  </Form.Group>
                </Col>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Group className="form-group">
                    <Form.Label>Difficulty Level</Form.Label>
                    <Form.Control
                      as="select"
                      value={formData.difficultyLevel}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          difficultyLevel: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select Difficulty Level</option>
                      {[...Array(11).keys()].map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                  <Form.Group controlId="explanation">
                    <Form.Label>Explanation</Form.Label>
                    <QuillEditor
                      name="explanation"
                      value={formData.explanation}
                      onChange={(content) =>
                        handleEditorChange("explanation", content)
                      }
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Draft:</Form.Label>
                  <Form.Check
                    type="radio"
                    name="draftorpublish"
                    checked={isDraft}
                    onChange={(e) => {
                      setIsDraft(e.target.checked);
                      if (e.target.checked) {
                        setIsPublished(false);
                      }
                    }}
                  />
                </Col>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Publish:</Form.Label>
                  <Form.Check
                    type="radio"
                    name="draftorpublish"
                    checked={isPublished}
                    onChange={(e) => {
                      setIsPublished(e.target.checked);
                      if (e.target.checked) {
                        setIsDraft(false);
                      }
                    }}
                  />
                </Col>
              </Row>
              <Row>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Button
                    type="submit"
                    className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                  >
                    Create Question
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        </Col>
      </Row>
      <ToastContainer />
    </DashboardContent>
  );
}

export default CreateAssessment;