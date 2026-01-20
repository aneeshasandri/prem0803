// import { useEffect, useRef, useState } from "react";
// import DashboardContent from "./DashboardContent";
// import { get } from "./rest";
// import { Button, Table, Spinner, Form, Row, Col, Pagination } from "react-bootstrap";

// function EnrolledQuiz() {
//     const [quizzes, setQuizzes] = useState([]);
//     const [courseIds, setCourseIds] = useState([]);
//     const [assessments, setAssessments] = useState([]);
//     const [quizCalendarData, setQuizCalendarData] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [searchTerm, setSearchTerm] = useState("");
//     const [sortConfig, setSortConfig] = useState({ key: 'updatedAt', direction: 'asc' });

//     // Assessments pagination state
//     const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
//     const [currentPageAssessments, setCurrentPageAssessments] = useState(1);

//     // Quiz Calendar pagination state
//     const [organizationsPerPageQuizCalendar, setOrganizationsPerPageQuizCalendar] = useState(10);
//     const [currentPageQuizCalendar, setCurrentPageQuizCalendar] = useState(1);

//     const authorid = localStorage.getItem("authorid");

//     // Use a plain object for submissionStatuses
//     const submissionStatuses = useRef({});

//     useEffect(() => {
//         setIsLoading(true);
//         fetchQuizzes();
//     }, []);

//     const fetchQuizzes = async () => {
//         try {
//             const response = await get('usercourseenrollment');
//             const organizationid = localStorage.getItem("organizationid");
//             console.log("response",response.response);
//             const allQuizzes = response.response.filter(admin =>
//                 admin.organization && admin.organization?.id === organizationid && 
//                 admin.user && admin.user.id === authorid && admin.course.status === true
//                 && admin.course?.type === "Quiz"
//             );

//             setQuizzes(allQuizzes);
//             const courseIds = allQuizzes.map(quiz => quiz?.course.id);
//             setCourseIds(courseIds);

//             // Fetch assessments and quiz calendar
//             await Promise.all([fetchAssessments(courseIds), fetchQuizCalendar()]);
//             setIsLoading(false);
//         } catch (error) {
//             console.error('Error fetching Quizzes:', error);
//             setIsLoading(false);
//         }
//     };

//     const fetchAssessments = async (courseIds) => {
//         try {
//             const response = await get('assessmentquiz');
//             const assessments = response.response.filter(assessment =>
//                 courseIds.includes(assessment.course?.id)
//             );
//             assessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
//             setAssessments(assessments);
    
//             const responsereports = await get('assessmentreports');
    
//             responsereports.response.forEach(result => {
//                 if (assessments.some(assessment => assessment.id === result.assessment.id)) {
//                     // Update submissionStatuses with both submissionStatus and assessmentreport ID
//                     submissionStatuses.current[result.assessment.id] = {
//                         submissionStatus: result.submissionStatus,
//                         reportId: result.id // Store the report ID
//                     };
//                 }
//             });
//         } catch (error) {
//             console.error('Error fetching Assessments:', error);
//         }
//     };
    

//     const fetchQuizCalendar = async () => {
//         try {
//             const quizcalendarresponse = await get('/quizcalendartimeslot');
//             const quizCalendarData = quizcalendarresponse.response.filter(slot =>
//                 slot.subscribed_students.some(student => student.id === authorid)
//             );
//             setQuizCalendarData(quizCalendarData);
    
//             const responsereports = await get('assessmentreports');
    
//             responsereports.response.forEach(result => {
//                 if (quizCalendarData.some(quiz => quiz?.quiz_calendar?.id === result.quiz_calendar?.id)) {
//                     // Update submissionStatuses for quiz calendar
//                     submissionStatuses.current[result.quiz_calendar?.id] = {
//                         submissionStatus: result.submissionStatus,
//                         reportId: result.id // Store the report ID
//                     };
//                 }
//             });
//         } catch (error) {
//             console.error('Error fetching Quiz Calendar:', error);
//         }
//     };

//     const filterAssessments = (assessments) => {
//         return assessments.filter(assessment => {
//             const typeText = assessment.type;
            
