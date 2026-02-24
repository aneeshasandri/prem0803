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

    const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
    const [currentPageAssessments, setCurrentPageAssessments] = useState(1);

    const [organizationsPerPageQuizCalendar, setOrganizationsPerPageQuizCalendar] = useState(10);
    const [currentPageQuizCalendar, setCurrentPageQuizCalendar] = useState(1);

    const authorid = localStorage.getItem("authorid");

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
                    submissionStatuses.current[result.assessment.id] = {
                        submissionStatus: result.submissionStatus,
                        reportId: result.id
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
    
            const userIds = [...new Set([
                ...quizCalendarData.map(quiz => quiz.updatedBy),
                ...quizCalendarData.map(quiz => quiz.createdBy)
            ])].filter(id => id && typeof id === 'string');

            await fetchUserDetails(userIds);

            const responsereports = await get('assessmentreports');
            responsereports.response.forEach(result => {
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

    const fetchUserDetails = async (userIds) => {
        try {
            const validIds = userIds.filter(id => id && typeof id === 'string');
            if (validIds.length === 0) return;
            const userResponses = await Promise.all(validIds.map(id => get(`/users/${id}`)));
            const userDetailsMap = userResponses.reduce((acc, response) => {
                if (response?.response) {
                    const user = response.response;
                    acc[user.id] = { firstname: user.firstname, lastname: user.lastname };
                }
                return acc;
            }, {});
            setUserDetails(userDetailsMap);
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    };

    const filterAssessments = (assessments) => {
        return assessments.filter(assessment => {
            const typeText = assessment.type;
            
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
        return statusObj?.reportId || id;
    };

    const filterQuizCalendar = (quizCalendarData) => {
        quizCalendarData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return quizCalendarData.filter(slot => {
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
        setCurrentPageAssessments(1);
    };

    const handleRowsPerPageChangeQuizCalendar = (e) => {
        setOrganizationsPerPageQuizCalendar(Number(e.target.value));
        setCurrentPageQuizCalendar(1);
    };

    const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
    const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
    const paginatedAssessments = filterAssessments(assessments).slice(indexOfFirstAssessment, indexOfLastAssessment);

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
                                    <td>{getStatus(quiz?.quiz_calendar?.assessmentQuiz?.id)}</td>
                                    <td style={{cursor:"pointer"}}>
                                    {getStatus(quiz?.quiz_calendar?.assessmentQuiz?.id) === "Resume" ? (                                        
                                        <p style={{textDecoration: "underline", fontWeight:"600", cursor:"pointer"}} 
                                        onClick={() => { 
                                            const isPractice = quiz?.quiz_calendar?.assessmentQuiz?.type === "Practice" || quiz?.quiz_calendar?.assessmentQuiz?.type === "practice";
                                            window.location.href = isPractice
                                                ? "/editquizresult?id=" + getStatusId(quiz?.quiz_calendar?.assessmentQuiz?.id)
                                                : "/quiz?id=" + quiz?.quiz_calendar?.assessmentQuiz?.id + "&quiz=" + quiz?.id + "&resume=" + getStatusId(quiz?.quiz_calendar?.assessmentQuiz?.id);
                                        }}>
                                            Resume</p>
                                    ) : (
                                        <p style={{textDecoration: "underline", fontWeight:"600", cursor:"pointer"}} 
                                        onClick={() => {
                                            const isPractice = quiz?.quiz_calendar?.assessmentQuiz?.type === "Practice" || quiz?.quiz_calendar?.assessmentQuiz?.type === "practice";
                                            window.location.href = isPractice
                                                ? "/createpracticequiz?id=" + quiz?.quiz_calendar?.assessmentQuiz?.id + "&quiz=" + quiz?.id
                                                : "/quiz?id=" + quiz?.quiz_calendar?.assessmentQuiz?.id + "&quiz=" + quiz?.id;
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