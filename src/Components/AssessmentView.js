import DOMPurify from "dompurify";
import { Card, Row, Button, Col } from "react-bootstrap";
import { get, post, put } from "./rest";
import React, { useEffect, useRef, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import QuillEditor from "./QuillEditor";
import ViewResultModal from "./ViewResultModal";
import { useLocation } from "react-router-dom";
import DashboardContent from "./DashboardContent";

function AssessmentView() {
  const [assessmentsData, setAssessmentsData] = useState([]);
  const [detailedAssessments, setDetailedAssessments] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [hasFillInTheBlanks, setHasFillInTheBlanks] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [assessmentReportId, setAssessmentReportId] = useState(null);
  const [selectedassessmentId, setSelectedAssessmentId] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timer, setTimer] = useState(null);
  const [correctPercentage, setCorrectPercentage] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [isStartButtonVisible, setIsStartButtonVisible] = useState(true);

  const timerRef = useRef(null);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [id, setId] = useState(searchParams.get("id"));

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    if (id) {
      fetchAssessments(id);
    }
  }, [location.search]);

  useEffect(() => {
    if (localStorage.getItem("showModal") === "true") {
      setShowViewModal(true);
      localStorage.removeItem("showModal");
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem("roletype");
    const authorId = localStorage.getItem("authorid");
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

    const checkEnrollment = async () => {
      if (role.toLocaleLowerCase() === "student") {
        try {
          const response = await get(`/usercourseenrollment`);
          const userCourses = response.response.filter(user => user.user && user.user.id === authorId);
          const enrolledCourse = userCourses.find(c => c.course && c.course.id === assessmentsData.course?.id && c.user && c.user.id === authorId);
          const currentUser = await get(`/users/${authorId}`);
          const userDetails = currentUser.response;
          const currentYear = new Date().getFullYear();
          const currentMonthIndex = new Date().getMonth();
          const userMonthIndex = monthNames.indexOf(userDetails.month);
          const userYear = userDetails.academicYear;
          const totalMonthsDifference = (currentYear - userYear) * 12 + (currentMonthIndex - userMonthIndex);

          if (enrolledCourse || assessmentsData.course?.price === '0') {
            if (totalMonthsDifference > 36 || assessmentsData.course?.isDraft === true) {
              setIsStartButtonVisible(false);
              toast.error("Course is inactive.");
            }
          } else {
            if (assessmentsData.course?.isDraft === true) {
              toast.error("Course is inactive.");
              setIsStartButtonVisible(false);
            } else {
              setIsStartButtonVisible(true);
            }
          }
        } catch (error) {
          console.error('Error checking course access:', error);
        }
      }
    };

    if (assessmentsData.course) {
      checkEnrollment();
    }
  }, [assessmentsData.course]);

  // ✅ KEY FUNCTION: Determine the REAL question type from the data
  // Handles both old questions (no questionType) and new questions (with questionType)
  const resolveQuestionType = (detail) => {
    // 1. New questions saved by Unified component → has questionType field
    if (detail.questionType &&
        detail.questionType !== "Standard" &&
        detail.questionType !== "Practice" &&
        detail.questionType !== "Random") {
      return detail.questionType.trim();
    }

    // 2. Old questions saved by separate components → type field has the real type
    if (detail.type &&
        detail.type !== "Standard" &&
        detail.type !== "Practice" &&
        detail.type !== "Random") {
      return detail.type.trim();
    }

    // 3. Fallback: guess from data fields for very old questions
    // If correct_answer (single string) exists → multipleChoice
    // If correctanswer (array) exists → chooseTheCorrectAnswer
    // If neither → fillInTheBlanks
    if (detail.correct_answer && detail.correct_answer !== "") {
      return "multipleChoice";
    }
    if (detail.correctanswer && Array.isArray(detail.correctanswer) && detail.correctanswer.length > 0) {
      return "chooseTheCorrectAnswer";
    }
    if (detail.answer1 && detail.answer1.trim() !== "" && detail.answer1 !== "<p><br></p>") {
      // Has answers but no correct answer marked → chooseTheCorrectAnswer
      return "chooseTheCorrectAnswer";
    }
    // No answers at all → fillInTheBlanks
    return "fillInTheBlanks";
  };

  const fetchAssessments = async (courseId) => {
    setLoading(true);
    try {
      const response = await get(`assessmentquiz/${courseId}`);
      let filteredAssessments = response.response;
      setAssessmentsData(filteredAssessments);
      setTimer(filteredAssessments.timer);

      if (filteredAssessments) {
        const detailedDataResponse = await get(`assessment?assessmentQuiz=${filteredAssessments.id}`);
        const detailedData = detailedDataResponse.response;

        const correctAnswersData = {};
        detailedData.forEach((detail) => {
          const qType = resolveQuestionType(detail);
          if (qType === "multipleChoice") {
            correctAnswersData[detail.id] = detail.correct_answer;
          } else if (qType === "chooseTheCorrectAnswer") {
            correctAnswersData[detail.id] = detail.correctanswer;
          }
        });

        setDetailedAssessments(detailedData);
        setQuestions(detailedData);
        setCorrectAnswers(correctAnswersData);
      }
    } catch (error) {
      console.error("Error fetching Assessments:", error);
    } finally {
      setLoading(false);
    }
  };

  const capitalizeFirstLetter = (str) => {
    if (typeof str !== "string" || str.length === 0) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleOptionChange = (assessmentId, questionId, key, value, questionType) => {
    setSelectedAssessmentId(assessmentId);
    setSelectedOptions((prev) => {
      const currentOptions = prev[assessmentId]?.[questionId] || [];
      let newOptions;
      if (questionType === "multipleChoice") {
        newOptions = [key];
      } else if (questionType === "chooseTheCorrectAnswer") {
        newOptions = currentOptions.includes(key)
          ? currentOptions.filter((o) => o !== key)
          : [...currentOptions, key];
      } else if (questionType === "fillInTheBlanks") {
        newOptions = [value];
      } else {
        newOptions = [value];
      }
      return {
        ...prev,
        [assessmentId]: { ...prev[assessmentId], [questionId]: newOptions },
      };
    });

    setAnsweredQuestions((prev) => ({
      ...prev,
      [assessmentId]: { ...prev[assessmentId], [questionId]: true },
    }));
  };

  const checkExistingReport = async (userId, assessmentId) => {
    try {
      const response = await get(`assessmentreports`);
      const filteredReports = response.response.filter(
        (report) => report.user && report.user.id === userId &&
                    report.assessment && report.assessment.id === assessmentId
      );
      if (filteredReports.length > 0) {
        setAssessmentReportId(filteredReports[0].id);
        return filteredReports[0];
      }
      return null;
    } catch (error) {
      console.error("Error checking existing report:", error);
      return null;
    }
  };

  const submitAnswers = async (status = "submitted") => {
    let allAnswersArray = [];
    let totalQuestions = 0;
    let correctAnswersCount = 0;
    let hasFIB = false;

    questions.forEach(question => {
      const questionId = question?.id;
      const selectedOption = selectedOptions[assessmentsData.id]?.[questionId] || [];
      const correctAnswer = correctAnswers[questionId];
      const qType = resolveQuestionType(question);
      let isCorrect = false;

      if (qType === 'chooseTheCorrectAnswer') {
        if (Array.isArray(correctAnswer)) {
          isCorrect = selectedOption.map(o => capitalizeFirstLetter(o)).sort().toString() ===
            correctAnswer.map(a => capitalizeFirstLetter(a)).sort().toString();
        } else {
          isCorrect = capitalizeFirstLetter(selectedOption[0]) === capitalizeFirstLetter(correctAnswer);
        }
      } else if (qType === 'multipleChoice') {
        isCorrect = capitalizeFirstLetter(selectedOption[0]) === capitalizeFirstLetter(correctAnswer);
      } else if (qType === 'fillInTheBlanks') {
        hasFIB = true;
      }

      if (qType !== 'fillInTheBlanks') {
        totalQuestions++;
        if (isCorrect) correctAnswersCount++;
      }

      allAnswersArray.push({
        questionId,
        questionTitle: question?.question,
        selectedOption,
        questionType: qType,
        correctAnswer,
        explanation: question?.explanation,
        isCorrect: qType === 'fillInTheBlanks' ? null : isCorrect
      });
    });

    setHasFillInTheBlanks(hasFIB);
    let percentage = null;
    if (!hasFIB && totalQuestions > 0) {
      percentage = (correctAnswersCount / totalQuestions) * 100;
      setCorrectPercentage(percentage);
    }

    const authorId = localStorage.getItem("authorid");
    const organizationId = localStorage.getItem("organizationid");

    const formData = {
      user: authorId,
      organization: organizationId,
      assessment: id,
      answers: allAnswersArray,
      correctPercentage: hasFIB ? null : percentage,
      submissionStatus: status,
      createdBy: authorId,
      academicYear: localStorage.getItem("academicYear"),
      timeleft: timeLeft
    };

    try {
      const exists = await checkExistingReport(authorId, id);
      const responseData = exists
        ? await put(`assessmentreports/${exists.id}`, formData)
        : await post('assessmentreports', formData);

      if (responseData.statusCode === 201 || responseData.statusCode === 200) {
        if (status === 'saved') {
          toast.success('Answers saved successfully!', {
            onClose: () => { window.location.href = "/assignedquiz"; }
          });
        } else {
          toast.success('Answers submitted successfully!', {
            onClose: async () => {
              const organizationid = localStorage.getItem("organizationid");
              const roletype = localStorage.getItem("roletype");
              const authorid = localStorage.getItem("authorid");
              try {
                const response = await get('assessmentreports');
                const orgAdmins = roletype.toLocaleLowerCase() === 'student'
                  ? response.response.filter(r => r.user && r.user.id === authorid && r.assessment && r.assessment.id === id)
                  : response.response.filter(r => r.organization && r.organization?.id === organizationid);
                setCurrentOrgAdmin(orgAdmins[0]);
                window.open(`/results?showModal=true&orgAdminId=${orgAdmins[0].id}`, '_blank');
                setTimeout(() => { window.location.reload(); }, 500);
              } catch (error) {
                console.error('Error fetching Results:', error);
              }
            }
          });
        }
      } else {
        toast.error('Failed to submit answers. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting assessment answers:', error);
      toast.error('Failed to submit answers. Please try again.');
    }
  };

  const handleCloseViewModal = () => setShowViewModal(false);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const renderDetail = (assessmentId, detail) => {
    const questionId = detail.id;
    const selectedOption = selectedOptions[assessmentId]?.[questionId] || [];

    // ✅ Use smart type resolver - works for BOTH old and new questions
    const type = resolveQuestionType(detail);
    const sanitizedQuestion = DOMPurify.sanitize(detail.question || "");

    const hasAnswer = (ans) =>
      ans && ans.trim() !== "" && ans !== "<p><br></p>" && ans !== "<p></p>";

    switch (type) {
      case "multipleChoice":
        return (
          <div>
            <div dangerouslySetInnerHTML={{ __html: sanitizedQuestion }} />
            <div className="mt-3">
              {["answer1", "answer2", "answer3", "answer4", "answer5"]
                .filter(ans => hasAnswer(detail[ans]))
                .map((answer) => (
                  <div key={answer} style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                    <input
                      type="radio"
                      name={questionId}
                      checked={selectedOption.includes(answer)}
                      onChange={() => handleOptionChange(assessmentId, questionId, answer, detail[answer], "multipleChoice")}
                      style={{ marginRight: "10px", cursor: "pointer", width: "18px", height: "18px" }}
                    />
                    <label
                      style={{ cursor: "pointer", marginBottom: 0 }}
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail[answer]) }}
                      onClick={() => handleOptionChange(assessmentId, questionId, answer, detail[answer], "multipleChoice")}
                    />
                  </div>
                ))}
            </div>
          </div>
        );

      case "chooseTheCorrectAnswer":
        return (
          <div>
            <div dangerouslySetInnerHTML={{ __html: sanitizedQuestion }} />
            <div className="mt-3">
              {["answer1", "answer2", "answer3", "answer4", "answer5"]
                .filter(ans => hasAnswer(detail[ans]))
                .map((answer) => (
                  <div key={answer} style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                    <input
                      type="checkbox"
                      checked={selectedOption.includes(answer)}
                      onChange={() => handleOptionChange(assessmentId, questionId, answer, detail[answer], "chooseTheCorrectAnswer")}
                      style={{ marginRight: "10px", cursor: "pointer", width: "18px", height: "18px" }}
                    />
                    <label
                      style={{ cursor: "pointer", marginBottom: 0 }}
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail[answer]) }}
                      onClick={() => handleOptionChange(assessmentId, questionId, answer, detail[answer], "chooseTheCorrectAnswer")}
                    />
                  </div>
                ))}
            </div>
          </div>
        );

      case "fillInTheBlanks":
        return (
          <div>
            <div dangerouslySetInnerHTML={{ __html: sanitizedQuestion }} />
            <div className="mt-4">
              <strong>Answer:</strong>
              <QuillEditor
                value={selectedOption[0] || ""}
                onChange={(content) =>
                  handleOptionChange(assessmentId, questionId, content, content, "fillInTheBlanks")
                }
              />
            </div>
          </div>
        );

      default:
        return <div dangerouslySetInnerHTML={{ __html: sanitizedQuestion }} />;
    }
  };

  const scrollToQuestion = (questionId) => {
    const el = document.getElementById(questionId);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const renderAssessment = (id) => {
    const details = detailedAssessments || [];
    const totalQuestions = details.length;
    const answeredCount = Object.keys(answeredQuestions[id] || {}).length;

    post("globalevents", {
      name: `Assessment Started`,
      type: "assessmentevent",
      createdAt: new Date(),
      organization: localStorage.getItem("organizationid"),
      user: localStorage.getItem("authorid"),
      index: id,
    });

    return (
      <div key={`assessment-${id}`}>
        <Card className="mt-5 p-5">
          <Row className="align-items-center">
            <Col md={9}>
              <h3>{assessmentsData.title} - {assessmentsData.course?.course_title}</h3>
            </Col>
            <Col md={3}>
              {timeLeft !== null && (
                <h2 style={{ color: "red", fontSize: "24px", textAlign: "right" }}>
                  {formatTime(timeLeft)}
                </h2>
              )}
            </Col>
          </Row>
        </Card>

        <Row>
          <Col md={8}>
            {details.map((detail, detailIndex) => (
              <Card
                key={`detail-${id}-${detailIndex}`}
                id={`question-${id}-${detailIndex}`}
                className="mt-3 p-5"
              >
                {renderDetail(assessmentsData.id, detail)}
              </Card>
            ))}
            <div className="mt-5 d-flex justify-content-between">
              <Button onClick={() => submitAnswers("saved")} className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                Save Answers
              </Button>
              <Button onClick={() => submitAnswers("submitted")} className="ml-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                Submit Answers
              </Button>
            </div>
          </Col>

          <Col md={4} className="p-3 sticky-column">
            <h3>Navigate to Questions</h3>
            <p>Answered Questions: {answeredCount} / {totalQuestions}</p>
            <div className="d-flex flex-wrap">
              {details.map((detail, detailIndex) => (
                <div
                  key={`qnav-${detailIndex}`}
                  className="px-3 py-2 m-1"
                  onClick={() => scrollToQuestion(`question-${id}-${detailIndex}`)}
                  style={{
                    cursor: "pointer",
                    color: "blue",
                    border: "1px solid #ccc",
                    backgroundColor: answeredQuestions[assessmentsData.id]?.[detail.id] ? "#fff2d8" : "#fff",
                  }}
                >
                  {detailIndex + 1}
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const startQuiz = async () => {
    await post('globalevents', {
      name: `Assessment Started`,
      type: "assessmentevent",
      createdAt: new Date(),
      organization: localStorage.getItem("organizationid"),
      user: localStorage.getItem("authorid"),
      index: id
    });

    if (timer) {
      setQuizStarted(true);
      setTimeLeft(timer * 60);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 0) { clearInterval(timerRef.current); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      setQuizStarted(true);
    }
  };

  return (
    <DashboardContent pageTitle="Assessment">
      {!quizStarted && (
        <Card className="p-5">
          {assessmentsData?.description && (
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(assessmentsData?.description) }} />
          )}
          <div className="text-center mt-5">
            {isStartButtonVisible ? (
              <Button onClick={startQuiz} className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                Start Quiz
              </Button>
            ) : (
              <h4 style={{ color: "red" }}>Inactive</h4>
            )}
          </div>
        </Card>
      )}

      {quizStarted && (
        <Row>
          {loading ? (
            <div>Loading...</div>
          ) : (
            renderAssessment(id)
          )}
          {isSubmitted && (
            <ViewResultModal
              show={showViewModal}
              handleClose={handleCloseViewModal}
              OrgAdmin={currentOrgAdmin}
            />
          )}
          <ToastContainer />
        </Row>
      )}
    </DashboardContent>
  );
}

export default AssessmentView;