//             return (
//                 assessment.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                 (assessment.course?.course_title.toLowerCase().includes(searchTerm.toLowerCase())) ||
//                 typeText?.toLowerCase().includes(searchTerm.toLowerCase())
//             );
//         });
//     };
    

//     const filterQuizCalendar = (quizCalendarData) => {
//         return quizCalendarData.filter(slot =>
//             slot.quiz_calendar?.assessmentQuiz?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//             (slot.quiz_calendar?.assessmentQuiz?.course?.toLowerCase().includes(searchTerm.toLowerCase()))
//         );
//     };

//     const handleRowsPerPageChangeAssessments = (e) => {
//         setOrganizationsPerPageAssessments(Number(e.target.value));
//         setCurrentPageAssessments(1); // Reset to first page
//     };

//     const handleRowsPerPageChangeQuizCalendar = (e) => {
//         setOrganizationsPerPageQuizCalendar(Number(e.target.value));
//         setCurrentPageQuizCalendar(1); // Reset to first page
//     };
//     const getNestedValue = (obj, path) => path.split('.').reduce((o, key) => (o ? o[key] : null), obj);

//     const sortData = (data) => {
//         if (!sortConfig.key) return data;
    
//         const sortedData = [...data].sort((a, b) => {
//             const aValue = Number(getNestedValue(a, sortConfig.key)) || 0; // Parse as number
//             const bValue = Number(getNestedValue(b, sortConfig.key)) || 0; // Parse as number
    
//             if (typeof aValue === "number" && typeof bValue === "number") {
//                 // Numeric comparison
//                 return aValue - bValue;
//             } else if (typeof aValue === "string" && typeof bValue === "string") {
//                 // String comparison
//                 return aValue.localeCompare(bValue, undefined, { sensitivity: 'base' });
//             } else {
//                 // Handle mixed types (fallback)
//                 return 0;
//             }
//         });
    
//         return sortConfig.direction === "asc" ? sortedData : sortedData.reverse();
//     };
    
//     const handleSort = (key) => {
//         setSortConfig((prev) => {
//             if (prev.key === key) {
//                 // Toggle direction if the same column is clicked
//                 return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
//             }
//             return { key, direction: "asc" }; // Default to ascending for new column
//         });
//     };
//     // Pagination logic for assessments
//     const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
//     const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
//     // const paginatedAssessments = filterAssessments(assessments).slice(indexOfFirstAssessment, indexOfLastAssessment);
//     const sortedAssessments = sortData(filterAssessments(assessments));
// const paginatedAssessments = sortedAssessments.slice(indexOfFirstAssessment, indexOfLastAssessment);

//     // Pagination logic for quiz calendar
//     // const indexOfLastQuizCalendar = currentPageQuizCalendar * organizationsPerPageQuizCalendar;
//     // const indexOfFirstQuizCalendar = indexOfLastQuizCalendar - organizationsPerPageQuizCalendar;
//     // const paginatedQuizCalendar = filterQuizCalendar(quizCalendarData).slice(indexOfFirstQuizCalendar, indexOfLastQuizCalendar);

//     const getStatusText = (assessmentReportId) => {
//         debugger
//         const status = submissionStatuses.current[assessmentReportId];
//         if (status?.submissionStatus === "saved") {
//             debugger
//             return "Resume";
//         } else if (status?.submissionStatus === "submitted") {
//             return "Completed";
//         } else {
//             return "Take Quiz";
//         }
//     };
//     // const getStatus = (assessmentReportId) => {
//     //     debugger
//     //     const status = submissionStatuses.current[assessmentReportId];
//     //     if (status?.submissionStatus === "saved") {
//     //         debugger
//     //         return "Resume";
//     //     } else if (status?.submissionStatus === "submitted") {
//     //         return "Completed";
//     //     } else {
//     //         return "Assigned";
//     //     }
//     // };
    
//     const getStatusId = (id) => {
//         debugger
//         const statusObj = submissionStatuses.current[id];
//         return statusObj?.reportId || id; // Return the assessmentreport ID if it exists, else return the quiz/assessment ID
//     };
   
    
//     const renderPagination = (totalItems, itemsPerPage, currentPage, setCurrentPage) => {
//         const totalPages = Math.ceil(totalItems / itemsPerPage);
//         const pageNumbers = [];

