// import DOMPurify from "dompurify";
// import { Card, Row, Button, Col, Form } from "react-bootstrap";
// import { get, post, put } from "./rest";
// import { useEffect, useState, useRef } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { useLocation, useNavigate } from "react-router-dom";
// import DashboardContent from "./DashboardContent";
// import QuillEditor from "./QuillEditor";
// import ViewResultModal from "./ViewResultModal";
// import Select from "react-select";

// function StudentPracticeQuiz() {
//   const [questions, setQuestions] = useState([]);
//   const [selectedOptions, setSelectedOptions] = useState({});
//   const [correctAnswers, setCorrectAnswers] = useState({});
//   const [correctPercentage, setCorrectPercentage] = useState(0);
//   const [hasFillInTheBlanks, setHasFillInTheBlanks] = useState(false);
//   const [allAnswers, setAllAnswers] = useState({});
//   const [answeredQuestions, setAnsweredQuestions] = useState({});
//   const [description, setDescription] = useState();
//   const [id, setId] = useState(null);
//   const [slotId, setSlotId] = useState(null);
//   const [assessmentReportId, setAssessmentReportId] = useState(null);
//   const [questionsCount, setQuestionsCount] = useState(null);
//   const [difficultyLevel, setQuestionsDifficultyLevel] = useState(null);

//   const [quizData, setQuizData] = useState(null);
//   const [timer, setTimer] = useState(null);
//   const [quizStarted, setQuizStarted] = useState(false);
//   const [timeLeft, setTimeLeft] = useState(null);
//   const timerRef = useRef(null);
//   const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
//   const [showViewModal, setShowViewModal] = useState(false);
//   const [subject, setSubject] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [subtopics, setSubtopics] = useState([]);
//   const [selectedTopic, setSelectedTopic] = useState("");
//   const [selectedSubtopic, setSelectedSubtopic] = useState("");
//   const [selectedDifficulty, setSelectedDifficulty] = useState("");
//   const [questionCount, setQuestionCount] = useState(10); // Default value
//   const [selectedTimer, setSelectedTimer] = useState(30); // Default 30 minutes
//   const [attemptsRemaining, setAttemptsRemaining] = useState(30);
//   const navigate = useNavigate();
//   const location = useLocation();

//   useEffect(() => {
//     const fetchAttempts = async () => {
//       if (quizData?.quiz_calendar?.assessmentQuiz.type?.toLowerCase() === 'practice') {
//         return;
//       }
  
//       const authorId = localStorage.getItem("authorid");
//       if (authorId && id) {
//         const response = await get(`assessmentreports`);
//         const userAttempts = response.response.filter(
//           report => report.user?.id === authorId && 
//                    report.assessment?.id === id &&
//                    report.submissionStatus === "submitted"
//         ).length;
        
//         const remaining = Math.max(0, 10 - userAttempts);
//         setAttemptsRemaining(remaining);
//       }
//     };
  
//     fetchAttempts();
//   }, [id, quizData]);
  
  

//   useEffect(() => {
//     // Check if we need to show the modal
//     if (localStorage.getItem("showModal") === "true") {
//       setShowViewModal(true);
//       localStorage.removeItem("showModal"); // Remove flag after showing the modal
//     }
//   }, []);
//   useEffect(() => {
//     const searchParams = new URLSearchParams(location.search);
//     const id = searchParams.get("id");
//     const quizslotid = searchParams.get("quiz");
//     setId(id);
//     setSlotId(quizslotid);
//     if (id && quizslotid) {
//       fetchQuizData(quizslotid);
//     }
//   }, [location.search]);

//   const fetchQuizData = async (slotId) => {
//     try {
//       const response = await get(`quizcalendartimeslot/${slotId}`);
//       const quizdata = response.response;
//       const assessmentQuiz = quizdata?.quiz_calendar?.assessmentQuiz;

//       setQuizData(quizdata);

//       if (assessmentQuiz) {
//         const {
//           pq_subject,
//           pq_topic,
//           pq_subtopic,
//           difficultyLevel,
//           questionscount,
//           timer,
//         } = assessmentQuiz;

//         if (pq_subject) {
//           setSubject(pq_subject);
//           await fetchTopics(pq_subject);
//         }

//         if (pq_topic) {
//           setSelectedTopic(pq_topic);
//           await fetchSubTopics(pq_topic);
//         }
//         if (setSelectedSubtopic) {
//           setSelectedSubtopic(pq_subtopic);
//         }
//         if (difficultyLevel) {
//           setSelectedDifficulty(difficultyLevel);
//         }

//         if (questionscount) {
//           setQuestionCount(questionscount);
//         }

//         if (timer) {
//           setSelectedTimer(timer);
//         }
//       }
//     } catch (error) {
//       console.error("Error fetching quiz data:", error);
//     }
//   };

//   const fetchTopics = async (subjectId) => {
//     try {
//       const response = await get(`pqtopic`);
//       const topics = response.response
//         .filter((topic) => topic.pq_subject?.id === subjectId)
//         .map((topic) => ({
//           value: topic.id,
//           label: topic.title,
//         }));
//       setTopics([{ value: null, label: "Select Topic" }, ...topics]);
//     } catch (error) {
//       console.error("Error fetching topics:", error);
//     }
//   };
//   const fetchSubTopics = async (Topic) => {
//     try {
//       const response = await get(`pqsubtopic`);
//       const topics = response.response
//         .filter((topic) => topic.pq_topic?.id === Topic)
//         .map((topic) => ({
//           value: topic.id,
//           label: topic.title,
//         }));
//       setSubtopics([{ value: null, label: "Select Sub Topic" }, ...topics]);
//     } catch (error) {
//       console.error("Error fetching topics:", error);
//     }
//   };
//   const handleTopicChange = (topicValue) => {
//     setSelectedTopic(topicValue);
//     fetchSubTopics(topicValue);
//   };

//   const handleSubTopicChange = (subtopicValue) => {
//     setSelectedSubtopic(subtopicValue);
//   };

//   const difficultyOptions = [
//     { value: null, label: "Select Difficulty Level" },
//     ...Array.from({ length: 11 }, (_, level) => ({
//       value: level,
//       label: level.toString(),
//     })),
//   ];
//   const isQuizActive = () => {
//     if (
//       !quizData ||
//       !quizData.quiz_calendar?.start_date ||
//       !quizData.quiz_calendar?.end_date
//     ) {
//       return false;
//     }

//     const startDate = new Date(quizData.quiz_calendar?.start_date);
//     const endDate = new Date(quizData.quiz_calendar?.end_date);
//     const currentDate = new Date();

