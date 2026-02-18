import DOMPurify from "dompurify";
import { Card, Row, Button, Col } from "react-bootstrap";
import { get, post, put } from "./rest";
import { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation } from "react-router-dom";
import QuillEditor from "./QuillEditor";

function AssessmentWindow() {
  const [questions, setQuestions] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [id, setId] = useState(null);
  const [slotId, setSlotId] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [timer, setTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const assessmentId = searchParams.get("id");
    const quizslotid = searchParams.get("quiz");
    
    setId(assessmentId);
    setSlotId(quizslotid);
    
    if (assessmentId && quizslotid) {
      const params = JSON.parse(localStorage.getItem('quizParams') || '{}');
      setTimer(params.selectedTimer || 30);
      setTimeLeft((params.selectedTimer || 30) * 60);
      
      fetchQuizData(quizslotid);
      fetchQuestions(assessmentId, params);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 0) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [location.search]);

  const fetchQuizData = async (slotId) => {
    try {
      const response = await get(`quizcalendartimeslot/${slotId}`);
      setQuizData(response.response);
    } catch (error) {
      console.error("Error fetching quiz data:", error);
    }
  };

  const fetchQuestions = async (assessmentId, params) => {
    try {
      const assessmentq = await get(`assessmentQuiz/${assessmentId}`);
      
      const {
        selectedCourse,
        selectedModule,
        selectedUnit,
        selectedSubject,
        selectedTopic,
        selectedSubtopic,
        selectedDifficulty,
        questionCount
      } = params;

      let course = assessmentq.response.course || selectedCourse;
      let module = assessmentq.response.coursemodule || selectedModule;
      let unit = assessmentq.response.coursechapter || selectedUnit;
      let subject = assessmentq.response.pq_subject || selectedSubject;
      let topic = assessmentq.response.pq_topic || selectedTopic;
      let subtopic = assessmentq.response.pq_subtopic || selectedSubtopic;
      let difficultyLevel = assessmentq.response.difficultyLevel || selectedDifficulty;
      let questionsCount = assessmentq.response.questionscount || questionCount;

      const questionsResponse = await get(`assessment`);
      
      const filteredQuestions = questionsResponse.response.filter((question) => {
        const isSubjectMatch = question.pq_subject === subject;
        const isTopicMatch = !topic || question.pq_topic === topic;
        const isSubtopicMatch = !subtopic || question.pq_subtopic === subtopic;
        const isDifficultyLevelMatch =
          String(question.difficultyLevel) === String(difficultyLevel);

        return (
          isSubjectMatch &&
          isTopicMatch &&
          isSubtopicMatch &&
          isDifficultyLevelMatch
        );
      });

      const correctAnswersData = {};
      const randomizedQuestions = filteredQuestions.sort(() => Math.random() - 0.5);
      const selectedQuestions = randomizedQuestions.slice(0, questionsCount);

      selectedQuestions.forEach((question) => {
        if (question?.type === "multipleChoice") {
          correctAnswersData[question?.id] = question?.correct_answer;
        } else if (question?.type === "chooseTheCorrectAnswer") {
          correctAnswersData[question?.id] = question?.correctanswer;
        }
      });

      setQuestions(selectedQuestions);
      setCorrectAnswers(correctAnswersData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching questions:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (timeLeft === 0) {
      submitAnswers("submitted");
    }
  }, [timeLeft]);

  const capitalizeFirstLetter = (str) => {
    if (typeof str !== "string" || str.length === 0) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleOptionChange = (questionId, key, value, questionType) => {
    setSelectedOptions((prev) => {
      const currentOptions = prev[questionId] || [];

      let newOptions;
      if (questionType === "multipleChoice") {
        newOptions = [key];
      } else if (questionType === "chooseTheCorrectAnswer") {
        newOptions = currentOptions.includes(key)
          ? currentOptions.filter((option) => option !== key)
          : [...currentOptions, key];
      } else if (questionType === "fillInTheBlanks") {
        newOptions = [value];
      }

      return {
        ...prev,
        [questionId]: newOptions,
      };
    });

    setAnsweredQuestions((prev) => ({
      ...prev,
      [questionId]: true,
    }));
  };

  const checkExistingReport = async (userId, assessmentId) => {
    try {
      const response = await get(`assessmentreports`);
      const filteredReports = response.response.filter(
        (report) =>
          ((report.updatedBy?.id === userId || (!report.updatedBy && report.createdBy?.id === userId))) &&          
          report.assessment?.id === assessmentId
      );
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

    questions.forEach((question) => {
      const questionId = question?.id;
      const selectedOption = selectedOptions[questionId] || [];
      const correctAnswer = correctAnswers[questionId];
      let isCorrect = false;

      if (question?.type === "chooseTheCorrectAnswer") {
        if (Array.isArray(correctAnswer)) {
          isCorrect =
            selectedOption
              .map((opt) => capitalizeFirstLetter(opt))
              .sort()
              .toString() ===
            correctAnswer
              .map((ans) => capitalizeFirstLetter(ans))
              .sort()
              .toString();
        } else {
          isCorrect =
            capitalizeFirstLetter(selectedOption[0]) ===
            capitalizeFirstLetter(correctAnswer);
        }
      } else if (question?.type === "multipleChoice") {
        isCorrect =
          capitalizeFirstLetter(selectedOption[0]) ===
          capitalizeFirstLetter(correctAnswer);
      } else if (question?.type === "fillInTheBlanks") {
        hasFillInTheBlanks = true;
      }

      if (question?.type !== "fillInTheBlanks") {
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
        correctAnswer: correctAnswer,
        explanation: question?.explanation,
        isCorrect: question?.type === "fillInTheBlanks" ? null : isCorrect,
      });
    });

    const authorId = localStorage.getItem("authorid");
    const organizationId = localStorage.getItem("organizationid");

    const exists = await checkExistingReport(authorId, id);
    const currentAttempts = exists?.attempts || 0;

    const formData = {
      user: authorId,
      organization: organizationId,
      assessment: id,
      answers: allAnswersArray,
      correctPercentage: (correctAnswersCount / totalQuestions) * 100,
      submissionStatus: status,
      slotId: slotId,
      createdBy: authorId,
      attempts: currentAttempts + 1
    };

    const handleResultsRedirect = async () => {
      const organizationid = localStorage.getItem("organizationid");
      const roletype = localStorage.getItem("roletype");
      const authorid = localStorage.getItem("authorid");
    
      try {
        const response = await get("assessmentreports");
        const orgAdmins = roletype === "student"
          ? response.response.filter(result => 
              result.user?.id === authorid && 
              result.assessment?.id === id)
          : response.response.filter(result => 
              result.organization?.id === organizationid);
    
        const url = `/results?showModal=true&orgAdminId=${orgAdmins[0].id}`;
        window.open(url, "_blank");
        setTimeout(() => window.close(), 1000);
      } catch (error) {
        console.error("Error fetching Results:", error);
      }
    };

    try {
      const responseData = quizData?.quiz_calendar?.assessmentQuiz.type?.toLowerCase() === 'practice'
        ? await post("assessmentreports", formData)
        : await (async () => {
            const exists = await checkExistingReport(authorId, id);
            return exists
              ? await put(`assessmentreports/${exists.id}`, formData)
              : await post("assessmentreports", formData);
          })();
    
      if ([200, 201].includes(responseData.statusCode)) {
        if (status === "saved") {
          toast.success("Answers saved successfully for this assessment!", {
            onClose: () => window.close()
          });
        } else {
          toast.success("Answers submitted successfully for this assessment!", {
            onClose: handleResultsRedirect
          });
        }
      } else {
        toast.error("Failed to submit answers. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting assessment answers:", error);
      toast.error("Failed to submit answers. Please try again.");
    }
  };

  const renderDetail = (detail, detailIndex) => {
    const questionId = detail.id;
    const selectedOption = selectedOptions[questionId] || [];
    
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
              .concat(detail.answer5 ? ["answer5"] : [])
              .map((answer) => (
                <label
                  className="form-check-label d-flex align-content-center"
                  key={answer}
                >
                  <input
                    type="radio"
                    value={detail[answer]}
                    name={questionId}
                    checked={selectedOption.includes(answer)}
                    className="form-check-input me-3"
                    onChange={() =>
                      handleOptionChange(
                        questionId,
                        answer,
                        detail[answer],
                        "multipleChoice"
                      )
                    }
                  />
                  <div
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(detail[answer]),
                    }}
                  ></div>
                </label>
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
                  key={answer}
                  className="form-check-label"
                  style={{ display: "flex" }}
                >
                  <input
                    type="checkbox"
                    value={detail[answer]}
                    checked={selectedOption.includes(answer)}
                    className="form-check-input me-3"
                    onChange={() =>
                      handleOptionChange(
                        questionId,
                        answer,
                        detail[answer],
                        "chooseTheCorrectAnswer"
                      )
                    }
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

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="container-fluid p-5">
        <div className="alert alert-warning">
          No questions found matching the selected criteria. Please try different selections.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Card className="p-5">
        <Row>
          <Col md={9}>
            <h3 className="mb-5">Assessment Questions</h3>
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
      
      <Row className="mt-3">
        <Col md={8}>
          {questions.map((detail, detailIndex) => (
            <Card
              key={`detail-${detailIndex}`}
              id={`question-${detailIndex}`}
              className="mt-3 p-5"
            >
              <h5 className="mb-3">Question {detailIndex + 1}</h5>
              {renderDetail(detail, detailIndex)}
            </Card>
          ))}
          
          <div className="d-flex justify-content-between mt-5">
            {quizData?.quiz_calendar?.assessmentQuiz?.type !== 'Practice' && (
              <Button
                onClick={() => submitAnswers("saved")}
                className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
              >
                Save Answers
              </Button>
            )}
            <Button
              onClick={() => submitAnswers("submitted")}
              className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
            >
              Submit Answers
            </Button>
          </div>
        </Col>
        
        <Col md={4} className="p-3">
          <div style={{ position: "sticky", top: "20px" }}>
            <Card className="p-3">
              <h5>Navigate to Questions</h5>
              <p className="mb-3">
                Answered: {Object.keys(answeredQuestions).length} / {questions.length}
              </p>
              <div className="d-flex flex-wrap">
                {questions.map((detail, detailIndex) => (
                  <div
                    className="px-3 py-2 m-1"
                    key={`question-index-${detailIndex}`}
                    onClick={() =>
                      document
                        .getElementById(`question-${detailIndex}`)
                        .scrollIntoView({ behavior: "smooth" })
                    }
                    style={{
                      cursor: "pointer",
                      color: "blue",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      backgroundColor: answeredQuestions[detail.id]
                        ? "#fff2d8"
                        : "#fff",
                      minWidth: "40px",
                      textAlign: "center"
                    }}
                  >
                    {detailIndex + 1}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </Col>
      </Row>
      
      <ToastContainer />
    </div>
  );
}

export default AssessmentWindow;