//         for (let i = 1; i <= totalPages; i++) {
//             pageNumbers.push(
//                 <Pagination.Item key={i} active={i === currentPage} onClick={() => setCurrentPage(i)}>
//                     {i}
//                 </Pagination.Item>
//             );
//         }

//         return (
//             <Pagination className='d-flex justify-content-end my-5 align-items-center'>
//                 <Pagination.Prev onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)} />
//                 {pageNumbers}
//                 <Pagination.Next onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)} />
//             </Pagination>
//         );
//     };

//     return (
//         <DashboardContent pageTitle="Purchased Quizzes">
//             <Row>
                
//             </Row>

//             {/* Assessments Section */}
//             <Row className='d-flex justify-content-end mb-5 align-items-center'>
//             <Col md={4} className="form-group my-4">
//                     <Form.Control
//                         type="text"
//                         placeholder="Search Quizzes.."
//                         value={searchTerm}
//                         onChange={e => setSearchTerm(e.target.value)}
//                         className="mb-3 form-control"
//                     />
//                 </Col>
//                 <Col md={{span:2, offset:6}} className="form-group mb-4">
//                     <Form.Label>Rows (Assessments)</Form.Label>
//                     <Form.Control as="select" value={organizationsPerPageAssessments} onChange={handleRowsPerPageChangeAssessments}>
//                         <option value={5}>5</option>
//                         <option value={10}>10</option>
//                         <option value={20}>20</option>
//                         <option value={50}>50</option>
//                         <option value={100}>100</option>
//                     </Form.Control>
//                 </Col>
//             </Row>
//             <Table className="table display data-table" striped hover responsive>
//                 {/* <thead>
//                     <tr>
//                         <th>Assessment Title</th>
//                         <th>Quiz Title</th>
//                         <th>Difficulty Level</th>
//                         <th>Duration</th>
//                         <th>Pass Percentage</th>
//                         <th>Type</th>
//                         <th>Instructor</th>
//                         <th>Status</th> 
//                         <th>Actions</th>
//                     </tr>
//                 </thead> */} 
//                 <thead>
//     <tr>
//         <th onClick={() => handleSort("title")}>
//             Assessment Title {sortConfig.key === "title" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("course.course_title")}>
//             Quiz Title {sortConfig.key === "course.course_title" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("difficultyLevel")}>
//             Difficulty Level {sortConfig.key === "difficultyLevel" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("timer")}>
//             Duration {sortConfig.key === "timer" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("averagePassPercentage")}>
//             Pass Percentage {sortConfig.key === "averagePassPercentage" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("type")}>
//             Type {sortConfig.key === "type" && (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>
//         <th onClick={() => handleSort("updatedBy?.firstname || createdBy?.firstname")}>
//             Instructor {sortConfig.key === "updatedBy?.firstname || createdBy?.firstname" && 
//             (sortConfig.direction === "asc" ? "↑" : "↓")}
//         </th>

//         <th>Status</th>
//         <th>Actions</th>
//     </tr>
// </thead>


//                 <tbody>
//                     {paginatedAssessments.length === 0 ? (
//                         <tr>
//                             <td colSpan="8" className="text-center">No Assessments Available</td>
//                         </tr>
//                     ) : (
//                         paginatedAssessments.map((assessment, index) => (
//                             <tr key={index}>
//                                 <td>{assessment.title}</td>
//                                  <td>
//                     {assessment?.course && assessment?.course.course_title 
//                       ? assessment?.course.course_title 
//                       : `${assessment?.type} ${assessment.type.toLocaleLowerCase() == "random" ? assessment?.assessmentQuizTitle ? "("+assessment?.assessmentQuizTitle+")" : "" : ''}`}
//                   </td>
//                                {/*  <td>{assessment.course?.course_title}</td> */}
//                                 <td>{assessment.difficultyLevel}</td>
//                                 <td>{assessment.timer}</td>
//                                 <td>{assessment.averagePassPercentage}</td>
//                                 <td>{assessment.type}</td>
//                                 <td>
//                                     {(assessment.updatedBy && `${assessment.updatedBy.firstname} ${assessment.updatedBy.lastname}`) || 
//                                     (assessment.createdBy && `${assessment.createdBy.firstname} ${assessment.createdBy.lastname}`)}
//                                 </td>
//                                 <td>
//                                     {getStatusText(assessment.id)}</td>
//                                 {/* Display Status */}
//                                 <td style={{ cursor: "pointer" }}>
//                                     {getStatusText(assessment.id) === "Resume" ? (
//                                         <p style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }} onClick={() => window.location.href = `/EditResult?id=${getStatusId(assessment.id)}`}>
//                                             Resume Quiz
//                                         </p>
//                                     ) : getStatusText(assessment.id) === "Completed"? null : (
//                                         <p style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }} onClick={() => { window.location.href = "/quiz?id=" + assessment.id }}>
//                                             Take Quiz
//                                         </p>
//                                     )}
                                    