//     return currentDate >= startDate && currentDate <= endDate;
//   };

//   useEffect(() => {
//     if (id && slotId && isQuizActive() && quizStarted) {
//       fetchQuestions(id);
//     }
//   }, [quizData, id, slotId, quizStarted]);

//   const fetchQuestions = async (id) => {
//     debugger
//     try {
//       const assessmentq = await get(`assessmentQuiz/` + id);
//       let questionsCount = "";
//       let assessmentQuizId = "";
//       let questionsDifficultyLevel = "";
//       let subject = "";
//       let topic = "";
//       let subtopic = "";
//       if (assessmentq.response.type === "random") {
//         assessmentQuizId = assessmentq.response.assessmentQuiz;
//         questionsCount = assessmentq.response.questionscount; // Get the questions count
//         questionsDifficultyLevel = assessmentq.response.difficultyLevel; // Get the questions count
//         setQuestionsCount(questionsCount);
//       } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
//         subject = assessmentq.response.pq_subject;
//         topic = assessmentq.response.pq_topic || selectedTopic;
//         subtopic = assessmentq.response.pq_subtopic || selectedSubtopic;
//         questionsCount = assessmentq.response.questionscount || questionCount; // Get the questions count
//         questionsDifficultyLevel =
//           assessmentq.response.difficultyLevel || selectedDifficulty; // Get the questions count
//         setQuestionsCount(questionsCount);
//       } else {
//         assessmentQuizId = id;
//       }

//       let questions = "";
//       if (assessmentq.response.type === "random") {
//         questions = await get(`assessment?assessmentQuiz=${assessmentQuizId}`);
//       } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
//         questions = await get(`assessment`);
//         const question = questions.response.filter((question) => {
//           const isSubjectMatch = question.pq_subject === subject;
//           const isTopicMatch = !topic || question.pq_topic === topic; // Check topic only if given
//           const isSubtopicMatch = !subtopic || question.pq_subtopic === subtopic; // Check subtopic only if given
//           const isDifficultyLevelMatch =
//             String(question.difficultyLevel) === String(questionsDifficultyLevel);
        
//           return (
//             isSubjectMatch && isTopicMatch && isSubtopicMatch && isDifficultyLevelMatch
//           );
//         });
//         questions = question;
        
//         // Add debugging logs
//         console.log("Filtering criteria:", {
//           subject,
//           topic,
//           subtopic,
//           difficultyLevel: questionsDifficultyLevel,
//         });
//         console.log("Filtered questions:", question);
//       } else {
//         questions = await get(`assessment?assessmentQuiz=${assessmentQuizId}`);
//       }

//       // const questions = response.response;
//       const correctAnswersData = {};

//       // Randomize the questions
//       const randomizedQuestions = questions.sort(() => Math.random() - 0.5);
//       let selectedQuestions = "";

//       if (assessmentq.response.type === "random") {
//         // Slice the randomized questions to get only the specified count
//         selectedQuestions = randomizedQuestions.slice(0, questionsCount);
//       } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
//         selectedQuestions = randomizedQuestions.slice(0, questionsCount);
//       } else {
//         selectedQuestions = randomizedQuestions;
//       }
//       selectedQuestions.forEach((question) => {
//         if (question?.type === "multipleChoice") {
//           correctAnswersData[question?.id] = question?.correct_answer;
//         } else if (question?.type === "chooseTheCorrectAnswer") {
//           correctAnswersData[question?.id] = question?.correctanswer;
//         }
//         debugger;
//         setTimer(
//           question?.assessmentQuiz?.timer
//             ? question?.assessmentQuiz?.timer
//             : selectedTimer
//         );
//       });
//       setDescription(assessmentq.response.description);
//       setQuestions(selectedQuestions);
//       setCorrectAnswers(correctAnswersData);
//     } catch (error) {
//       console.error("Error fetching questions:", error);
//     }
//   };

//   const handleCloseViewModal = () => setShowViewModal(false);

