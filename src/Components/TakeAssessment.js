import DOMPurify from "dompurify";
import { Card, Row, Button, Col } from "react-bootstrap";
import { get, post,put } from "./rest";
import { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useLocation, useNavigate } from "react-router-dom";
import DashboardContent from "./DashboardContent";
import QuillEditor from "./QuillEditor";
import ViewResultModal from "./ViewResultModal";

function TakeAssessment() {
  const [questions, setQuestions] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [correctPercentage, setCorrectPercentage] = useState(0);
  const [hasFillInTheBlanks, setHasFillInTheBlanks] = useState(false);
  const [allAnswers, setAllAnswers] = useState({});
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [description, setDescription] = useState();
  const [id, setId] = useState(null);
  const [slotId, setSlotId] = useState(null);
  const [assessmentReportId, setAssessmentReportId] = useState(null);
  const [questionsCount, setQuestionsCount] = useState(null);
  const [difficultyLevel, setQuestionsDifficultyLevel] = useState(null);
  
  const [quizData, setQuizData] = useState(null);
  const [timer, setTimer] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);
  const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    // Check if we need to show the modal
    if (localStorage.getItem('showModal') === 'true') {
      
      setShowViewModal(true);
      localStorage.removeItem('showModal'); // Remove flag after showing the modal
    }
  }, []);
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    const quizslotid = searchParams.get("quiz");
    setId(id);
    setSlotId(quizslotid);
    if (id && quizslotid) {
      
      fetchQuizData(quizslotid);
    }
  }, [location.search]);

  const fetchQuizData = async (slotId) => {
    
    try {
      const response = await get(`quizcalendartimeslot/${slotId}`);
      const quizdata = response.response;
      setQuizData(quizdata);
    } catch (error) {
      console.error("Error fetching quiz data:", error);
    }
  };

  const isQuizActive = () => {
    if (!quizData || !quizData.quiz_calendar?.start_date || !quizData.quiz_calendar?.end_date) {
      return false;
    }

    const startDate = new Date(quizData.quiz_calendar?.start_date);
    const endDate = new Date(quizData.quiz_calendar?.end_date);
    const currentDate = new Date();

    return currentDate >= startDate && currentDate <= endDate;
  };

  useEffect(() => {
    if (id && slotId && isQuizActive()) {      
      
      fetchQuestions(id);
    }
  }, [quizData, id, slotId]);
  
  useEffect(() => {
    if (id && isQuizActive()) {
            
      fetchQuestions(id);
    }
  }, [quizData, id]);

  const fetchQuestions = async (id) => {
    try {
        let assessmentq = await get(`assessmentQuiz/` + id);
        let questionsCount = '';
        let assessmentQuizId = '';
        let questionsDifficultyLevel = '';

        let randmq = "";
        if (assessmentq.response.type.toLowerCase() === "random") {
            randmq = assessmentq;
            assessmentq = await get(`assessmentQuiz/` + assessmentq.response.assessmentQuiz);
        }

        //console.log('assesmentq', assessmentq, randmq)

        if (randmq != "" && randmq.response.type.toLowerCase() === "random") {
            assessmentQuizId = randmq.response.assessmentQuiz;
            questionsCount = randmq.response.questionscount; // Get the questions count
            questionsDifficultyLevel = randmq.response.difficultyLevel; // Get the questions count
            setQuestionsCount(questionsCount);
        } else {
            assessmentQuizId = id;
        }
        //console.log(assessmentQuizId)

        const response = await get(`assessment?assessmentQuiz=${assessmentQuizId}`);
      let questions = '';
      if (randmq != "" && randmq?.response?.type.toLowerCase() === "random") {
        questions = response.response.filter(qun => qun?.difficultyLevel && qun?.difficultyLevel === String(questionsDifficultyLevel));
      } else {
        questions = response.response;
      }

      
        // const questions = response.response;
        const correctAnswersData = {};

        // Randomize the questions
        const randomizedQuestions = questions.sort(() => Math.random() - 0.5);
        let selectedQuestions =''
        if (randmq != "" && randmq.response.type.toLowerCase() === "random") {
        // Slice the randomized questions to get only the specified count
         selectedQuestions = randomizedQuestions.slice(0, questionsCount);
        } else {
          selectedQuestions = randomizedQuestions;
        }
       // console.log('question111s', selectedQuestions)
      
        selectedQuestions.forEach(question => {
            if (question?.type === 'multipleChoice') {
                correctAnswersData[question?.id] = question?.correct_answer;
            } else if (question?.type === 'chooseTheCorrectAnswer') {
                correctAnswersData[question?.id] = question?.correctanswer;
            }
            setTimer(question?.assessmentQuiz.timer);
        });
        setDescription(assessmentq.response.description);
        setQuestions(selectedQuestions);
        setCorrectAnswers(correctAnswersData);
    } catch (error) {
        console.error("Error fetching questions:", error);
    }
};

