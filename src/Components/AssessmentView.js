import DOMPurify from "dompurify";
import { Card, Row, Button, Col, Table } from "react-bootstrap";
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
  const [detailedAssessments, setDetailedAssessments] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [hasFillInTheBlanks, setHasFillInTheBlanks] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [assessmentReportId, setAssessmentReportId] = useState(null);
  const [selectedassessmentId, setSelectedAssessmentId] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true); // Add loading state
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
      localStorage.removeItem("showModal"); // Remove flag after showing the modal
    }
  }, []);
  useEffect(() => {
    const role = localStorage.getItem("roletype");
    const authorId = localStorage.getItem("authorid");

    const monthNames = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];
    
    const checkEnrollment = async () => {
      if (role.toLocaleLowerCase() === "student") {
            try {
                const response = await get(`/usercourseenrollment`);
                const userCourses = response.response.filter(user => user.user && user.user.id === authorId);
                const enrolledCourse = userCourses.find(c => c.course && c.course.id === assessmentsData.course.id && c.user && c.user.id === authorId);

                const currentUser = await get(`/users/${authorId}`);
                const userDetails = currentUser.response;

                const currentYear = new Date().getFullYear();
                const currentMonthIndex = new Date().getMonth(); // 0-based index

                const userMonthIndex = monthNames.indexOf(userDetails.month); // convert string month to index (0-11)
                const userYear = userDetails.academicYear;

                // Calculate the total months difference
                const yearDifference = currentYear - userYear;
                const monthDifference = currentMonthIndex - userMonthIndex;
                const totalMonthsDifference = yearDifference * 12 + monthDifference;

                if (enrolledCourse || assessmentsData.course.price === '0') {
                    if (totalMonthsDifference > 36) {
                        setIsStartButtonVisible(false); // Hide start button
                        toast.error("Course is inactive.");
                    } else if (assessmentsData.course?.isDraft === true) {
                        toast.error("Course is inactive.");
                        setIsStartButtonVisible(false); // Hide start button
                    } else {
                        // setIsEnrolled(true);
                    }
                } else {
                    if (assessmentsData.course?.isDraft === true) {
                        toast.error("Course is inactive.");
                        setIsStartButtonVisible(false); // Hide start button
                    } else {
                        setIsStartButtonVisible(true); // Show start button
                    }                        
                }
            } catch (error) {
                console.error('Error checking course access:', error);
            }
        }
    };

    checkEnrollment();
}, [assessmentsData.course]);

  const handleSubmitQuiz = () => {
    setIsSubmitted(true);
  };

  const fetchAssessments = async (
    courseId
  ) => {
    setLoading(true);
    try {
      const response = await get(`assessmentquiz/${courseId}`);
      let filteredAssessments = response.response;
      setAssessmentsData(filteredAssessments);
      debugger
      setTimer(filteredAssessments.timer);

      if (filteredAssessments) {
          const detailedDataPromises = await get(`assessment?assessmentQuiz=${filteredAssessments.id}`);        
        debugger
        // const detailedDataResponses = await Promise.all(detailedDataPromises);
        const detailedData = detailedDataPromises.response;
debugger
        const correctAnswersData = {};
        detailedData.forEach((detail) => {          
            if (detail.type === "multipleChoice") {
              correctAnswersData[detail.id] = detail.correct_answer;
            } else if (detail.type === "chooseTheCorrectAnswer") {
              correctAnswersData[detail.id] = detail.correctanswer;
            }
        });

        debugger
        setDetailedAssessments(detailedData);
        setQuestions(detailedData);
        
        setCorrectAnswers(correctAnswersData);
      }
    } catch (error) {
      console.error("Error fetching Assessments:", error);
    }  finally {
      setLoading(false); // End loading
    }
  };

  const capitalizeFirstLetter = (str) => {
    if (typeof str !== "string" || str.length === 0) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleOptionChange = (
    assessmentId,
    questionId,
    key,
    value,
    questionType
  ) => {
    setSelectedAssessmentId(assessmentId);
    setSelectedOptions((prev) => {
      const currentOptions = prev[assessmentId]?.[questionId] || [];

      let newOptions;
      if (questionType === "multipleChoice") {
        // For multipleChoice, only keep the latest selected option
        newOptions = [key];
      } else if (questionType === "chooseTheCorrectAnswer") {
        // For chooseTheCorrectAnswer, allow multiple selected options
        newOptions = currentOptions.includes(key)
          ? currentOptions.filter((option) => option !== key)
          : [...currentOptions, key];
        console.log("Updated options:", newOptions);
      } else if (questionType === "fillInTheBlanks") {
        // For fillInTheBlanks, just store the input value
        debugger
        newOptions = [value];
      }

      return {
        ...prev,
        [assessmentId]: {
          ...prev[assessmentId],
          [questionId]: newOptions,
        },
      };
    });

    setAnsweredQuestions((prev) => ({
      ...prev,
      [assessmentId]: {
        ...prev[assessmentId],
        [questionId]: true,
      },
    }));
  };
  const checkExistingReport = async (userId, assessmentId) => {
    try {
      // Fetch all assessment reports
      const response = await get(`assessmentreports`);

      // Filter the reports based on userId and assessmentId
      const filteredReports = response.response.filter(
        (report) =>
          report.user && report.user.id === userId && report.assessment && report.assessment.id === assessmentId
      );
      setAssessmentReportId(filteredReports[0].id);

      // Return the first matching report if exists, otherwise return null
      return filteredReports.length > 0 ? filteredReports[0] : null;
    } catch (error) {
      console.error("Error checking existing report:", error);
      return null;
    }
  };
  const submitAnswers = async (status = "submitted") => {
    let allAnswersArray = [];
    let totalQuestions = 0;
    let correctAnswersCount = 0;
    let hasFillInTheBlanks = false;

    questions.forEach(question => {
      const questionId = question?.id;
      const selectedOption = selectedOptions[assessmentsData.id][questionId] || [];
      const correctAnswer = correctAnswers[questionId];
      let isCorrect = false;

      if (question?.type === 'chooseTheCorrectAnswer') {
        if (Array.isArray(correctAnswer)) {
          isCorrect = selectedOption
            .map(opt => capitalizeFirstLetter(opt))
            .sort()
            .toString() === correctAnswer
            .map(ans => capitalizeFirstLetter(ans))
            .sort()
            .toString();
        } else {
          isCorrect = capitalizeFirstLetter(selectedOption[0]) === capitalizeFirstLetter(correctAnswer);
        }
      } else if (question?.type === 'multipleChoice') {
        isCorrect = capitalizeFirstLetter(selectedOption[0]) === capitalizeFirstLetter(correctAnswer);
      } else if (question?.type === 'fillInTheBlanks') {
        hasFillInTheBlanks = true;
      }

      if (question?.type !== 'fillInTheBlanks') {
        totalQuestions++;
        if (isCorrect) {
          correctAnswersCount++;
        }
      }

      allAnswersArray.push({
        questionId,
        questionTitle: question?.question,
        selectedOption,
        questionType: question?.type,
        correctAnswer:correctAnswer,
        explanation: question?.explanation,
        isCorrect: question?.type === 'fillInTheBlanks' ? null : isCorrect
      });
    });
    debugger

    setHasFillInTheBlanks(hasFillInTheBlanks);
    let percentage = null
    if (!hasFillInTheBlanks) {
      debugger
      percentage = (correctAnswersCount / totalQuestions) * 100;
      setCorrectPercentage(percentage);
    }
    const authorId = localStorage.getItem("authorid");
    const organizationId = localStorage.getItem("organizationid");
debugger
    const formData = {
      user: authorId,
      organization: organizationId,
      assessment: id,
      answers: allAnswersArray,
      correctPercentage: hasFillInTheBlanks ? null : percentage,
      submissionStatus: status,
      createdBy: authorId,
      academicYear: localStorage.getItem("academicYear"),
      timeleft: timeLeft
    };
    // const searchParams = new URLSearchParams(location.search);
    // const retake = searchParams.get('retake');
    try {
      const exists = await checkExistingReport(authorId, id);
      debugger
      const responseData = exists ? await put(`assessmentreports/${exists.id}`, formData) : await post('assessmentreports', formData);
      
      if (responseData.statusCode === 201) {
        if(status === 'saved'){
          toast.success('Answers saved successfully for this assessment!', {
            onClose: () => {
              window.location.href = "/assignedquiz";
            }
          });
        } else{
          toast.success('Answers submitted successfully for this assessment!', {
            onClose: async () => {
              const organizationid = localStorage.getItem("organizationid");
              const roletype = localStorage.getItem("roletype");
              const authorid = localStorage.getItem("authorid");
    
              try {
                const response = await get('assessmentreports');
                debugger
                const orgAdmins = roletype.toLocaleLowerCase() === 'student'
                  ? response.response.filter(result =>  result.user && result.user.id === authorid && result.assessment && result.assessment.id === id)
                  : response.response.filter(result => result.organization && result.organization?.id === organizationid);
                debugger
                setCurrentOrgAdmin(orgAdmins[0]);
               
  // Construct the URL for redirection before reloading
  const url = `/results?showModal=true&orgAdminId=${orgAdmins[0].id}`;

  // Redirect to the new URL
  window.open(url, '_blank');

  // Reload the page after a short delay
  setTimeout(() => {
    window.location.reload();
  }, 500);
              } catch (error) {
                console.error('Error fetching Results:', error);
              }
            }
          });
        }
      } else if (responseData.statusCode === 200) {
        if(status === 'saved'){
          toast.success('Answers saved successfully for this assessment!', {
            onClose: () => {
              window.location.href = "/assignedquiz";
            }
          });
        } else{
          toast.success('Answers submitted successfully for this assessment!', {
            onClose: async () => {
              const organizationid = localStorage.getItem("organizationid");
              const roletype = localStorage.getItem("roletype");
              const authorid = localStorage.getItem("authorid");
    
              try {
                const response = await get('assessmentreports');
                debugger
                const orgAdmins = roletype.toLocaleLowerCase() === 'student'
                  ? response.response.filter(result =>  result.user && result.user.id === authorid && result.assessment && result.assessment.id === id)
                  : response.response.filter(result => result.organization && result.organization?.id === organizationid);
                debugger
                setCurrentOrgAdmin(orgAdmins[0]);
             
  // Construct the URL for redirection before reloading
  const url = `/results?showModal=true&orgAdminId=${orgAdmins[0].id}`;

  // Redirect to the new URL
  window.open(url, '_blank');

  // Reload the page after a short delay
  setTimeout(() => {
    window.location.reload();
  }, 500);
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


  const startTimer = (durationInMinutes) => {
    const durationInSeconds = durationInMinutes * 60; // Convert minutes to seconds
    setTimeLeft(durationInSeconds); // Initialize time left

    const timerInterval = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerInterval); // Clear interval when timer reaches zero
          submitAnswers("submitted"); // Submit answers when timer ends
          return 0;
        } else {
          return prevTime - 1; // Decrement time left by 1 second
        }
      });
    }, 1000); // Interval set to 1000 ms (1 second)
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const renderDetail = (assessmentId, detail) => {
    const questionId = detail.id;
    const selectedOption = selectedOptions[assessmentId]?.[questionId] || [];

    switch (detail.type) {
      case "multipleChoice":
        return (
          <div>
            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(detail.question),
              }}
            ></div>
            {["answer1", "answer2", "answer3", "answer4"]
            .concat(detail.answer5 ? ['answer5'] : [])
            .map((answer) => (
              <div
                className="form-check-label"
                key={answer}
                style={{ display: "flex" }}
              >
                <input
                  type="radio"
                  value={detail[answer]}
                  name={questionId}
                  checked={selectedOption.includes(answer)}
                  onChange={() =>
                    handleOptionChange(
                      assessmentId,
                      questionId,
                      answer,
                      detail[answer],
                      "multipleChoice"
                    )
                  }
                  style={{ marginRight: "10px" }}
                  className="form-check-input me-3"
                />

                <label
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(detail[answer]),
                  }}
                ></label>
              </div>
            ))}
          </div>
        );
      case "chooseTheCorrectAnswer":
        return (
          <div>
            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(detail.question),
              }}
            ></div>
            {["answer1", "answer2", "answer3", "answer4"]
            .concat(detail.answer5 ? ["answer5"] : [])
            .map((answer) => (
              <div
                className="form-check-label"
                key={answer}
                style={{ display: "flex" }}
              >
                <input
                  type="checkbox"
                  value={detail[answer]}
                  checked={selectedOption.includes(answer)}
                  onChange={() =>
                    handleOptionChange(
                      assessmentId,
                      questionId,
                      answer,
                      detail[answer],
                      "chooseTheCorrectAnswer"
                    )
                  }
                  style={{ marginRight: "10px" }}
                  className="form-check-input me-3"
                />
                <label
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(detail[answer]),
                  }}
                ></label>
              </div>
            ))}
          </div>
        );
      case "fillInTheBlanks":
        return (
          <div>
            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(detail.question),
              }}
            ></div>
            <p className="mt-4">
              Answer:{" "}
              <span>
                <QuillEditor
                  value={selectedOption[0]}
                  onChange={(content) =>
                    handleOptionChange(
                      assessmentId,
                      questionId,
                      content,
                      content,
                      "fillInTheBlanks"
                    )
                  }
                />
              </span>
            </p>
          </div>
        );
      default:
        return <p>{detail.question}</p>;
    }
    
  };

  const scrollToQuestion = (questionId) => {
    const questionElement = document.getElementById(questionId);
    if (questionElement) {
      questionElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderAssessment = (id) => {
    const assessment = assessmentsData.id;
    const details = detailedAssessments || [];
    const totalQuestions = details.length;
    const answeredCount = Object.keys(
      answeredQuestions[id] || {}
    ).length;
    // global event call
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
              <h3>
                {assessmentsData.title} - {assessmentsData.course && assessmentsData.course.course_title}
              </h3>
              {/* <p>Description:</p> */}
              {/* <div
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(assessment.description),
                }}
              ></div> */}
            </Col>
            <Col md={3}>
              {timeLeft ? (
                <h2
                  style={{ color: "red", fontSize: "24px", textAlign: "right" }}
                >
                  {" "}
                  {formatTime(timeLeft)}
                </h2>
              ) : (
                "Time is completed. Form Submitted."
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
              <Button
                onClick={() => submitAnswers("saved")}
                className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
              >
                Save Answers
              </Button>
              <Button
                onClick={() => submitAnswers("submitted")}
                className="ml-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
              >
                Submit Answers
              </Button>
            </div>
          </Col>
          <Col md={4} className="p-3 sticky-column">
            <h3>Navigate to Questions</h3>
            <p>
              Answered Questions: {answeredCount} / {totalQuestions}{" "}
            </p>
            <div className="d-flex">
              {details.map((detail, detailIndex) => (
                <div
                  className="px-3 py-2 m-1"
                  key={`question-index-${id}-${detailIndex}`}
                  onClick={() =>
                    scrollToQuestion(`question-${id}-${detailIndex}`)
                  }
                  style={{
                    cursor: "pointer",
                    color: "blue",
                    border: "1px solid #ccc",
                    backgroundColor: answeredQuestions[assessmentsData.id]?.[
                      detail.id
                    ]
                      ? "#fff2d8"
                      : "#fff", // Change background color if answered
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
          if (prev <= 0) {
            clearInterval(timerRef.current);
            return 0;
          }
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
            {assessmentsData?.description && <div
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(assessmentsData?.description),
            }}
          ></div>}
          <div className="text-center mt-5">
          {/* <Button onClick={startQuiz} className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Start Quiz</Button> */}
          {isStartButtonVisible ? (
            <Button onClick={startQuiz} className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Start Quiz</Button>
          ) : (
            <h4 style={{ color: "red" }}>Inactive</h4> // Show inactive message
          )}
          </div>
        </Card>
      )}
      {quizStarted && 
        <Row>
            {loading ? (
              <div>Loading...</div> // Display loading state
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
    }
    </DashboardContent>
  );
}

export default AssessmentView;