//   const capitalizeFirstLetter = (str) => {
//     if (typeof str !== "string" || str.length === 0) return "";
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   const handleOptionChange = (questionId, key, value, questionType) => {
//     setSelectedOptions((prev) => {
//       const currentOptions = prev[questionId] || [];

//       let newOptions;
//       if (questionType === "multipleChoice") {
//         // For multipleChoice, only keep the latest selected option
//         newOptions = [key];
//       } else if (questionType === "chooseTheCorrectAnswer") {
//         // For chooseTheCorrectAnswer, allow multiple selected options
//         newOptions = currentOptions.includes(key)
//           ? currentOptions.filter((option) => option !== key)
//           : [...currentOptions, key];
//       } else if (questionType === "fillInTheBlanks") {
//         // For fillInTheBlanks, just store the input value
//         newOptions = [value];
//       }

//       return {
//         ...prev,
//         [questionId]: newOptions,
//       };
//     });

//     setAnsweredQuestions((prev) => ({
//       ...prev,
//       [questionId]: true,
//     }));
//   };
//   const checkExistingReport = async (userId, assessmentId) => {
//     try {
//       // Fetch all assessment reports
//       const response = await get(`assessmentreports`);

//       // Filter the reports based on userId and assessmentId
//       const filteredReports = response.response.filter(
//         (report) =>
//           ((report.updatedBy?.id === userId || (!report.updatedBy && report.createdBy?.id === userId))) &&          
//           report.assessment?.id === assessmentId
//       );
//       setAssessmentReportId(filteredReports[0].id);
//       // Return the first matching report if exists, otherwise return null
//       return filteredReports.length > 0 ? filteredReports[0] : null;
//     } catch (error) {
//       console.error("Error checking existing report:", error);
//       return null;
//     }
//   };
//   // const checkAttemptCount = async () => {
//   //   const authorId = localStorage.getItem("authorid");
//   //   try {
//   //     const response = await get("assessmentreports");
//   //     const attempts = response.response.filter(
//   //       (report) => report.assessment?.id === id && report.user?.id === authorId
//   //     );
//   //     return attempts.length;
//   //   } catch (error) {
//   //     console.error("Error fetching attempt count:", error);
//   //     return 0;
//   //   }
//   // };
//   const checkAttemptCount = async (authorId, assessmentId) => {
//     try {
//       const response = await get(`assessmentreports`);
//       const existingReport = response.response.find(
//         report => 
//           report.user?.id === authorId && 
//           report.assessment?.id === assessmentId
//       );
//       return existingReport?.attempts || 0; // Return the actual attempts count from the report
//     } catch (error) {
//       console.error("Error checking attempt count:", error);
//       return 0;
//     }
//   };
  
//   const submitAnswers = async (status = "submitted") => {
//     let allAnswersArray = [];
//     let totalQuestions = 0;
//     let correctAnswersCount = 0;
//     let hasFillInTheBlanks = false;

//     questions.forEach((question) => {
//       const questionId = question?.id;
//       const selectedOption = selectedOptions[questionId] || [];
//       const correctAnswer = correctAnswers[questionId];
//       let isCorrect = false;

//       if (question?.type === "chooseTheCorrectAnswer") {
//         if (Array.isArray(correctAnswer)) {
//           isCorrect =
//             selectedOption
//               .map((opt) => capitalizeFirstLetter(opt))
//               .sort()
//               .toString() ===
//             correctAnswer
//               .map((ans) => capitalizeFirstLetter(ans))
//               .sort()
//               .toString();
//         } else {
//           isCorrect =
//             capitalizeFirstLetter(selectedOption[0]) ===
//             capitalizeFirstLetter(correctAnswer);
//         }
//       } else if (question?.type === "multipleChoice") {
//         isCorrect =
//           capitalizeFirstLetter(selectedOption[0]) ===
//           capitalizeFirstLetter(correctAnswer);
//       } else if (question?.type === "fillInTheBlanks") {
//         hasFillInTheBlanks = true;
//       }

//       if (question?.type !== "fillInTheBlanks") {
//         totalQuestions++;
//         if (isCorrect) {
//           correctAnswersCount++;
//         }
//       }

//       allAnswersArray.push({
//         questionId,
//         questionTitle: question?.question,
//         selectedOption,
//         questionType: question?.type,
//         correctAnswer: correctAnswer,
//         explanation: question?.explanation,
//         isCorrect: question?.type === "fillInTheBlanks" ? null : isCorrect,
//       });
//     });

//     setAllAnswers(allAnswersArray);
//     setHasFillInTheBlanks(hasFillInTheBlanks);

//     if (!hasFillInTheBlanks) {
//       const percentage = (correctAnswersCount / totalQuestions) * 100;
//       debugger;
//       setCorrectPercentage(percentage);
//     }

//     const authorId = localStorage.getItem("authorid");
//     const organizationId = localStorage.getItem("organizationid");
 
//     // Get current attempt number from existing report
//     const exists = await checkExistingReport(authorId, id);
//     const currentAttempts = exists?.attempts || 0;
//     const newAttemptCount = currentAttempts + 1;

//     const formData = {
//       user: authorId,
//       organization: organizationId,
//       assessment: id,
//       answers: allAnswersArray,
//       correctPercentage: (correctAnswersCount / totalQuestions) * 100,
//       submissionStatus: status,
//       slotId: slotId,
//       createdBy: authorId,
//       attempts: currentAttempts + 1
//     };
//     // const searchParams = new URLSearchParams(location.search);
//     // const retake = searchParams.get('retake');
//     const handleResultsRedirect = async () => {
//       const organizationid = localStorage.getItem("organizationid");
//       const roletype = localStorage.getItem("roletype");
//       const authorid = localStorage.getItem("authorid");
    
//       try {
//         const response = await get("assessmentreports");
//         const orgAdmins = roletype === "student"
//           ? response.response.filter(result => 
//               result.user?.id === authorid && 
//               result.assessment?.id === id)
//           : response.response.filter(result => 
//               result.organization?.id === organizationid);
    
//         setCurrentOrgAdmin(orgAdmins[0]);
//         const url = `/results?showModal=true&orgAdminId=${orgAdmins[0].id}`;
//         window.open(url, "_blank");
//         setTimeout(() => window.location.reload(), 500);
//       } catch (error) {
//         console.error("Error fetching Results:", error);
//       }
//     };
    
//     const handleSubmissionResponse = (responseData, status) => {
//       if ([200, 201].includes(responseData.statusCode)) {
//         if (status === "saved") {
//           toast.success("Answers saved successfully for this assessment!", {
//             onClose: () => window.location.href = "/assignedquiz"
//           });
//         } else {
//           toast.success("Answers submitted successfully for this assessment!", {
//             onClose: handleResultsRedirect
//           });
//         }
//       } else {
//         toast.error("Failed to submit answers. Please try again.");
//       }
//     };
    
//     try {
//       const responseData = quizData?.quiz_calendar?.assessmentQuiz.type?.toLowerCase() === 'practice'
//         ? await post("assessmentreports", formData)
//         : await (async () => {
//             const exists = await checkExistingReport(authorId, id);
//             return exists
//               ? await put(`assessmentreports/${exists.id}`, formData)
//               : await post("assessmentreports", formData);
//           })();
    
//       handleSubmissionResponse(responseData, status);
//     } catch (error) {
//       console.error("Error submitting assessment answers:", error);
//       toast.error("Failed to submit answers. Please try again.");
//     }
    
//   };

//   useEffect(() => {
//     if (timeLeft === 0) {
//       submitAnswers("submitted");
//     }
//   }, [timeLeft]);

//   const startQuiz = async () => {
//     const authorId = localStorage.getItem("authorid");
//     const currentAttempts = await checkAttemptCount(authorId, id);
  
//     if (currentAttempts >= 10) {
//       toast.error("You have reached the maximum limit of 10 attempts for this quiz!");
//       return;
//     }
  
//     if (!selectedDifficulty || !questionCount) {
//       toast.error("Please select all required fields");
//       return;
//     }
  
//     await post("globalevents", {
//       name: `Assessment Started`,
//       type: "assessmentevent",
//       createdAt: new Date(),
//       organization: localStorage.getItem("organizationid"),
//       user: localStorage.getItem("authorid"),
//       index: id,
//       topic: selectedTopic,
//       subtopic: selectedSubtopic,
//       difficulty: selectedDifficulty,
//       questionCount: questionCount,
//     });
  
//     setQuestionsCount(questionCount);
//     setQuestionsDifficultyLevel(selectedDifficulty);
//     setTimer(selectedTimer);
//     setQuizStarted(true);
//     setTimeLeft(selectedTimer * 60);
  
//     timerRef.current = setInterval(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 0) {
//           clearInterval(timerRef.current);
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//   };
  

//   const renderDetail = (detail, detailIndex) => {
//     const questionId = detail.id;
//     const selectedOption = selectedOptions[questionId] || [];
//     const totalQuestions = selectedOption.length;
//     const answeredCount = Object.keys(
//       answeredQuestions[questionId.id] || {}
//     ).length;
//     switch (detail.type) {
//       case "multipleChoice":
//         return (
//           <div>
//             <div
//               dangerouslySetInnerHTML={{
//                 __html: DOMPurify.sanitize(detail.question),
//               }}
//             ></div>
//             {["answer1", "answer2", "answer3", "answer4"]
//               .concat(detail.answer5 ? ["answer5"] : [])
//               .map((answer) => (
//                 <label
//                   className="form-check-label d-flex align-content-center"
//                   key={answer}
//                 >
//                   <input
//                     type="radio"
//                     value={detail[answer]}
//                     name={questionId}
//                     checked={selectedOption.includes(answer)}
//                     className="form-check-input me-3"
//                     onChange={() =>
//                       handleOptionChange(
//                         questionId,
//                         answer,
//                         detail[answer],
//                         "multipleChoice"
//                       )
//                     }
//                   />
//                   <div
//                     dangerouslySetInnerHTML={{
//                       __html: DOMPurify.sanitize(detail[answer]),
//                     }}
//                   ></div>
//                 </label>
//               ))}
//           </div>
//         );
//       case "chooseTheCorrectAnswer":
//         return (
//           <div>
//             <div
//               dangerouslySetInnerHTML={{
//                 __html: DOMPurify.sanitize(detail.question),
//               }}
//             ></div>
//             {["answer1", "answer2", "answer3", "answer4"]
//               .concat(detail.answer5 ? ["answer5"] : [])
//               .map((answer) => (
//                 <div
//                   key={answer}
//                   className="form-check-label"
//                   style={{ display: "flex" }}
//                 >
//                   <input
//                     type="checkbox"
//                     value={detail[answer]}
//                     checked={selectedOption.includes(answer)}
//                     className="form-check-input me-3"
//                     onChange={() =>
//                       handleOptionChange(
//                         questionId,
//                         answer,
//                         detail[answer],
//                         "chooseTheCorrectAnswer"
//                       )
//                     }
//                   />
//                   <label
//                     dangerouslySetInnerHTML={{
//                       __html: DOMPurify.sanitize(detail[answer]),
//                     }}
//                   ></label>
//                 </div>
//               ))}
//           </div>
//         );
//       case "fillInTheBlanks":
//         return (
//           <div>
//             <div
//               dangerouslySetInnerHTML={{
//                 __html: DOMPurify.sanitize(detail.question),
//               }}
//             ></div>
//             <p className="mt-4">
//               Answer:{" "}
//               <span>
//                 <QuillEditor
//                   value={selectedOption[0]}
//                   onChange={(content) =>
//                     handleOptionChange(
//                       questionId,
//                       content,
//                       content,
//                       "fillInTheBlanks"
//                     )
//                   }
//                 />
//               </span>
//             </p>
//           </div>
//         );
//       default:
//         return <p>{detail.question}</p>;
//     }
//   };

//   const formatTime = (seconds) => {
//     const minutes = Math.floor(seconds / 60);
//     const remainingSeconds = seconds % 60;
//     return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
//       .toString()
//       .padStart(2, "0")}`;
//   };

//   return (
//     <DashboardContent pageTitle="Assessment">
//       {!quizStarted && isQuizActive() && (
//         <Card className="p-5">
//           <div className="mb-3">
//             <strong>Attempts Remaining: {attemptsRemaining}</strong>
//           </div>
//           {/* Rest of your form */}
//         </Card>
//       )}

//       {!quizStarted && isQuizActive() && (
//         <Card className="p-5">
//           <Form>
//             <Row>
//               {!quizData?.quiz_calendar?.assessmentQuiz?.pq_topic && (
//                 <Col md={4}>
//                   <Form.Group className="mb-3">
//                     <Form.Label>Select Topic</Form.Label>
//                     <Select
//                       value={topics.find(
//                         (option) => option.value === selectedTopic
//                       )}
//                       options={topics}
//                       placeholder="Select Topic"
//                       onChange={(selected) => handleTopicChange(selected.value)}
//                       className="basic-select"
//                       classNamePrefix="select"
//                     />
//                   </Form.Group>
//                 </Col>
//               )}
//               {!quizData?.quiz_calendar?.assessmentQuiz?.pq_subtopic && (
//                 <Col md={4}>
//                   <Form.Group className="mb-3">
//                     <Form.Label>Select Subtopic</Form.Label>
//                     <Select
//                       value={subtopics.find(
//                         (option) => option.value === selectedSubtopic
//                       )}
//                       options={subtopics}
//                       placeholder="Select Subtopic"
//                       onChange={(selected) =>
//                         handleSubTopicChange(selected.value)
//                       }
//                       className="basic-select"
//                       classNamePrefix="select"
//                     />
//                   </Form.Group>
//                 </Col>
//               )}
//             </Row>
//             <Row>
//               {!quizData?.quiz_calendar?.assessmentQuiz?.difficultyLevel && (
//                 <Col md={4} className="form-group">
//                   <Form.Group className="mb-3">
//                     <Form.Label>Difficulty Level</Form.Label>
//                     <Select
//                       value={difficultyOptions.find(
//                         (option) => option.value === selectedDifficulty
//                       )}
//                       options={difficultyOptions}
//                       placeholder="Select Difficulty Level"
//                       onChange={(selected) =>
//                         setSelectedDifficulty(selected.value)
//                       }
//                       className="basic-select"
//                       classNamePrefix="select"
//                     />
//                   </Form.Group>
//                 </Col>
//               )}
//               {!quizData?.quiz_calendar?.assessmentQuiz?.questionscount && (
//                 <Col md={4} className="form-group">
//                   <Form.Group className="mb-3">
//                     <Form.Label>Number of Questions(Max: 30)</Form.Label>
//                     <Form.Control
//                       type="number"
//                       min="1"
//                       max="30"
//                       value={questionCount}
//                       onChange={(e) => {
//                         // Allow any valid number between 1-30
//                         const value = e.target.value
//                           ? parseInt(e.target.value)
//                           : "";
//                         setQuestionCount(value);
//                       }}
//                       onBlur={(e) => {
//                         // Validate final value on blur
//                         const value = parseInt(e.target.value);
//                         if (value < 1) setQuestionCount(1);
//                         if (value > 30) setQuestionCount(30);
//                       }}
//                     />
//                   </Form.Group>
//                 </Col>
//               )}
//             </Row>
//             <Row>
//               {!quizData?.quiz_calendar?.assessmentQuiz?.timer && (
//                 <Col md={4} className="form-group">
//                   <Form.Group className="mb-3">
//                     <Form.Label>Quiz Duration (minutes)</Form.Label>
//                     <Form.Control
//                       type="number"
//                       min="5"
//                       max="180"
//                       value={selectedTimer}
//                       onChange={(e) =>
//                         setSelectedTimer(parseInt(e.target.value))
//                       }
//                     />
//                   </Form.Group>
//                 </Col>
//               )}
//             </Row>
//             <Row>
//               <div className="mt-5">
//                 <Button
//                   onClick={startQuiz}
//                   className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
//                   // disabled={
//                   //   !selectedTopic ||
//                   //   !selectedSubtopic ||
//                   //   !selectedDifficulty ||
//                   //   !questionCount
//                   // }
//                 >
//                   Start Quiz
//                 </Button>
//               </div>
//             </Row>
//           </Form>
//         </Card>
//       )}

//       {quizStarted && isQuizActive() && questions.length > 0 && (
//         <>
//           <Card className="mt-5 p-5">
//             <Row className="">
//               <Col md={9}>
//                 <h3>
//                   {/* {assessmentsData.title} - {assessmentsData.course && assessmentsData.course.course_title} */}
//                 </h3>
//                 <h3 className="mb-5">Assessment Questions</h3>

//                 {/* <p>Description:</p> */}
//                 {/* <div
//               dangerouslySetInnerHTML={{
//                 __html: DOMPurify.sanitize(assessment.description),
//               }}
//             ></div> */}
//               </Col>
//               <Col md={3}>
//                 {timeLeft ? (
//                   <h2
//                     style={{
//                       color: "red",
//                       fontSize: "24px",
//                       textAlign: "right",
//                     }}
//                   >
//                     {" "}
//                     {formatTime(timeLeft)}
//                   </h2>
//                 ) : (
//                   "Time is completed. Form Submitted."
//                 )}
//               </Col>
//             </Row>
//           </Card>
//           <Row>
//             <Col md={8}>
//               <hr className="mb-5"></hr>
//               {questions.map((detail, detailIndex) => (
//                 <Card
//                   key={`detail-${detailIndex}`}
//                   id={`question-${detailIndex}`}
//                   className="mt-3 p-5"
//                 >
//                   {renderDetail(detail, detailIndex)}
//                 </Card>
//               ))}
//               <div className="d-flex justify-content-between">
//               {quizData?.quiz_calendar?.assessmentQuiz.type !== 'Practice' &&  <Button
//                   onClick={() => submitAnswers("saved")}
//                   className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
//                 >
//                   Save Answers
//                 </Button>
//                 }
//                 <Button
//                   onClick={() => submitAnswers("submitted")}
//                   className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
//                 >
//                   Submit Answers
//                 </Button>
//               </div>
//             </Col>
//             <Col md={4} className="p-3 sticky-column">
//               <h3>Navigate to Questions</h3>
//               <p>
//                 Answered Questions: {Object.keys(answeredQuestions).length} /{" "}
//                 {questions.length}
//               </p>{" "}
//               {/* Display answered and total questions count */}
//               <div className="d-flex flex-column">
//                 {questions.map((detail, detailIndex) => (
//                   <div
//                     className="px-3 py-2 m-1"
//                     key={`question-index-${detailIndex}`}
//                     onClick={() =>
//                       document
//                         .getElementById(`question-${detailIndex}`)
//                         .scrollIntoView({ behavior: "smooth" })
//                     }
//                     style={{
//                       cursor: "pointer",
//                       color: "blue",
//                       border: "1px solid #ccc",
//                       backgroundColor: answeredQuestions[detail.id]
//                         ? "#fff2d8"
//                         : "#fff",
//                     }}
//                   >
//                     {detailIndex + 1}
//                   </div>
//                 ))}
//               </div>
//             </Col>
//             {/* {hasFillInTheBlanks ? (
//             <p>Some questions require manual grading. Please wait for the result.</p>
//           ) : (
//             correctPercentage > 0 && (
//               <p>Your score: {correctPercentage.toFixed(2)}%</p>
//             )
//           )} */}
//             <ToastContainer />
//             <ViewResultModal
//               show={showViewModal}
//               handleClose={handleCloseViewModal}
//               OrgAdmin={currentOrgAdmin}
//             />
//           </Row>
//         </>
//       )}

//       {!quizStarted && !isQuizActive() && (
//         <div className="mt-5 text-center">
//           <h3>Quiz is not active</h3>
//           <p>The quiz is not currently available for assessment.</p>
//           {quizData && quizData.start_date && (
//             <p>
//               Start Date: {new Date(quizData.start_date).toLocaleDateString()}
//             </p>
//           )}
//           {quizData && quizData.end_date && (
//             <p>End Date: {new Date(quizData.end_date).toLocaleDateString()}</p>
//           )}
//         </div>
//       )}
//     </DashboardContent>
//   );
// }

// export default StudentPracticeQuiz;

import DOMPurify from "dompurify";
import { Card, Row, Button, Col, Form } from "react-bootstrap";
import { get, post, put } from "./rest";
import { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardContent from "./DashboardContent";
import QuillEditor from "./QuillEditor";
import ViewResultModal from "./ViewResultModal";
import Select from "react-select";

function StudentPracticeQuiz() {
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
  const [quizMetadata, setQuizMetadata] = useState(null);
  const [timer, setTimer] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);
  const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  
  // Course hierarchy state
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [units, setUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState("");
  
  const [subject, setSubject] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [subtopics, setSubtopics] = useState([]);
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedTimer, setSelectedTimer] = useState(30);
  const [attemptsRemaining, setAttemptsRemaining] = useState(30);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchAttempts = async () => {
      if (quizData?.quiz_calendar?.assessmentQuiz.type?.toLowerCase() === 'practice') {
        return;
      }
  
      const authorId = localStorage.getItem("authorid");
      if (authorId && id) {
        const response = await get(`assessmentreports`);
        const userAttempts = response.response.filter(
          report => report.user?.id === authorId && 
                   report.assessment?.id === id &&
                   report.submissionStatus === "submitted"
        ).length;
        
        const remaining = Math.max(0, 10 - userAttempts);
        setAttemptsRemaining(remaining);
      }
    };
  
    fetchAttempts();
  }, [id, quizData]);

  useEffect(() => {
    if (localStorage.getItem("showModal") === "true") {
      setShowViewModal(true);
      localStorage.removeItem("showModal");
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
      const assessmentQuiz = quizdata?.quiz_calendar?.assessmentQuiz;

      setQuizData(quizdata);

      if (assessmentQuiz) {
        let metadata = {};
        try {
          metadata = assessmentQuiz.metadata ? JSON.parse(assessmentQuiz.metadata) : {};
        } catch (e) {
          console.warn("Failed to parse metadata, using empty object");
          metadata = {};
        }
        
        console.log("Quiz Metadata:", metadata);
        console.log("Assessment Quiz Data:", assessmentQuiz);
        
        setQuizMetadata(metadata);

        const {
          course,
          coursemodule,
          coursechapter,
          pq_subject,
          pq_topic,
          pq_subtopic,
          difficultyLevel,
          questionscount,
          timer,
        } = assessmentQuiz;

        // Course handling
        if (course) {
          setSelectedCourse(course);
          await fetchModules(course);
        } else {
          await fetchAllCourses();
        }

        // Module handling
        if (coursemodule) {
          setSelectedModule(coursemodule);
          await fetchUnits(coursemodule);
        } else if (course) {
          await fetchModules(course);
        }

        // Unit handling
        if (coursechapter) {
          setSelectedUnit(coursechapter);
        }

        // Subject handling
        if (pq_subject) {
          setSubject(pq_subject);
          setSelectedSubject(pq_subject);
          await fetchTopics(pq_subject);
        } else {
          await fetchAllSubjects();
        }

        // Topic handling
        if (pq_topic) {
          setSelectedTopic(pq_topic);
          await fetchSubTopics(pq_topic);
        } else if (pq_subject) {
          await fetchTopics(pq_subject);
        }

        // SubTopic handling
        if (pq_subtopic) {
          setSelectedSubtopic(pq_subtopic);
        }

        if (difficultyLevel !== null && difficultyLevel !== undefined) {
          setSelectedDifficulty(difficultyLevel);
        }

        if (questionscount) {
          setQuestionCount(questionscount);
        }

        if (timer) {
          setSelectedTimer(timer);
        }
      }
    } catch (error) {
      console.error("Error fetching quiz data:", error);
    }
  };

  const fetchAllCourses = async () => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get("courses");
      const filteredCourses = response.response
        .filter(course => course.organization === organizationid)
        .map(course => ({
          value: course.id,
          label: course.course_title,
        }));
      setCourses([{ value: null, label: "Select Course" }, ...filteredCourses]);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const fetchModules = async (courseId) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`coursemodule?course=${courseId}`);
      const filteredModules = response.response
        .filter(module => module.organization === organizationid)
        .map(module => ({
          value: module.id,
          label: module.title,
        }));
      setModules([{ value: null, label: "Select Module" }, ...filteredModules]);
    } catch (error) {
      console.error("Error fetching modules:", error);
    }
  };

  const fetchUnits = async (moduleId) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`coursechapter?courseModule=${moduleId}`);
      const filteredUnits = response.response
        .filter(unit => unit.organization === organizationid)
        .map(unit => ({
          value: unit.id,
          label: unit.title,
        }));
      setUnits([{ value: null, label: "Select Unit" }, ...filteredUnits]);
    } catch (error) {
      console.error("Error fetching units:", error);
    }
  };

  const fetchAllSubjects = async () => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`pqsubject`);
      const filteredSubjects = response.response
        .filter(subj => subj.organization?.id === organizationid)
        .map(subj => ({
          value: subj.id,
          label: subj.title,
        }));
      setSubjects([{ value: null, label: "Select Subject" }, ...filteredSubjects]);
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const fetchTopics = async (subjectId) => {
    try {
      const response = await get(`pqtopic`);
      const topics = response.response
        .filter((topic) => topic.pq_subject?.id === subjectId)
        .map((topic) => ({
          value: topic.id,
          label: topic.title,
        }));
      setTopics([{ value: null, label: "Select Topic" }, ...topics]);
    } catch (error) {
      console.error("Error fetching topics:", error);
    }
  };

  const fetchSubTopics = async (Topic) => {
    try {
      const response = await get(`pqsubtopic`);
      const topics = response.response
        .filter((topic) => topic.pq_topic?.id === Topic)
        .map((topic) => ({
          value: topic.id,
          label: topic.title,
        }));
      setSubtopics([{ value: null, label: "Select Sub Topic" }, ...topics]);
    } catch (error) {
      console.error("Error fetching topics:", error);
    }
  };

  const handleCourseChange = (courseValue) => {
    setSelectedCourse(courseValue);
    setSelectedModule("");
    setSelectedUnit("");
    setModules([]);
    setUnits([]);
    if (courseValue) {
      fetchModules(courseValue);
    }
  };

  const handleModuleChange = (moduleValue) => {
    setSelectedModule(moduleValue);
    setSelectedUnit("");
    setUnits([]);
    if (moduleValue) {
      fetchUnits(moduleValue);
    }
  };

  const handleUnitChange = (unitValue) => {
    setSelectedUnit(unitValue);
  };

  const handleSubjectChange = (subjectValue) => {
    setSelectedSubject(subjectValue);
    setSelectedTopic("");
    setSelectedSubtopic("");
    setTopics([]);
    setSubtopics([]);
    if (subjectValue) {
      fetchTopics(subjectValue);
    }
  };

  const handleTopicChange = (topicValue) => {
    setSelectedTopic(topicValue);
    setSelectedSubtopic("");
    setSubtopics([]);
    if (topicValue) {
      fetchSubTopics(topicValue);
    }
  };

  const handleSubTopicChange = (subtopicValue) => {
    setSelectedSubtopic(subtopicValue);
  };

  const difficultyOptions = [
    { value: null, label: "Select Difficulty Level" },
    ...Array.from({ length: 11 }, (_, level) => ({
      value: level,
      label: level.toString(),
    })),
  ];

  const isQuizActive = () => {
    if (
      !quizData ||
      !quizData.quiz_calendar?.start_date ||
      !quizData.quiz_calendar?.end_date
    ) {
      return false;
    }

    const startDate = new Date(quizData.quiz_calendar?.start_date);
    const endDate = new Date(quizData.quiz_calendar?.end_date);
    const currentDate = new Date();

    return currentDate >= startDate && currentDate <= endDate;
  };

  useEffect(() => {
    if (id && slotId && isQuizActive() && quizStarted) {
      fetchQuestions(id);
    }
  }, [quizData, id, slotId, quizStarted]);

  const fetchQuestions = async (id) => {
    debugger;
    try {
      const assessmentq = await get(`assessmentQuiz/` + id);
      let questionsCount = "";
      let assessmentQuizId = "";
      let questionsDifficultyLevel = "";
      let course = "";
      let module = "";
      let unit = "";
      let subject = "";
      let topic = "";
      let subtopic = "";

      if (assessmentq.response.type === "random") {
        assessmentQuizId = assessmentq.response.assessmentQuiz;
        questionsCount = assessmentq.response.questionscount;
        questionsDifficultyLevel = assessmentq.response.difficultyLevel;
        setQuestionsCount(questionsCount);
      } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
        // CORRECTED: Use teacher's value if exists, otherwise use student's selection
        course = assessmentq.response.course ? assessmentq.response.course : selectedCourse;
        module = assessmentq.response.coursemodule ? assessmentq.response.coursemodule : selectedModule;
        unit = assessmentq.response.coursechapter ? assessmentq.response.coursechapter : selectedUnit;
        subject = assessmentq.response.pq_subject ? assessmentq.response.pq_subject : selectedSubject;
        topic = assessmentq.response.pq_topic || selectedTopic;
        subtopic = assessmentq.response.pq_subtopic || selectedSubtopic;
        questionsCount = assessmentq.response.questionscount || questionCount;
        questionsDifficultyLevel = assessmentq.response.difficultyLevel || selectedDifficulty;
        setQuestionsCount(questionsCount);
      } else {
        assessmentQuizId = id;
      }

      let questions = "";
      if (assessmentq.response.type === "random") {
        questions = await get(`assessment?assessmentQuiz=${assessmentQuizId}`);
      } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
        questions = await get(`assessment`);
        
        // CORRECTED: Filtering logic matching first code
        const question = questions.response.filter((question) => {
  const isSubjectMatch = question.pq_subject === subject;
  const isTopicMatch = !topic || question.pq_topic === topic;
  const isSubtopicMatch = !subtopic || question.pq_subtopic === subtopic;
  const isDifficultyLevelMatch =
    String(question.difficultyLevel) === String(questionsDifficultyLevel);

  return (
    isSubjectMatch &&
    isTopicMatch &&
    isSubtopicMatch &&
    isDifficultyLevelMatch
  );
});

        questions = question;
        
        console.log("Filtering criteria:", {
          course,
          module,
          unit,
          subject,
          topic,
          subtopic,
          difficultyLevel: questionsDifficultyLevel,
        });
        console.log("Filtered questions:", question);
      } else {
        questions = await get(`assessment?assessmentQuiz=${assessmentQuizId}`);
      }

      const correctAnswersData = {};
      const randomizedQuestions = questions.sort(() => Math.random() - 0.5);
      let selectedQuestions = "";

      if (assessmentq.response.type === "random") {
        selectedQuestions = randomizedQuestions.slice(0, questionsCount);
      } else if (assessmentq.response.type === "Practice" || assessmentq.response.type === "practice") {
        selectedQuestions = randomizedQuestions.slice(0, questionsCount);
      } else {
        selectedQuestions = randomizedQuestions;
      }

      selectedQuestions.forEach((question) => {
        if (question?.type === "multipleChoice") {
          correctAnswersData[question?.id] = question?.correct_answer;
        } else if (question?.type === "chooseTheCorrectAnswer") {
          correctAnswersData[question?.id] = question?.correctanswer;
        }
        debugger;
        setTimer(
          question?.assessmentQuiz?.timer
            ? question?.assessmentQuiz?.timer
            : selectedTimer
        );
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
      setAssessmentReportId(filteredReports[0]?.id);
      return filteredReports.length > 0 ? filteredReports[0] : null;
    } catch (error) {
      console.error("Error checking existing report:", error);
      return null;
    }
  };

  const checkAttemptCount = async (authorId, assessmentId) => {
    try {
      const response = await get(`assessmentreports`);
      const existingReport = response.response.find(
        report => 
          report.user?.id === authorId && 
          report.assessment?.id === assessmentId
      );
      return existingReport?.attempts || 0;
    } catch (error) {
      console.error("Error checking attempt count:", error);
      return 0;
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

    setAllAnswers(allAnswersArray);
    setHasFillInTheBlanks(hasFillInTheBlanks);

    if (!hasFillInTheBlanks) {
      const percentage = (correctAnswersCount / totalQuestions) * 100;
      debugger;
      setCorrectPercentage(percentage);
    }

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
    
        setCurrentOrgAdmin(orgAdmins[0]);
        const url = `/results?showModal=true&orgAdminId=${orgAdmins[0].id}`;
        window.open(url, "_blank");
        setTimeout(() => window.location.reload(), 500);
      } catch (error) {
        console.error("Error fetching Results:", error);
      }
    };
    
    const handleSubmissionResponse = (responseData, status) => {
      if ([200, 201].includes(responseData.statusCode)) {
        if (status === "saved") {
          toast.success("Answers saved successfully for this assessment!", {
            onClose: () => window.location.href = "/assignedquiz"
          });
        } else {
          toast.success("Answers submitted successfully for this assessment!", {
            onClose: handleResultsRedirect
          });
        }
      } else {
        toast.error("Failed to submit answers. Please try again.");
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
    
      handleSubmissionResponse(responseData, status);
    } catch (error) {
      console.error("Error submitting assessment answers:", error);
      toast.error("Failed to submit answers. Please try again.");
    }
  };

  useEffect(() => {
    if (timeLeft === 0) {
      submitAnswers("submitted");
    }
  }, [timeLeft]);

  const startQuiz = async () => {
    const authorId = localStorage.getItem("authorid");
    const currentAttempts = await checkAttemptCount(authorId, id);
  
    if (currentAttempts >= 10) {
      toast.error("You have reached the maximum limit of 10 attempts for this quiz!");
      return;
    }
  
    if (!selectedDifficulty || !questionCount) {
      toast.error("Please select all required fields");
      return;
    }
  
    await post("globalevents", {
      name: `Assessment Started`,
      type: "assessmentevent",
      createdAt: new Date(),
      organization: localStorage.getItem("organizationid"),
      user: localStorage.getItem("authorid"),
      index: id,
      course: selectedCourse,
      module: selectedModule,
      unit: selectedUnit,
      subject: selectedSubject,
      topic: selectedTopic,
      subtopic: selectedSubtopic,
      difficulty: selectedDifficulty,
      questionCount: questionCount,
    });
  
    setQuestionsCount(questionCount);
    setQuestionsDifficultyLevel(selectedDifficulty);
    setTimer(selectedTimer);
    setQuizStarted(true);
    setTimeLeft(selectedTimer * 60);
  
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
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

  const shouldShowField = (fieldName) => {
    if (!quizData?.quiz_calendar?.assessmentQuiz) return false;
    
    switch(fieldName) {
      case 'Course':
        return true;
      case 'Module':
        return !!selectedCourse;
      case 'Unit':
        return !!selectedModule;
      case 'Subject':
        return true;
      case 'Topic':
        return !!selectedSubject;
      case 'SubTopic':
        return !!selectedTopic;
      default:
        return false;
    }
  };

  const isFieldLocked = (fieldName) => {
    if (!quizData?.quiz_calendar?.assessmentQuiz) return false;
    
    const assessmentQuiz = quizData.quiz_calendar.assessmentQuiz;
    
    switch(fieldName) {
      case 'Course':
        return !!assessmentQuiz.course;
      case 'Module':
        return !!assessmentQuiz.coursemodule;
      case 'Unit':
        return !!assessmentQuiz.coursechapter;
      case 'Subject':
        return !!assessmentQuiz.pq_subject;
      case 'Topic':
        return !!assessmentQuiz.pq_topic;
      case 'SubTopic':
        return !!assessmentQuiz.pq_subtopic;
      default:
        return false;
    }
  };

  return (
    <DashboardContent pageTitle="Assessment">
      {!quizStarted && isQuizActive() && (
        <Card className="p-5">
          <div className="mb-3">
            <strong>Attempts Remaining: {attemptsRemaining}</strong>
          </div>

          <Form>
            <Row>
              {shouldShowField('Course') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Course</Form.Label>
                    <Select
                      value={courses.find(option => option.value === selectedCourse)}
                      options={courses}
                      placeholder="Select Course"
                      onChange={(selected) => handleCourseChange(selected.value)}
                      isDisabled={isFieldLocked('Course')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('Course') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {shouldShowField('Module') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Module</Form.Label>
                    <Select
                      value={modules.find(option => option.value === selectedModule)}
                      options={modules}
                      placeholder="Select Module"
                      onChange={(selected) => handleModuleChange(selected.value)}
                      isDisabled={isFieldLocked('Module')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('Module') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {shouldShowField('Unit') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Unit</Form.Label>
                    <Select
                      value={units.find(option => option.value === selectedUnit)}
                      options={units}
                      placeholder="Select Unit"
                      onChange={(selected) => handleUnitChange(selected.value)}
                      isDisabled={isFieldLocked('Unit')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('Unit') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {shouldShowField('Subject') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Subject</Form.Label>
                    <Select
                      value={subjects.find(option => option.value === selectedSubject)}
                      options={subjects}
                      placeholder="Select Subject"
                      onChange={(selected) => handleSubjectChange(selected.value)}
                      isDisabled={isFieldLocked('Subject')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('Subject') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {shouldShowField('Topic') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Topic</Form.Label>
                    <Select
                      value={topics.find(option => option.value === selectedTopic)}
                      options={topics}
                      placeholder="Select Topic"
                      onChange={(selected) => handleTopicChange(selected.value)}
                      isDisabled={isFieldLocked('Topic')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('Topic') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {shouldShowField('SubTopic') && (
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Subtopic</Form.Label>
                    <Select
                      value={subtopics.find(option => option.value === selectedSubtopic)}
                      options={subtopics}
                      placeholder="Select Subtopic"
                      onChange={(selected) => handleSubTopicChange(selected.value)}
                      isDisabled={isFieldLocked('SubTopic')}
                      className="basic-select"
                      classNamePrefix="select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          opacity: isFieldLocked('SubTopic') ? 0.6 : 1,
                        }),
                      }}
                    />
                  </Form.Group>
                </Col>
              )}
            </Row>

            <Row>
              {!quizData?.quiz_calendar?.assessmentQuiz?.difficultyLevel && (
                <Col md={4} className="form-group">
                  <Form.Group className="mb-3">
                    <Form.Label>Difficulty Level</Form.Label>
                    <Select
                      value={difficultyOptions.find(option => option.value === selectedDifficulty)}
                      options={difficultyOptions}
                      placeholder="Select Difficulty Level"
                      onChange={(selected) => setSelectedDifficulty(selected.value)}
                      className="basic-select"
                      classNamePrefix="select"
                    />
                  </Form.Group>
                </Col>
              )}

              {!quizData?.quiz_calendar?.assessmentQuiz?.questionscount && (
                <Col md={4} className="form-group">
                  <Form.Group className="mb-3">
                    <Form.Label>Number of Questions (Max: 30)</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      max="30"
                      value={questionCount}
                      onChange={(e) => {
                        const value = e.target.value ? parseInt(e.target.value) : "";
                        setQuestionCount(value);
                      }}
                      onBlur={(e) => {
                        const value = parseInt(e.target.value);
                        if (value < 1) setQuestionCount(1);
                        if (value > 30) setQuestionCount(30);
                      }}
                    />
                  </Form.Group>
                </Col>
              )}

              {!quizData?.quiz_calendar?.assessmentQuiz?.timer && (
                <Col md={4} className="form-group">
                  <Form.Group className="mb-3">
                    <Form.Label>Quiz Duration (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      min="5"
                      max="180"
                      value={selectedTimer}
                      onChange={(e) => setSelectedTimer(parseInt(e.target.value))}
                    />
                  </Form.Group>
                </Col>
              )}
            </Row>

            <Row>
              <div className="mt-5">
                <Button
                  onClick={startQuiz}
                  className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                >
                  Start Quiz
                </Button>
              </div>
            </Row>
          </Form>
        </Card>
      )}

      {quizStarted && isQuizActive() && questions.length > 0 && (
        <>
          <Card className="mt-5 p-5">
            <Row className="">
              <Col md={9}>
                <h3 className="mb-5">Assessment Questions</h3>
              </Col>
              <Col md={3}>
                {timeLeft ? (
                  <h2 style={{ color: "red", fontSize: "24px", textAlign: "right" }}>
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
                {quizData?.quiz_calendar?.assessmentQuiz.type !== 'Practice' && (
                  <Button
                    onClick={() => submitAnswers("saved")}
                    className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                  >
                    Save Answers
                  </Button>
                )}
                <Button
                  onClick={() => submitAnswers("submitted")}
                  className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                >
                  Submit Answers
                </Button>
              </div>
            </Col>
            
            <Col md={4} className="p-3 sticky-column">
              <h3>Navigate to Questions</h3>
              <p>
                Answered Questions: {Object.keys(answeredQuestions).length} /{" "}
                {questions.length}
              </p>
              <div className="d-flex flex-column">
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
                      backgroundColor: answeredQuestions[detail.id]
                        ? "#fff2d8"
                        : "#fff",
                    }}
                  >
                    {detailIndex + 1}
                  </div>
                ))}
              </div>
            </Col>
            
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

export default StudentPracticeQuiz;