const handleCloseViewModal = () => setShowViewModal(false);

  const capitalizeFirstLetter = (str) => {
    if (typeof str !== 'string' || str.length === 0) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleOptionChange = (questionId, key, value, questionType) => {
    setSelectedOptions(prev => {
      const currentOptions = prev[questionId] || [];

      let newOptions;
      if (questionType === 'multipleChoice') {
      // For multipleChoice, only keep the latest selected option
      newOptions = [key];
    } else if (questionType === 'chooseTheCorrectAnswer') {
      // For chooseTheCorrectAnswer, allow multiple selected options
      newOptions = currentOptions.includes(key)
        ? currentOptions.filter(option => option !== key)
        : [...currentOptions, key];
    } else if (questionType === 'fillInTheBlanks') {
      // For fillInTheBlanks, just store the input value
      newOptions = [value];
    }

      return {
        ...prev,
        [questionId]: newOptions
      };
    });

    setAnsweredQuestions(prev => ({
      ...prev,
      [questionId]: true
    }));
  };
  const checkExistingReport = async (userId, assessmentId) => {
    try {
      // Fetch all assessment reports
      const response = await get(`assessmentreports`);
  
      // Filter the reports based on userId and assessmentId
      const filteredReports = response.response.filter(report => report.user.id === userId && report.assessment.id === assessmentId);
      setAssessmentReportId(filteredReports[0].id);
      // Return the first matching report if exists, otherwise return null
      return filteredReports.length > 0 ? filteredReports[0] : null;
      
    } catch (error) {
      console.error("Error checking existing report:", error);
      return null;
    }
  };
  
  const submitAnswers = async (status = 'submitted') => {
    let allAnswersArray = [];
    let totalQuestions = 0;
    let correctAnswersCount = 0;
    let hasFillInTheBlanks = false;

    //console.log('questions',questions)
    questions.forEach(question => {
      const questionId = question?.id;
      const selectedOption = selectedOptions[questionId] || [];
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

    setAllAnswers(allAnswersArray);
    setHasFillInTheBlanks(hasFillInTheBlanks);

    if (!hasFillInTheBlanks) {
      const percentage = (correctAnswersCount / totalQuestions) * 100;
      setCorrectPercentage(percentage);
    }

    const authorId = localStorage.getItem("authorid");
    const organizationId = localStorage.getItem("organizationid");

    const formData = {
      user: authorId,
      organization: organizationId,
      assessment: id,
      answers: allAnswersArray,
      correctPercentage: hasFillInTheBlanks ? null : correctPercentage,
      submissionStatus: status,
      slotId:slotId,
      createdBy: authorId,
      academicYear: localStorage.getItem("academicYear"),
      timeleft: timeLeft
    };
    // const searchParams = new URLSearchParams(location.search);
    // const retake = searchParams.get('retake');
    try {
      const exists = await checkExistingReport(authorId, id);
      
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
                
                const orgAdmins = roletype === 'student'
                  ? response.response.filter(result =>  result.user && result.user.id === authorid && result.assessment && result.assessment.id === id)
                  : response.response.filter(result => result.organization && result.organization.id === organizationid);
                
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
                
                const orgAdmins = roletype === 'student'
                  ? response.response.filter(result =>  result.user && result.user.id === authorid && result.assessment && result.assessment.id === id)
                  : response.response.filter(result => result.organization && result.organization.id === organizationid);
                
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

  useEffect(() => {
    if (timeLeft === 0) {
      submitAnswers('submitted');
    }
  }, [timeLeft]);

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

  const renderDetail = (detail, detailIndex) => {
    const questionId = detail.id;
    const selectedOption = selectedOptions[questionId] || [];
    const totalQuestions = selectedOption.length;
    const answeredCount = Object.keys(answeredQuestions[questionId.id] || {}).length;
    switch (detail.type) {
      case 'multipleChoice':
        return (
          <div>
           <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail.question) }}></div>
{['answer1', 'answer2', 'answer3', 'answer4']
  .concat(detail.answer5 ? ['answer5'] : [])
  .map(answer => (
    <label className="form-check-label d-flex align-content-center" key={answer}>
      <input
        type="radio"
        value={detail[answer]}
        name={questionId}
        checked={selectedOption.includes(answer)}
        className="form-check-input me-3"
        onChange={() => handleOptionChange(questionId, answer, detail[answer], 'multipleChoice')}
      />
      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail[answer]) }}></div>
    </label>
  ))}
</div>

        );
      case 'chooseTheCorrectAnswer':
        return (
          <div>
          <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail.question) }}></div>
          {['answer1', 'answer2', 'answer3', 'answer4']
            .concat(detail.answer5 ? ['answer5'] : [])
            .map(answer => (
              <div key={answer} className="form-check-label" style={{ display: 'flex' }}>
                <input
                  type="checkbox"
                  value={detail[answer]}
                  checked={selectedOption.includes(answer)}
                  className="form-check-input me-3"
                  onChange={() => handleOptionChange(questionId, answer, detail[answer], 'chooseTheCorrectAnswer')}
                />
                <label dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail[answer]) }}></label>
              </div>
            ))}
        </div>
        
        );
      case 'fillInTheBlanks':
        return (
          <div>
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(detail.question) }}></div>
            <p className="mt-4">
              Answer:{' '}
              <span>
              <QuillEditor
                          value={selectedOption[0]}
                          onChange={(content) =>
                            handleOptionChange(questionId, content, content, 'fillInTheBlanks')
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
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <DashboardContent pageTitle="Assessment">
      {!quizStarted && isQuizActive() && (
        <Card className="p-5">
        <div dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(description),
                }}
        ></div>
        <div className="text-center mt-5">
          <Button onClick={startQuiz} className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Start Quiz</Button>
        </div>
        </Card>
      )}

      {quizStarted && isQuizActive() && questions.length > 0 && (
        <>
        <Card className="mt-5 p-5">
        <Row className="align-items-center">
          <Col md={9}>
            <h3>
              {/* {assessmentsData.title} - {assessmentsData.course && assessmentsData.course.course_title} */}

            </h3>
            <h3 className="mb-5">Assessment Questions</h3>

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
         
        
        <hr className="mb-5"></hr>
            {questions.map((detail, detailIndex) => (
              <Card
                key={`detail-${detailIndex}`}
                id={`question-${detailIndex}`}
                className="mt-3 p-5"
              >
                {renderDetail(detail, detailIndex)}
              </Card>
            ))}
            <div className="d-flex justify-content-between">
              <Button onClick={() => submitAnswers('saved')} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Save Answers</Button>
              <Button onClick={() => submitAnswers('submitted')} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Submit Answers</Button>
            </div>
          </Col>
          <Col md={4} className="p-3 sticky-column">
            <h3>Navigate to Questions</h3>
            <p>Answered Questions: {Object.keys(answeredQuestions).length} / {questions.length}</p> {/* Display answered and total questions count */}

            <div className="d-flex flex-column">
              {questions.map((detail, detailIndex) => (
                <div
                  className="px-3 py-2 m-1"
                  key={`question-index-${detailIndex}`}
                  onClick={() => document.getElementById(`question-${detailIndex}`).scrollIntoView({ behavior: 'smooth' })}
                  style={{
                    cursor: 'pointer',
                    color: 'blue',
                    border: '1px solid #ccc',
                    backgroundColor: answeredQuestions[detail.id] ? '#fff2d8' : '#fff'
                  }}
                >
                  {detailIndex + 1}
                </div>
              ))}
            </div>
          </Col>
          {/* {hasFillInTheBlanks ? (
            <p>Some questions require manual grading. Please wait for the result.</p>
          ) : (
            correctPercentage > 0 && (
              <p>Your score: {correctPercentage.toFixed(2)}%</p>
            )
          )} */}
          <ToastContainer />
          <ViewResultModal
        show={showViewModal}
        handleClose={handleCloseViewModal}
        OrgAdmin={currentOrgAdmin}
      />
        </Row>
        </>
      )}

      {!quizStarted && !isQuizActive() && (
        <div className="mt-5 text-center">
          <h3>Quiz is not active</h3>
          <p>The quiz is not currently available for assessment.</p>
          {quizData && quizData.start_date && (
            <p>Start Date: {new Date(quizData.start_date).toLocaleDateString()}</p>
          )}
          {quizData && quizData.end_date && (
            <p>End Date: {new Date(quizData.end_date).toLocaleDateString()}</p>
          )}
        </div>
      )}
    </DashboardContent>
  );
}

export default TakeAssessment;