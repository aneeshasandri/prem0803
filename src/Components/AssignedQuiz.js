import { useEffect, useRef, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Pagination } from "react-bootstrap";

function AssignedQuiz() {
    const [quizzes, setQuizzes] = useState([]);
    const [courseIds, setCourseIds] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [quizCalendarData, setQuizCalendarData] = useState([]);
    const [userDetails, setUserDetails] = useState({});
    const [sortConfig, setSortConfig] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Assessments pagination state
    const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
    const [currentPageAssessments, setCurrentPageAssessments] = useState(1);

    // Quiz Calendar pagination state
    const [organizationsPerPageQuizCalendar, setOrganizationsPerPageQuizCalendar] = useState(10);
    const [currentPageQuizCalendar, setCurrentPageQuizCalendar] = useState(1);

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
                admin.organization && admin.organization?.id === organizationid && admin.user && admin.user.id === authorid  && admin.course.status === true
            );

            setQuizzes(allQuizzes);
            const courseIds = allQuizzes.map(quiz => quiz?.course.id);
            setCourseIds(courseIds);

            // Fetch assessments and quiz calendar
            await Promise.all([fetchAssessments(courseIds), fetchQuizCalendar()]);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching Quizzes:', error);
            setIsLoading(false);
        }
    };
    const sortedQuizCalendarData = [...quizCalendarData].sort((a, b) => {
        let aValue;
        let bValue;

        switch (sortConfig.key) {
            case 'title':
                aValue = a.quiz_calendar?.assessmentQuiz?.title;
                bValue = b.quiz_calendar?.assessmentQuiz?.title;
                break;
            case 'difficultyLevel':
                aValue = a.quiz_calendar?.assessmentQuiz?.difficultyLevel;
                bValue = b.quiz_calendar?.assessmentQuiz?.difficultyLevel;
                break;
            case 'timer':
                aValue = a.quiz_calendar?.assessmentQuiz?.timer;
                bValue = b.quiz_calendar?.assessmentQuiz?.timer;
                break;
            case 'averagePassPercentage':
                aValue = a.quiz_calendar?.assessmentQuiz?.averagePassPercentage;
                bValue = b.quiz_calendar?.assessmentQuiz?.averagePassPercentage;
                break;
            case 'type':
                aValue = a.quiz_calendar?.assessmentQuiz?.type;
                bValue = b.quiz_calendar?.assessmentQuiz?.type;
                break;
            case 'instructor':
                aValue = userDetails[a.updatedBy]?.firstname + " " + userDetails[a.updatedBy]?.lastname ||
                        userDetails[a.createdBy]?.firstname + " " + userDetails[a.createdBy]?.lastname;
                bValue = userDetails[b.updatedBy]?.firstname + " " + userDetails[b.updatedBy]?.lastname ||
                        userDetails[b.createdBy]?.firstname + " " + userDetails[b.createdBy]?.lastname;
                break;
            default:
                return 0; // No sorting
        }

        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0; // Equal
    });

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const fetchAssessments = async (courseIds) => {
        try {
            const response = await get('assessmentquiz');
            const assessments = response.response.filter(assessment =>
                courseIds.includes(assessment.course?.id)
            );
            assessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAssessments(assessments);
    
            const responsereports = await get('assessmentreports');
    
            responsereports.response.forEach(result => {
                if (assessments.some(assessment => assessment.id === result.assessment.id)) {
                    
                    // Update submissionStatuses with both submissionStatus and assessmentreport ID
                    submissionStatuses.current[result.assessment.id] = {
                        submissionStatus: result.submissionStatus,
                        reportId: result.id // Store the report ID
                    };
                }
            });
        } catch (error) {
            console.error('Error fetching Assessments:', error);
        }
    };
    const fetchQuizCalendar = async () => {
        try {
            const quizcalendarresponse = await get('/quizcalendartimeslot');
            const quizCalendarData = quizcalendarresponse.response.filter(slot =>
                slot.subscribed_students.some(student => student.id === authorid)
            );
            setQuizCalendarData(quizCalendarData);
    
                   // Get unique user IDs from both updatedBy and createdBy
            const userIds = [...new Set([
                ...quizCalendarData.map(quiz => quiz.updatedBy),
                ...quizCalendarData.map(quiz => quiz.createdBy)
            ])].filter(id => id); // Remove null/undefined values

            // Fetch user details
            await fetchUserDetails(userIds);


            const responsereports = await get('assessmentreports');
            responsereports.response.forEach(result => {
                // Check for both quiz calendar ID and assessment quiz ID
                if (quizCalendarData.some(quiz => 
                    quiz?.quiz_calendar?.id === result.quiz_calendar?.id ||
                    quiz?.quiz_calendar?.assessmentQuiz?.id === result.assessment?.id
                )) {
                    submissionStatuses.current[result.assessment?.id] = {
                        submissionStatus: result.submissionStatus,
                        reportId: result.id
                    };
                }
            });
        } catch (error) {
            console.error('Error fetching Quiz Calendar:', error);
        }
    };
    
    // const fetchQuizCalendar = async () => {
    //     try {
    //         const quizcalendarresponse = await get('/quizcalendartimeslot');
    //         const quizCalendarData = quizcalendarresponse.response.filter(slot =>
    //             slot.subscribed_students.some(student => student.id === authorid)
    //         );
    //         setQuizCalendarData(quizCalendarData);
    
    //         const responsereports = await get('assessmentreports');
    //         debugger
    //         responsereports.response.forEach(result => {
    //             if (quizCalendarData.some(quiz => quiz?.quiz_calendar?.id === result.quiz_calendar?.id)) {
    //                 // Update submissionStatuses for quiz calendar
    //                 submissionStatuses.current[result.quiz_calendar?.id] = {
    //                     submissionStatus: result.submissionStatus,
    //                     reportId: result.id // Store the report ID
    //                 };
    //             }
    //         });
    //           // Fetch user details for each quiz's createdBy
    //           const userIds = quizCalendarData
    //           .map(quiz => quiz?.createdBy)
    //         //   .filter(id => id);
    //           await fetchUserDetails(userIds);
    //     } catch (error) {
    //         console.error('Error fetching Quiz Calendar:', error);
    //     }
    // };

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

    const filterAssessments = (assessments) => {
        return assessments.filter(assessment => {
            const typeText = assessment.type ;
            
            return (
                assessment?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (assessment?.course?.course_title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                typeText?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });
    };
    
    const getStatus = (assessmentId) => {
        const status = submissionStatuses.current[assessmentId];
        if (!status) return "Assigned";
        
        switch(status.submissionStatus) {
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
        return statusObj?.reportId || id; // Return the assessmentreport ID if it exists, else return the quiz/assessment ID
    };

    // const filterQuizCalendar = (quizCalendarData) => {
    //     quizCalendarData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    //     return quizCalendarData.filter(slot => {
    //         const quiz = slot.quiz_calendar?.assessmentQuiz;
    //         const percentage = slot.quiz_calendar?.averagePassPercentage;
    //         const difflevel = slot.quiz_calendar?.difficultyLevel;
    //         const duration = slot.quiz_calendar?.timer;
    //         const typeText = quiz?.type;
    //         const createdBy = userDetails[slot.updatedBy] || userDetails[slot.createdBy];
    //         const instructorName = createdBy ? `${createdBy?.firstname} ${createdBy?.lastname}` : "";
    //         const status = getStatus(slot.quiz_calendar?.assessmentQuiz?.id);
    //         const title = quiz?.title ? quiz?.title.toLowerCase() : "";
    //         const course = quiz?.course ? quiz?.course.toLowerCase() : "";
    
    //         // Safely handle number fields
    //         const percentageStr = percentage !== undefined && percentage !== null ? percentage.toString() : "";
    //         const difflevelStr = difflevel !== undefined && difflevel !== null ? difflevel.toString() : "";
    //         const durationStr = duration !== undefined && duration !== null ? duration.toString() : "";
    
    //         return (
    //             title.includes(searchTerm.toLowerCase()) ||
    //             percentageStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             difflevelStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             durationStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             course.includes(searchTerm.toLowerCase()) ||
    //             typeText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             instructorName.toLowerCase().includes(searchTerm.toLowerCase())
    //         );
    //     });
    // };

    const filterQuizCalendar = (quizCalendarData) => {
        quizCalendarData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return quizCalendarData.filter(slot => {

                    // Get instructor name
        const instructorName = (userDetails[slot.updatedBy] 
            ? `${userDetails[slot.updatedBy].firstname} ${userDetails[slot.updatedBy].lastname}`
            : userDetails[slot.createdBy]
                ? `${userDetails[slot.createdBy].firstname} ${userDetails[slot.createdBy].lastname}`
                : "N/A").toLowerCase();


            const searchFields = [
                slot.quiz_calendar?.assessmentQuiz?.title,
                slot.quiz_calendar?.assessmentQuiz?.difficultyLevel?.toString(),
                slot.quiz_calendar?.assessmentQuiz?.timer?.toString(),
                slot.quiz_calendar?.assessmentQuiz?.averagePassPercentage?.toString(),
                slot.quiz_calendar?.assessmentQuiz?.type,
                getStatus(slot.quiz_calendar?.assessmentQuiz?.id),
                instructorName
            ];
    
            return searchFields.some(field => 
                field?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });
    };
    
    const handleRowsPerPageChangea = (e) => {
        setOrganizationsPerPageAssessments(Number(e.target.value));
        setCurrentPageAssessments(1); // Reset to first page
    };

    const handleRowsPerPageChangeQuizCalendar = (e) => {
        setOrganizationsPerPageQuizCalendar(Number(e.target.value));
        setCurrentPageQuizCalendar(1); // Reset to first page
    };

    // Pagination logic for assessments
    const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
    const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
    const paginatedAssessments = filterAssessments(assessments).slice(indexOfFirstAssessment, indexOfLastAssessment);

    // Pagination logic for quiz calendar
    const filteredQuizCalendar = filterQuizCalendar(quizCalendarData);
    const sortedFilteredQuizCalendar = [...filteredQuizCalendar].sort((a, b) => {
        let aValue;
        let bValue;
    
        switch (sortConfig.key) {
            case 'title':
                aValue = a.quiz_calendar?.assessmentQuiz?.title;
                bValue = b.quiz_calendar?.assessmentQuiz?.title;
                break;
            case 'difficultyLevel':
                aValue = a.quiz_calendar?.assessmentQuiz?.difficultyLevel;
                bValue = b.quiz_calendar?.assessmentQuiz?.difficultyLevel;
                break;
            case 'timer':
                aValue = a.quiz_calendar?.assessmentQuiz?.timer;
                bValue = b.quiz_calendar?.assessmentQuiz?.timer;
                break;
            case 'averagePassPercentage':
                aValue = a.quiz_calendar?.assessmentQuiz?.averagePassPercentage;
                bValue = b.quiz_calendar?.assessmentQuiz?.averagePassPercentage;
                break;
            case 'type':
                aValue = a.quiz_calendar?.assessmentQuiz?.type;
                bValue = b.quiz_calendar?.assessmentQuiz?.type;
                break;
                case 'instructor':
                    aValue = userDetails[a.updatedBy]?.firstname + " " + userDetails[a.updatedBy]?.lastname || 
                             userDetails[a.createdBy]?.firstname + " " + userDetails[a.createdBy]?.lastname;
                    bValue = userDetails[b.updatedBy]?.firstname + " " + userDetails[b.updatedBy]?.lastname ||
                             userDetails[b.createdBy]?.firstname + " " + userDetails[b.createdBy]?.lastname;
                    break;
                
            default:
                return 0; // No sorting
        }
    
        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0; // Equal
    });
    
    const indexOfLastQuizCalendar = currentPageQuizCalendar * organizationsPerPageQuizCalendar;
    const indexOfFirstQuizCalendar = indexOfLastQuizCalendar - organizationsPerPageQuizCalendar;
    const paginatedQuizCalendar = sortedFilteredQuizCalendar.slice(indexOfFirstQuizCalendar, indexOfLastQuizCalendar);
    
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
        <DashboardContent pageTitle="Assigned Quizzes">
            {/* Quiz Calendar Section */}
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
            <Col md={{span:2, offset:6}} className="form-group mb-4">
                    <Form.Label>Rows (Quiz Calendar)</Form.Label>
                    <Form.Control as="select" value={organizationsPerPageQuizCalendar} onChange={handleRowsPerPageChangeQuizCalendar}>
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
                        <th>Start Date - End Date</th>
                        <th onClick={() => requestSort('instructor')} style={{ cursor: 'pointer' }}>
                            Instructor
                            {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr> 
                </thead> 
                    <tbody>
                        {paginatedQuizCalendar.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="text-center">No Quiz Calendar Data Available</td>
                            </tr>
                        ) : (
                            paginatedQuizCalendar.map((quiz, index) => (
                                <tr key={index}>
                                    <td>{quiz?.quiz_calendar?.assessmentQuiz?.title}</td>
                                    {/* <td>{quiz?.quiz_calendar?.assessmentQuiz?.type === "random" ? "Random Quiz" : quiz?.quiz_calendar?.assessmentQuiz?.course}</td> */}
                                    <td>{quiz?.quiz_calendar?.assessmentQuiz?.difficultyLevel}</td>
                                    <td>{quiz?.quiz_calendar?.assessmentQuiz?.timer}</td>
                                    <td>{quiz?.quiz_calendar?.assessmentQuiz?.averagePassPercentage}</td>
                                    <td>{quiz?.quiz_calendar?.assessmentQuiz?.type}</td>
                                    <td>{quiz?.quiz_calendar?.start_date} - {quiz?.quiz_calendar.end_date}</td>
                                    <td>
                                        {userDetails[quiz?.updatedBy] 
                                            ? `${userDetails[quiz?.updatedBy].firstname} ${userDetails[quiz?.updatedBy].lastname}`
                                            : userDetails[quiz?.createdBy]
                                                ? `${userDetails[quiz?.createdBy].firstname} ${userDetails[quiz?.createdBy].lastname}`
                                                : "N/A"}
                                    </td>

                                    <td>{getStatus(quiz?.quiz_calendar?.assessmentQuiz?.id)}</td> {/* Display Status */}
                                    <td style={{cursor:"pointer"}}>
                                    {getStatus(quiz?.quiz_calendar?.assessmentQuiz?.id) === "Resume" ? (                                        
                                        <p style={{textDecoration: "underline", fontWeight:"600", cursor:"pointer"}} 
                                        onClick={() => { 
                                            const baseUrl = (quiz?.quiz_calendar?.assessmentQuiz?.type === "Practice" || quiz?.quiz_calendar?.assessmentQuiz?.type === "practice")
                                                ? "/editquizresult?id=" 
                                                : "/EditResult?id=";
                                            window.location.href = baseUrl + getStatusId(quiz?.quiz_calendar?.assessmentQuiz?.id);
                                        }}>
                                            Resume</p>
                                    ) : (
                                        <p style={{textDecoration: "underline", fontWeight:"600", cursor:"pointer"}} 
                                        onClick={() => {
                                            const baseUrl = (quiz?.quiz_calendar?.assessmentQuiz?.type === "Practice" ||quiz?.quiz_calendar?.assessmentQuiz?.type === "practice") 
                                                ? "/createpracticequiz?id="
                                                : "/assessment?id=";
                                            window.location.href = 
                                            quiz?.quiz_calendar?.assessmentQuiz?.type.toLowerCase() == "random" ?
                                            baseUrl + quiz?.quiz_calendar?.assessmentQuiz?.id + "&quiz=" + quiz?.id 
                                            : baseUrl + quiz?.quiz_calendar?.assessmentQuiz?.id + "&quiz=" + quiz?.id;
                                        }}>
                                            Take Quiz</p>
                                    )}

                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </Table>
                {renderPagination(filteredQuizCalendar.length, organizationsPerPageQuizCalendar, currentPageQuizCalendar, setCurrentPageQuizCalendar)}

        </DashboardContent>
    );
}

export default AssignedQuiz;
