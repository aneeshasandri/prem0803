import React, { useState, useEffect } from "react";
import { Button, Col, Form, Row } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { get, post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import QuillEditor from "./QuillEditor";
import LessonSelectField from "./LessonSelectField";

const EMPTY_QUESTION_FIELDS = {
  question: "",
  shortquestion: "",
  difficultyLevel: "",
  explanation: "",
  answer1: "",
  answer2: "",
  answer3: "",
  answer4: "",
  answer5: "",
  correct_answer: "",
  correctanswer: [],
  questionMarks: "",
};

function CreateQuestionUnified() {
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptionModule, setSelectedOptionModule] = useState(null);
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const [optionsCourses, setOptionsCourse] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
  const [optionsUnitModule, setOptionsUnitModule] = useState([]);
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]);
  const [existingAssessments, setExistingAssessments] = useState([]);

  const [currentType, setCurrentType] = useState("");
  const [formData, setFormData] = useState({ ...EMPTY_QUESTION_FIELDS });
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [isDraft, setIsDraft] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [addedQuestions, setAddedQuestions] = useState([]);
  const [checkTimeout, setCheckTimeout] = useState(null);
  const [sessionLocked, setSessionLocked] = useState(false);

  const authorid = localStorage.getItem("authorid");
  const organizationid = localStorage.getItem("organizationid");
  const roletype = localStorage.getItem("roletype");
  const roleid = localStorage.getItem("roleid");

  useEffect(() => {
    fetchCourseOptions();
  }, []);

  const fetchCourseOptions = async () => {
    try {
      const response = await get("courses");
      let option = [];
      if (roletype === "organizationadmin") {
        option = response.response.filter(
          (c) => c.organization && c.organization === organizationid
        );
      } else {
        option = response.response.filter(
          (c) =>
            c.organization &&
            c.organization === organizationid &&
            (c.updatedBy?.id === authorid ||
              (!c.updatedBy && c.createdBy?.id === authorid))
        );
      }
      setOptionsCourse(
        option.map((c) => ({ value: c.id, label: c.course_title }))
      );
    } catch (e) {
      console.error("Error fetching courses:", e);
    }
  };

  const fetchExistingAssessments = async (courseId) => {
    try {
      const response = await get("assessmentquiz");
      let option = [];
      if (roletype === "organizationadmin") {
        option = response.response.filter(
          (c) => c.organization && c.organization === organizationid
        );
      } else {
        option = response.response.filter(
          (c) =>
            c.organization &&
            c.organization === organizationid &&
            (c.updatedBy?.id === authorid ||
              (!c.updatedBy && c.createdBy?.id === authorid))
        );
      }
      const assessments = option
        .filter(
          (a) => a.organization === organizationid && a.type === "Standard"
        )
        .map((a) => ({ value: a.id, label: a.title }));
      setExistingAssessments(assessments);
    } catch (e) {
      console.error("Error fetching assessments:", e);
    }
  };

  const fetchCourseModuleOption = async (courseId) => {
    try {
      const response = await get(`coursemodule?course=${courseId}`);
      const options = response.response
        .filter((m) => m.organization === organizationid)
        .map((m) => ({ value: m.id, label: m.title }));
      setOptionsModuleCourse(options);
    } catch (e) {
      console.error("Error fetching modules:", e);
    }
  };

  const fetchCourseUnitOption = async (moduleId) => {
    try {
      const response = await get(`coursechapter?courseModule=${moduleId}`);
      const options = response.response
        .filter((u) => u.organization === organizationid)
        .map((u) => ({ value: u.id, label: u.title }));
      setOptionsUnitModule(options);
    } catch (e) {
      console.error("Error fetching units:", e);
    }
  };

  const fetchCourseLessonOption = async (unitId) => {
    try {
      const response = await get(`lms?courseChapter=${unitId}`);
      const options = response.response
        .filter((l) => l.organization === organizationid)
        .map((l) => ({ value: l.id, label: l.lesson_title }));
      setOptionsLessonUnit(options);
    } catch (e) {
      console.error("Error fetching lessons:", e);
    }
  };

  const fetchCourseModuleOptionfilter = async (courseId, filter) => {
    try {
      const response = await get(`coursemodule?course=${courseId}`);
      const options = response.response
        .filter((m) => m.organization === organizationid)
        .map((m) => ({
          value: m.id,
          label: m.title,
          isselected: m.title === filter,
        }));
      setOptionsModuleCourse(options);
      const sel = options.find((m) => m.label === filter || m.value === filter);
      if (sel) {
        setSelectedOptionModule(sel.value);
        setFormData((p) => ({ ...p, coursemodule: sel.value }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCourseUnitOptionfilter = async (moduleId, filter) => {
    try {
      const response = await get(`coursechapter?courseModule=${moduleId}`);
      const options = response.response
        .filter((u) => u.organization === organizationid)
        .map((u) => ({
          value: u.id,
          label: u.title,
          isselected: u.title === filter,
        }));
      setOptionsUnitModule(options);
      const sel = options.find((u) => u.label === filter || u.value === filter);
      if (sel) {
        setSelectedOptionUnit(sel.value);
        setFormData((p) => ({ ...p, coursechapter: sel.value }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUnitLessonOptionfilter = async (unitId, filter) => {
    try {
      const response = await get(`lms?courseChapter=${unitId}`);
      const options = response.response
        .filter((l) => l.organization === organizationid)
        .map((l) => ({
          value: l.id,
          label: l.lesson_title,
          isselected: l.lesson_title === filter,
        }));
      setOptionsLessonUnit(options);
      const sel = options.find((l) => l.label === filter || l.value === filter);
      if (sel) {
        setSelectedOptionLesson(sel.value);
        setFormData((p) => ({ ...p, lms: sel.value }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleChangeCourses = (val) => {
    setSelectedOptionCourses(val);
    setFormData((p) => ({ ...p, course: val }));
    fetchCourseModuleOption(val);
    setOptionsUnitModule([]);
    setOptionsLessonUnit([]);
    fetchExistingAssessments(val);
  };

  const handleChangeModule = (val) => {
    setSelectedOptionModule(val);
    setFormData((p) => ({ ...p, coursemodule: val }));
    fetchCourseUnitOption(val);
  };

  const handleChangeUnit = (val) => {
    setSelectedOptionUnit(val);
    setFormData((p) => ({ ...p, coursechapter: val }));
    fetchCourseLessonOption(val);
  };

  const handleChangeLesson = (val) => {
    setSelectedOptionLesson(val);
    setFormData((p) => ({ ...p, lms: val }));
  };

  const handleAssessmentChange = (sel, event) => {
    if (event) event.stopPropagation();
    setSelectedAssessment(sel.value);
    setFormData((p) => ({ ...p, assessmentQuiz: sel.value }));
  };

  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    if (!selectedOptionCourses) {
      toast.error("Please select a course first");
      return;
    }
    try {
      const res = await post("coursemodule", {
        title: filter,
        organization: organizationid,
        course: selectedOptionCourses,
        academicYear: localStorage.getItem("academicYear"),
      });
      if (res.statusCode === 201) {
        toast.success("New module added successfully", {
          onClose: () => {
            fetchCourseModuleOptionfilter(selectedOptionCourses, filter);
          },
        });
      } else {
        toast.error("Failed to add new module");
      }
    } catch (e) {
      toast.error("Failed to add new module");
    }
  };

  const handleUnitSubmit = async (e, filter) => {
    e.preventDefault();
    if (!selectedOptionModule) {
      toast.error("Please select a Module first");
      return;
    }
    try {
      const res = await post("/coursechapter", {
        title: filter,
        organization: organizationid,
        courseModule: selectedOptionModule,
        academicYear: localStorage.getItem("academicYear"),
      });
      if (res.statusCode === 201) {
        toast.success("New Unit added successfully", {
          onClose: () => {
            fetchCourseUnitOptionfilter(selectedOptionModule, filter);
          },
        });
      } else {
        toast.error("Failed to add new Unit");
      }
    } catch (e) {
      toast.error("Failed to add new Unit");
    }
  };

  const handleLessonSubmit = async (e, filter) => {
    e.preventDefault();
    if (!selectedOptionUnit) {
      toast.error("Please select a Unit first");
      return;
    }
    try {
      const res = await post("/lms", {
        lesson_title: filter,
        organization: organizationid,
        course: selectedOptionCourses,
        courseModule: selectedOptionModule,
        courseChapter: selectedOptionUnit,
        academicYear: localStorage.getItem("academicYear"),
      });
      if (res.statusCode === 201) {
        toast.success("New Lesson added successfully", {
          onClose: () => {
            fetchUnitLessonOptionfilter(selectedOptionUnit, filter);
          },
        });
      } else {
        toast.error("Failed to add new Lesson");
      }
    } catch (e) {
      toast.error("Failed to add new Lesson");
    }
  };

  const handleQuizSubmit = () => {
    fetchExistingAssessments(selectedOptionCourses);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    if (name === "shortquestion" && value) {
      if (checkTimeout) clearTimeout(checkTimeout);
      const t = setTimeout(async () => {
        const res = await get("assessment");
        const existing = res.response.filter(
          (q) => q.organization?.id === organizationid
        );
        if (
          existing.some(
            (q) => q.shortquestion?.toLowerCase() === value.toLowerCase()
          )
        ) {
          toast.error(
            "This short question already exists. Please use a unique question."
          );
        }
      }, 500);
      setCheckTimeout(t);
    }
  };

  const handleEditorChange = (name, content) => {
    setFormData((p) => ({ ...p, [name]: content }));
  };

  const handleCheckboxChange = (answer) => {
    const isChecked = selectedOptions.includes(answer);
    const updated = isChecked
      ? selectedOptions.filter((o) => o !== answer)
      : [...selectedOptions, answer];
    setSelectedOptions(updated);
    setFormData((p) => ({ ...p, correctanswer: updated }));
  };

  const resetQuestionFields = () => {
    setFormData((p) => ({
      ...EMPTY_QUESTION_FIELDS,
      course: p.course,
      coursemodule: p.coursemodule,
      coursechapter: p.coursechapter,
      lms: p.lms,
      assessmentQuiz: p.assessmentQuiz,
    }));
    setSelectedOption(null);
    setSelectedOptions([]);
    setIsDraft(false);
    setIsPublished(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAssessment) {
      toast.error("Please select a Quiz before submitting.");
      return;
    }
    if (!isDraft && !isPublished) {
      toast.error("Please select either Draft or Publish before submitting.");
      return;
    }
    if (!currentType) {
      toast.error("Please select a question type.");
      return;
    }
    // ✅ ADDED: Validate questionMarks
    if (!formData.questionMarks || Number(formData.questionMarks) < 1) {
      toast.error("Please enter valid marks for this question (minimum 1).");
      return;
    }
    try {
      let CourseCluster = "";
      let assessmentCluster = "";
      if (roletype === "superadmin") {
        CourseCluster = "65eef8496cbe0baacc3aab6f";
        assessmentCluster = "6607a835f89bfe1c7d5f0807";
      } else {
        CourseCluster = "65eef8586cbe0baacc3aae21";
        assessmentCluster = "6607a83df89bfe1c7d5f0809";
      }
      const payload = {
        ...formData,
        type: currentType,
        questionType: currentType,
        organization: organizationid,
        assessmentCluster,
        courseCluster: CourseCluster,
        role: roleid,
        createdBy: authorid,
        academicYear: localStorage.getItem("academicYear"),
        isDraft,
        isPublished,
        status: isPublished,
        questionMarks: Number(formData.questionMarks),  // ✅ ADDED: save marks
        ...(currentType === "multipleChoice" && {
          correct_answer: selectedOption,
        }),
      };
      const res = await post("assessment", payload);
      if (res.statusCode === 201) {
        setSessionLocked(true);
        setAddedQuestions((prev) => [
          ...prev,
          {
            index: prev.length + 1,
            type: currentType,
            shortquestion:
              formData.shortquestion || `Question ${prev.length + 1}`,
            questionMarks: Number(formData.questionMarks),  // ✅ ADDED: show in table
          },
        ]);
        toast.success("Question added successfully!");
        resetQuestionFields();
      } else {
        toast.error("Failed to create question");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Failed to create question");
    }
  };

  const handleFinish = () => {
    if (addedQuestions.length === 0) {
      toast.error("Please add at least one question before finishing.");
      return;
    }
    window.location.href = "/questionbank";
  };

  const selectedCourseValue =
    optionsCourses.find((o) => o.value === selectedOptionCourses) || null;
  const selectedModuleValue =
    optionsModuleCourse.find((o) => o.value === selectedOptionModule) || null;
  const selectedUnitValue =
    optionsUnitModule.find((o) => o.value === selectedOptionUnit) || null;
  const selectedLessonValue =
    optionsLessonUnit.find((o) => o.value === selectedOptionLesson) || null;
  const selectedAssessmentValue =
    existingAssessments.find((o) => o.value === selectedAssessment) || null;

  const questionTypeLabel = {
    fillInTheBlanks: "Fill in the Blanks",
    multipleChoice: "Multiple Choice",
    chooseTheCorrectAnswer: "Choose the Correct Answer",
  };

  // ✅ ADDED: Reusable Question Marks field — used in all 3 question types
  const QuestionMarksField = () => (
    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
      <Form.Group controlId="questionMarks">
        <Form.Label>Question Marks <span style={{ color: 'red' }}>*</span></Form.Label>
        <Form.Control
          type="number"
          name="questionMarks"
          className="form-control"
          value={formData.questionMarks}
          onChange={handleChange}
          min="1"
          placeholder="e.g. 5"
          required
        />
      </Form.Group>
    </Col>
  );

  return (
    <DashboardContent pageTitle="Create Question">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Question/Quiz</h3>
                </div>
              </div>
              <div className="student-info hidecheckox">
                <Form
                  id="createQuestion"
                  className="mt-5"
                  onSubmit={handleSubmit}
                >
                  {/* ── SESSION SELECTORS ── */}
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Course:</Form.Label>
                      <SelectField
                        options={optionsCourses}
                        placeholder="Select Course"
                        onChange={handleChangeCourses}
                        value={selectedCourseValue}
                        isDisabled={sessionLocked}
                      />
                    </Col>
                  </Row>

                  <Row>
                    {selectedOptionCourses && (
                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        <CustomSelectField
                          options={optionsModuleCourse}
                          placeholder="Select Module"
                          onChange={handleChangeModule}
                          selected={formData.coursemodule}
                          value={selectedModuleValue}
                          isSearchable
                          handleModuleSubmit={handleModuleSubmit}
                          isDisabled={sessionLocked}
                        />
                      </Col>
                    )}
                    {selectedOptionModule && (
                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        <UnitSelectField
                          options={optionsUnitModule}
                          placeholder="Select Unit"
                          onChange={handleChangeUnit}
                          selected={formData.coursechapter}
                          value={selectedUnitValue}
                          isSearchable
                          handleUnitSubmit={handleUnitSubmit}
                          isDisabled={sessionLocked}
                        />
                      </Col>
                    )}
                    {selectedOptionUnit && (
                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        <LessonSelectField
                          options={optionsLessonUnit}
                          placeholder="Select Lesson"
                          onChange={handleChangeLesson}
                          selected={formData.lms}
                          value={selectedLessonValue}
                          isSearchable
                          handleLessonSubmit={handleLessonSubmit}
                          isDisabled={sessionLocked}
                        />
                      </Col>
                    )}
                    {selectedOptionCourses && (
                      <Col
                        md={12}
                        xl={12}
                        lg={12}
                        xs={12}
                        className="form-group"
                      >
                        <Form.Label>Assessment Title:</Form.Label>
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
                          isDisabled={sessionLocked}
                        />
                      </Col>
                    )}
                  </Row>

                  {/* ── ADDED QUESTIONS TABLE ── */}
                  {addedQuestions.length > 0 && (
                    <Row className="mt-3 mb-3">
                      <Col md={12}>
                        <div className="card dashboard-card-ten">
                          <div className="card-body">
                            <h5 className="mb-3">
                              Added Questions ({addedQuestions.length})
                            </h5>
                            <table className="table table-bordered">
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>Short Question</th>
                                  <th>Type</th>
                                  <th>Marks</th>{/* ✅ ADDED column */}
                                </tr>
                              </thead>
                              <tbody>
                                {addedQuestions.map((q) => (
                                  <tr key={q.index}>
                                    <td>{q.index}</td>
                                    <td>{q.shortquestion}</td>
                                    <td>{questionTypeLabel[q.type] || q.type}</td>
                                    <td>{q.questionMarks}</td>{/* ✅ ADDED */}
                                  </tr>
                                ))}
                              </tbody>
                              {/* ✅ ADDED: Total marks row */}
                              <tfoot>
                                <tr>
                                  <td colSpan="3" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total Marks:</td>
                                  <td style={{ fontWeight: 'bold' }}>
                                    {addedQuestions.reduce((sum, q) => sum + (q.questionMarks || 0), 0)}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  )}

                  {/* ── QUESTION TYPE SELECTOR ── */}
                  {selectedOptionCourses && (
                    <Row>
                      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                        <Form.Group
                          controlId="questionType"
                          className="form-group"
                        >
                          <Form.Label>Select Question Type:</Form.Label>
                          <Form.Control
                            as="select"
                            value={currentType}
                            onChange={(e) => {
                              setCurrentType(e.target.value);
                              resetQuestionFields();
                            }}
                          >
                            <option value="">Select...</option>
                            <option value="fillInTheBlanks">
                              Fill in the Blanks
                            </option>
                            <option value="multipleChoice">
                              Multiple Choice Questions
                            </option>
                            <option value="chooseTheCorrectAnswer">
                              Choose the Correct Answer
                            </option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                  )}

                  {/* ══ FILL IN THE BLANKS ══ */}
                  {currentType === "fillInTheBlanks" && (
                    <Row>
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
                            placeholder="Enter the question with a blank (e.g., The capital of France is ___)"
                            onChange={(content) =>
                              handleEditorChange("question", content)
                            }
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
                              setFormData((p) => ({
                                ...p,
                                difficultyLevel: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select Difficulty Level</option>
                            {[...Array(11).keys()].map((l) => (
                              <option key={l} value={l}>
                                {l}
                              </option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      {/* ✅ ADDED: Marks field for Fill in the Blanks */}
                      <QuestionMarksField />
                      <Col
                        md={12}
                        xl={12}
                        lg={12}
                        xs={12}
                        className="form-group"
                      >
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
                  )}

                  {/* ══ MULTIPLE CHOICE ══ */}
                  {currentType === "multipleChoice" && (
                    <>
                      <Row>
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
                            <QuillEditor name="answer1" value={formData.answer1} onChange={(c) => handleEditorChange("answer1", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 2</Form.Label>
                            <QuillEditor name="answer2" value={formData.answer2} onChange={(c) => handleEditorChange("answer2", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 3</Form.Label>
                            <QuillEditor name="answer3" value={formData.answer3} onChange={(c) => handleEditorChange("answer3", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 4</Form.Label>
                            <QuillEditor name="answer4" value={formData.answer4} onChange={(c) => handleEditorChange("answer4", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 5 (Optional)</Form.Label>
                            <QuillEditor name="answer5" value={formData.answer5} onChange={(c) => handleEditorChange("answer5", c)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                          <Form.Label>Correct Answer</Form.Label>
                          <Form.Group className="mt-3">
                            {["Answer1", "Answer2", "Answer3", "Answer4", "Answer5"].map((a) => (
                              <Form.Check
                                key={a}
                                type="radio"
                                label={a}
                                name="Answers"
                                id={a}
                                checked={selectedOption === a}
                                onChange={() => setSelectedOption(a)}
                              />
                            ))}
                          </Form.Group>
                        </Col>
                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                          <Form.Group className="form-group">
                            <Form.Label>Difficulty Level</Form.Label>
                            <Form.Control
                              as="select"
                              value={formData.difficultyLevel}
                              onChange={(e) =>
                                setFormData((p) => ({ ...p, difficultyLevel: e.target.value }))
                              }
                            >
                              <option value="">Select Difficulty Level</option>
                              {[...Array(11).keys()].map((l) => (
                                <option key={l} value={l}>{l}</option>
                              ))}
                            </Form.Control>
                          </Form.Group>
                        </Col>
                        {/* ✅ ADDED: Marks field for Multiple Choice */}
                        <QuestionMarksField />
                        <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                          <Form.Group controlId="explanation">
                            <Form.Label>Explanation</Form.Label>
                            <QuillEditor
                              name="explanation"
                              value={formData.explanation}
                              onChange={(c) => handleEditorChange("explanation", c)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    </>
                  )}

                  {/* ══ CHOOSE THE CORRECT ANSWER ══ */}
                  {currentType === "chooseTheCorrectAnswer" && (
                    <>
                      <Row>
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
                              onChange={(c) => handleEditorChange("question", c)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 1</Form.Label>
                            <QuillEditor name="answer1" value={formData.answer1} onChange={(c) => handleEditorChange("answer1", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 2</Form.Label>
                            <QuillEditor name="answer2" value={formData.answer2} onChange={(c) => handleEditorChange("answer2", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 3</Form.Label>
                            <QuillEditor name="answer3" value={formData.answer3} onChange={(c) => handleEditorChange("answer3", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 4</Form.Label>
                            <QuillEditor name="answer4" value={formData.answer4} onChange={(c) => handleEditorChange("answer4", c)} />
                          </Form.Group>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          <Form.Group>
                            <Form.Label>Answer 5 (Optional)</Form.Label>
                            <QuillEditor name="answer5" value={formData.answer5} onChange={(c) => handleEditorChange("answer5", c)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                          <Form.Label>Correct Answer</Form.Label>
                          {["Answer1", "Answer2", "Answer3", "Answer4", "Answer5"].map((a, i) => (
                            <Form.Check
                              key={i}
                              type="checkbox"
                              label={a}
                              id={a}
                              checked={selectedOptions.includes(a)}
                              onChange={() => handleCheckboxChange(a)}
                            />
                          ))}
                        </Col>
                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                          <Form.Group className="form-group">
                            <Form.Label>Difficulty Level</Form.Label>
                            <Form.Control
                              as="select"
                              value={formData.difficultyLevel}
                              onChange={(e) =>
                                setFormData((p) => ({ ...p, difficultyLevel: e.target.value }))
                              }
                            >
                              <option value="">Select Difficulty Level</option>
                              {[...Array(11).keys()].map((l) => (
                                <option key={l} value={l}>{l}</option>
                              ))}
                            </Form.Control>
                          </Form.Group>
                        </Col>
                        {/* ✅ ADDED: Marks field for Choose the Correct Answer */}
                        <QuestionMarksField />
                        <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                          <Form.Group controlId="explanation">
                            <Form.Label>Explanation</Form.Label>
                            <QuillEditor
                              name="explanation"
                              value={formData.explanation}
                              onChange={(c) => handleEditorChange("explanation", c)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    </>
                  )}

                  {/* ── DRAFT / PUBLISH + ADD QUESTION ── */}
                  {currentType && (
                    <>
                      <Row>
                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                          <Form.Label>Draft:</Form.Label>
                          <Form.Check
                            type="radio"
                            name="draftorpublish"
                            checked={isDraft}
                            onChange={(e) => {
                              setIsDraft(e.target.checked);
                              if (e.target.checked) setIsPublished(false);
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
                              if (e.target.checked) setIsDraft(false);
                            }}
                          />
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6} className="form-group">
                          <Button
                            onClick={handleSubmit}
                            type="button"
                            className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                          >
                            Add Question
                          </Button>
                        </Col>
                      </Row>
                    </>
                  )}

                  {/* ── FINISH BUTTON ── */}
                  {addedQuestions.length > 0 && (
                    <Row className="mt-4">
                      <Col md={6} className="form-group">
                        <Button
                          type="button"
                          className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                          onClick={handleFinish}
                        >
                          Finish &amp; Go to Question Bank
                        </Button>
                      </Col>
                    </Row>
                  )}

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

export default CreateQuestionUnified;