//                                 </td>
//                             </tr>
//                         ))
//                     )}
//                 </tbody>
//             </Table>
//             {renderPagination(assessments.length, organizationsPerPageAssessments, currentPageAssessments, setCurrentPageAssessments)}

           
//         </DashboardContent>
//     );
// }

// export default EnrolledQuiz;

import { useEffect, useRef, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Pagination } from "react-bootstrap";

function EnrolledQuiz() {
    const [quizzes, setQuizzes] = useState([]);
    const [courseIds, setCourseIds] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [userDetails, setUserDetails] = useState({});
    const [sortConfig, setSortConfig] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [quizSlotIds, setQuizSlotIds] = useState({});

    // Pagination state
    const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
    const [currentPageAssessments, setCurrentPageAssessments] = useState(1);

    const authorid = localStorage.getItem("authorid");

    // Use a plain object for submissionStatuses
    const submissionStatuses = useRef({});

    useEffect(() => {
        setIsLoading(true);
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const response = await get('usercourseenrollment');
            const organizationid = localStorage.getItem("organizationid");
            const allQuizzes = response.response.filter(admin =>
                admin.organization && admin.organization?.id === organizationid &&
                admin.user && admin.user.id === authorid && admin.course.status === true
                && admin.course?.type === "Quiz"
            );

            setQuizzes(allQuizzes);
            const courseIds = allQuizzes.map(quiz => quiz?.course.id);
            setCourseIds(courseIds);

            // Fetch assessments
            await fetchAssessments(courseIds);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching Quizzes:', error);
            setIsLoading(false);
        }
    };

    const fetchAssessments = async (courseIds) => {
        try {
            const response = await get('assessmentquiz');
            const filteredAssessments = response.response.filter(assessment =>
                courseIds.includes(assessment.course?.id)
            );

            // Get unique user IDs from both updatedBy and createdBy
            const userIds = [...new Set([
                ...filteredAssessments.map(quiz => quiz.updatedBy),
                ...filteredAssessments.map(quiz => quiz.createdBy)
            ])].filter(id => id);

            // Fetch user details
            await fetchUserDetails(userIds);

            filteredAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAssessments(filteredAssessments);

            // Fetch quiz calendar time slots
            const quizCalendarResponse = await get('quizcalendar');
            const timeSlotResponse = await get('quizcalendartimeslot');
            
            const slotMap = {};
            filteredAssessments.forEach(assessment => {
                // Find quiz calendar for this assessment
                const quizCalendar = quizCalendarResponse.response.find(
                    cal => cal.assessmentQuiz?.id === assessment.id
                );
                
                if (quizCalendar) {
                    // Find active time slot for this quiz calendar
                    const timeSlot = timeSlotResponse.response.find(
                        slot => slot.quiz_calendar?.id === quizCalendar.id
                    );
                    
                    if (timeSlot) {
                        slotMap[assessment.id] = timeSlot.id;
                    }
                }
            });
            
            setQuizSlotIds(slotMap);

            // Fetch submission statuses
            const responsereports = await get('assessmentreports');

            // Filter reports for current user
            const userReports = responsereports.response.filter(
                result => result.user?.id === authorid
            );

            // Group reports by assessment and get the latest one
            filteredAssessments.forEach(assessment => {
                const assessmentReports = userReports.filter(
                    report => report.assessment?.id === assessment.id
                );

                if (assessmentReports.length > 0) {
                    // Sort by date and get the most recent report
                    const latestReport = assessmentReports.sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    )[0];

                    submissionStatuses.current[assessment.id] = {
                        submissionStatus: latestReport.submissionStatus,
                        reportId: latestReport.id,
                        attempts: assessmentReports.length
                    };
                }
            });
        } catch (error) {
            console.error('Error fetching Assessments:', error);
        }
    };

    const fetchUserDetails = async (userIds) => {
        try {
            const userResponses = await Promise.all(userIds.map(id => get(`/users/${id}`)));
            const userDetailsMap = userResponses.reduce((acc, response) => {
                const user = response.response;
                acc[user.id] = { firstname: user.firstname, lastname: user.lastname };
                return acc;
            }, {});
            setUserDetails(userDetailsMap);
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    };

    const getStatus = (assessmentId) => {
        const status = submissionStatuses.current[assessmentId];
        if (!status) return "Assigned";

        switch (status.submissionStatus) {
            case "saved":
                return "Resume";
            case "submitted":
                return "Completed";
            default:
                return "Assigned";
        }
    };

    const getStatusId = (id) => {
        const statusObj = submissionStatuses.current[id];
        return statusObj?.reportId || id;
    };

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filterAssessments = (assessments) => {
        return assessments.filter(assessment => {
            const typeText = assessment.type;
            const instructorName = (userDetails[assessment.updatedBy]
                ? `${userDetails[assessment.updatedBy].firstname} ${userDetails[assessment.updatedBy].lastname}`
                : userDetails[assessment.createdBy]
                    ? `${userDetails[assessment.createdBy].firstname} ${userDetails[assessment.createdBy].lastname}`
                    : "N/A").toLowerCase();

            const status = getStatus(assessment.id);

            return (
                assessment?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (assessment?.course?.course_title?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                typeText?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                instructorName.includes(searchTerm.toLowerCase()) ||
                status?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });
    };

    const sortedAssessments = [...filterAssessments(assessments)].sort((a, b) => {
        let aValue;
        let bValue;

        switch (sortConfig.key) {
            case 'title':
                aValue = a.title;
                bValue = b.title;
                break;
            case 'difficultyLevel':
                aValue = a.difficultyLevel;
                bValue = b.difficultyLevel;
                break;
            case 'timer':
                aValue = a.timer;
                bValue = b.timer;
                break;
            case 'averagePassPercentage':
                aValue = a.averagePassPercentage;
                bValue = b.averagePassPercentage;
                break;
            case 'type':
                aValue = a.type;
                bValue = b.type;
                break;
            case 'instructor':
                aValue = userDetails[a.updatedBy]?.firstname + " " + userDetails[a.updatedBy]?.lastname ||
                    userDetails[a.createdBy]?.firstname + " " + userDetails[a.createdBy]?.lastname;
                bValue = userDetails[b.updatedBy]?.firstname + " " + userDetails[b.updatedBy]?.lastname ||
                    userDetails[b.createdBy]?.firstname + " " + userDetails[b.createdBy]?.lastname;
                break;
            default:
                return 0;
        }

        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    const handleRowsPerPageChangeAssessments = (e) => {
        setOrganizationsPerPageAssessments(Number(e.target.value));
        setCurrentPageAssessments(1);
    };

    const handleTakeQuiz = (assessment) => {
        const quizSlotId = quizSlotIds[assessment.id];
        
        if (!quizSlotId) {
            alert("Quiz slot not found. Please contact administrator.");
            return;
        }
        
        const baseUrl = (assessment.type === "Practice" || assessment.type === "practice")
            ? `/createpracticequiz?id=${assessment.id}&quiz=${quizSlotId}`
            : `/quiz?id=${assessment.id}&quiz=${quizSlotId}`;
        
        window.location.href = baseUrl;
    };

    const handleResume = (assessment) => {
        const baseUrl = (assessment.type === "Practice" || assessment.type === "practice")
            ? "/editquizresult?id="
            : "/EditResult?id=";
        window.location.href = baseUrl + getStatusId(assessment.id);
    };

    // Pagination logic
    const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
    const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
    const paginatedAssessments = sortedAssessments.slice(indexOfFirstAssessment, indexOfLastAssessment);

    const renderPagination = (totalItems, itemsPerPage, currentPage, setCurrentPage) => {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const pageNumbers = [];

        for (let i = 1; i <= totalPages; i++) {
            pageNumbers.push(
                <Pagination.Item key={i} active={i === currentPage} onClick={() => setCurrentPage(i)}>
                    {i}
                </Pagination.Item>
            );
        }

        return (
            <Pagination className='d-flex justify-content-end my-5 align-items-center'>
                <Pagination.Prev onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)} />
                {pageNumbers}
                <Pagination.Next onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)} />
            </Pagination>
        );
    };

    return (
        <DashboardContent pageTitle="Purchased Quizzes">
            <Row className='d-flex justify-content-end mb-5 align-items-center'>
                <Col md={4} className="form-group my-4">
                    <Form.Control
                        type="text"
                        placeholder="Search Quizzes.."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="mb-3 form-control"
                    />
                </Col>
                <Col md={{ span: 2, offset: 6 }} className="form-group mb-4">
                    <Form.Label>Rows</Form.Label>
                    <Form.Control as="select" value={organizationsPerPageAssessments} onChange={handleRowsPerPageChangeAssessments}>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </Form.Control>
                </Col>
            </Row>

            <Table className="table display data-table" striped hover responsive>
                <thead>
                    <tr>
                        <th onClick={() => requestSort('title')} style={{ cursor: 'pointer' }}>
                            Assessment Title
                            {sortConfig.key === 'title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Quiz Title</th>
                        <th onClick={() => requestSort('difficultyLevel')} style={{ cursor: 'pointer' }}>
                            Difficulty Level
                            {sortConfig.key === 'difficultyLevel' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('timer')} style={{ cursor: 'pointer' }}>
                            Duration
                            {sortConfig.key === 'timer' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('averagePassPercentage')} style={{ cursor: 'pointer' }}>
                            Pass Percentage
                            {sortConfig.key === 'averagePassPercentage' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('type')} style={{ cursor: 'pointer' }}>
                            Type
                            {sortConfig.key === 'type' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => requestSort('instructor')} style={{ cursor: 'pointer' }}>
                            Instructor
                            {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedAssessments.length === 0 ? (
                        <tr>
                            <td colSpan="9" className="text-center">No Assessments Available</td>
                        </tr>
                    ) : (
                        paginatedAssessments.map((assessment, index) => (
                            <tr key={index}>
                                <td>{assessment.title}</td>
                                <td>
                                    {assessment?.course && assessment?.course.course_title
                                        ? assessment?.course.course_title
                                        : `${assessment?.type} ${assessment.type.toLowerCase() === "random" ? assessment?.assessmentQuizTitle ? "(" + assessment?.assessmentQuizTitle + ")" : "" : ''}`}
                                </td>
                                <td>{assessment.difficultyLevel}</td>
                                <td>{assessment.timer}</td>
                                <td>{assessment.averagePassPercentage}</td>
                                <td>{assessment.type}</td>
                                <td>
                                    {userDetails[assessment.updatedBy]
                                        ? `${userDetails[assessment.updatedBy].firstname} ${userDetails[assessment.updatedBy].lastname}`
                                        : userDetails[assessment.createdBy]
                                            ? `${userDetails[assessment.createdBy].firstname} ${userDetails[assessment.createdBy].lastname}`
                                            : "N/A"}
                                </td>
                                <td>{getStatus(assessment.id)}</td>
                                <td style={{ cursor: "pointer" }}>
                                    {getStatus(assessment.id) === "Resume" ? (
                                        <p 
                                            style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }}
                                            onClick={() => handleResume(assessment)}
                                        >
                                            Resume
                                        </p>
                                    ) : (
                                        <p 
                                            style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }}
                                            onClick={() => handleTakeQuiz(assessment)}
                                        >
                                            Take Quiz
                                        </p>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>
            {renderPagination(sortedAssessments.length, organizationsPerPageAssessments, currentPageAssessments, setCurrentPageAssessments)}
        </DashboardContent>
    );
}

export default EnrolledQuiz;
