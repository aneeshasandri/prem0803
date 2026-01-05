import { useEffect, useRef, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Pagination } from "react-bootstrap";

function EnrolledQuiz() {
    const [quizzes, setQuizzes] = useState([]);
    const [courseIds, setCourseIds] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [quizCalendarData, setQuizCalendarData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState({ key: 'updatedAt', direction: 'asc' });

    // Assessments pagination state
    const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
    const [currentPageAssessments, setCurrentPageAssessments] = useState(1);

    // Quiz Calendar pagination state
    const [organizationsPerPageQuizCalendar, setOrganizationsPerPageQuizCalendar] = useState(10);
    const [currentPageQuizCalendar, setCurrentPageQuizCalendar] = useState(1);

    const authorid = localStorage.getItem("authorid");
    const organizationid = localStorage.getItem("organizationid");

    const submissionStatuses = useRef({});

    useEffect(() => {
        setIsLoading(true);
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const response = await get('usercourseenrollment');
            console.log("Enrollment response", response.response);
            const allQuizzes = response.response.filter(admin =>
                admin.organization && admin.organization?.id === organizationid && 
                admin.user && admin.user.id === authorid && 
                admin.course.status === true &&
                admin.course?.type === "Quiz"
            );

            setQuizzes(allQuizzes);
            const courseIds = allQuizzes.map(quiz => quiz?.course.id);
            setCourseIds(courseIds);
            
            console.log("Enrolled Course IDs:", courseIds);

            await Promise.all([fetchAssessments(courseIds), fetchQuizCalendar()]);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching Quizzes:', error);
            setIsLoading(false);
        }
    };

    const fetchAssessments = async (courseIds) => {
        try {
            const response = await get('assessmentquiz');
            console.log("========================================");
        console.log("ENROLLED QUIZ DEBUG");
        console.log("========================================");
        console.log("Total assessments:", response.response.length);
        console.log("Enrolled Course IDs:", courseIds);
        console.log("Number of enrolled courses:", courseIds.length);
        
        // Find Test Python Quiz
        const testPython = response.response.find(a => a.title === "Test Python Quiz");
        if (testPython) {
            console.log("✅ FOUND Test Python Quiz!");
            console.log("  - Assessment ID:", testPython.id);
            console.log("  - Course ID:", testPython.course?.id);
            console.log("  - Organization:", testPython.organization);
            console.log("  - Type:", testPython.type);
            console.log("  - Is course enrolled?", courseIds.includes(testPython.course?.id));
        } else {
            console.log("❌ Test Python Quiz NOT FOUND in database");
        }
        console.log("========================================");
            
            // Get quiz calendar to check active dates
            const calendarResponse = await get('quizcalendar');
            const currentDate = new Date();
            currentDate.setHours(0, 0, 0, 0);
            
            console.log("Current Date:", currentDate);
            
            // Create a map of assessment IDs to their calendar status
            const assessmentCalendarMap = {};
            calendarResponse.response.forEach(item => {
                if (item.organization && item.organization?.id === organizationid && item.assessmentQuiz) {
                    const startDate = new Date(item.start_date);
                    startDate.setHours(0, 0, 0, 0);
                    
                    const endDate = new Date(item.end_date);
                    endDate.setHours(23, 59, 59, 999);
                    
                    // Quiz is active if current date is between start and end date
                    const isActive = currentDate >= startDate && currentDate <= endDate;
                    
                    const assessmentId = typeof item.assessmentQuiz === 'object' ? item.assessmentQuiz.id : item.assessmentQuiz;
                    
                    console.log('📅 Quiz Calendar Entry (Enrolled):', {
                        quizName: item.assessmentQuiz.title || item.assessmentQuiz,
                        assessmentId: assessmentId,
                        startDate: item.start_date,
                        endDate: item.end_date,
                        currentDate: currentDate.toISOString(),
                        isAfterStart: currentDate >= startDate,
                        isBeforeEnd: currentDate <= endDate,
                        isActive: isActive
                    });
                    
                    // CRITICAL FIX: If assessment already in map and is currently false, 
                    // update it to true if this entry is active (handles multiple calendar entries)
                    if (assessmentCalendarMap.hasOwnProperty(assessmentId)) {
                        // If current value is false but this entry is active, update to true
                        // This ensures if ANY calendar entry is active, the quiz shows
                        if (!assessmentCalendarMap[assessmentId] && isActive) {
                            assessmentCalendarMap[assessmentId] = true;
                        }
                        // If current value is already true, keep it true
                    } else {
                        assessmentCalendarMap[assessmentId] = isActive;
                    }
                }
            });
            
            console.log('Assessment Calendar Map (Enrolled):', assessmentCalendarMap);

            // Filter assessments - enrolled courses AND active in calendar
            const enrolledAssessments = response.response.filter(assessment => {
                const isEnrolled = courseIds.includes(assessment.course?.id);
                const isCorrectOrg = assessment.organization && assessment.organization === organizationid;
                const isCorrectType = assessment.type === 'normal' || assessment.type === 'Standard';
                
                // Check calendar status
                const assessmentId = assessment.id;
                const inCalendar = assessmentCalendarMap.hasOwnProperty(assessmentId);
                
                // If in calendar, check if active. If not in calendar, show by default (true)
                const isActiveInCalendar = inCalendar ? assessmentCalendarMap[assessmentId] : true;
                
               console.log('🔍 ENROLLED CHECK:', assessment.title, {
    assessmentId: assessment.id,
    courseId: assessment.course?.id,
    isEnrolled: isEnrolled,
    enrolledCourseIds: courseIds,
    inCalendar: inCalendar,
    isActiveInCalendar: isActiveInCalendar,
    isCorrectOrg: isCorrectOrg,
    isCorrectType: isCorrectType,
    willShow: isEnrolled && isCorrectOrg && isCorrectType && isActiveInCalendar
});
                
                // Show assessment if:
                // 1. Enrolled in course
                // 2. Correct organization
                // 3. Correct type
                // 4. Either not in calendar (default show) OR is active in calendar
                return isEnrolled && isCorrectOrg && isCorrectType && isActiveInCalendar;
            });

            enrolledAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAssessments(enrolledAssessments);
            
            console.log('Total Enrolled Assessments to Show:', enrolledAssessments.length);
            console.log('Enrolled Assessment Titles:', enrolledAssessments.map(a => a.title));
    
            const responsereports = await get('assessmentreports');
    
            responsereports.response.forEach(result => {
                if (enrolledAssessments.some(assessment => assessment.id === result.assessment.id)) {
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
    
            const responsereports = await get('assessmentreports');
    
            responsereports.response.forEach(result => {
                if (quizCalendarData.some(quiz => quiz?.quiz_calendar?.id === result.quiz_calendar?.id)) {
                    submissionStatuses.current[result.quiz_calendar?.id] = {
                        submissionStatus: result.submissionStatus,
                        reportId: result.id
                    };
                }
            });
        } catch (error) {
            console.error('Error fetching Quiz Calendar:', error);
        }
    };

    const filterAssessments = (assessments) => {
        return assessments.filter(assessment => {
            const typeText = assessment.type;
            
            return (
                assessment.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (assessment.course?.course_title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                typeText?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });
    };
    

    const filterQuizCalendar = (quizCalendarData) => {
        return quizCalendarData.filter(slot =>
            slot.quiz_calendar?.assessmentQuiz?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (slot.quiz_calendar?.assessmentQuiz?.course?.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    };

    const handleRowsPerPageChangeAssessments = (e) => {
        setOrganizationsPerPageAssessments(Number(e.target.value));
        setCurrentPageAssessments(1);
    };

    const handleRowsPerPageChangeQuizCalendar = (e) => {
        setOrganizationsPerPageQuizCalendar(Number(e.target.value));
        setCurrentPageQuizCalendar(1);
    };
    
    const getNestedValue = (obj, path) => path.split('.').reduce((o, key) => (o ? o[key] : null), obj);

    const sortData = (data) => {
        if (!sortConfig.key) return data;
    
        const sortedData = [...data].sort((a, b) => {
            const aValue = Number(getNestedValue(a, sortConfig.key)) || 0;
            const bValue = Number(getNestedValue(b, sortConfig.key)) || 0;
    
            if (typeof aValue === "number" && typeof bValue === "number") {
                return aValue - bValue;
            } else if (typeof aValue === "string" && typeof bValue === "string") {
                return aValue.localeCompare(bValue, undefined, { sensitivity: 'base' });
            } else {
                return 0;
            }
        });
    
        return sortConfig.direction === "asc" ? sortedData : sortedData.reverse();
    };
    
    const handleSort = (key) => {
        setSortConfig((prev) => {
            if (prev.key === key) {
                return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
            }
            return { key, direction: "asc" };
        });
    };
    
    const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
    const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
    const sortedAssessments = sortData(filterAssessments(assessments));
    const paginatedAssessments = sortedAssessments.slice(indexOfFirstAssessment, indexOfLastAssessment);

    const getStatusText = (assessmentReportId) => {
        const status = submissionStatuses.current[assessmentReportId];
        if (status?.submissionStatus === "saved") {
            return "Resume";
        } else if (status?.submissionStatus === "submitted") {
            return "Completed";
        } else {
            return "Take Quiz";
        }
    };
    
    const getStatusId = (id) => {
        const statusObj = submissionStatuses.current[id];
        return statusObj?.reportId || id;
    };
   
    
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
                <Col md={{span:2, offset:6}} className="form-group mb-4">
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

            {isLoading ? (
                <div className="text-center">
                    <Spinner animation="border" role="status">
                        <span className="sr-only">Loading...</span>
                    </Spinner>
                </div>
            ) : (
                <>
                    <Table className="table display data-table" striped hover responsive>
                        <thead>
                            <tr>
                                <th onClick={() => handleSort("title")}>
                                    Assessment Title {sortConfig.key === "title" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("course.course_title")}>
                                    Quiz Title {sortConfig.key === "course.course_title" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("difficultyLevel")}>
                                    Difficulty Level {sortConfig.key === "difficultyLevel" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("timer")}>
                                    Duration {sortConfig.key === "timer" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("averagePassPercentage")}>
                                    Pass Percentage {sortConfig.key === "averagePassPercentage" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("type")}>
                                    Type {sortConfig.key === "type" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th onClick={() => handleSort("updatedBy?.firstname || createdBy?.firstname")}>
                                    Instructor {sortConfig.key === "updatedBy?.firstname || createdBy?.firstname" && 
                                    (sortConfig.direction === "asc" ? "↑" : "↓")}
                                </th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedAssessments.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center">No Active Purchased Quizzes Available</td>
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
                                            {(assessment.updatedBy && `${assessment.updatedBy.firstname} ${assessment.updatedBy.lastname}`) || 
                                            (assessment.createdBy && `${assessment.createdBy.firstname} ${assessment.createdBy.lastname}`)}
                                        </td>
                                        <td>{getStatusText(assessment.id)}</td>
                                        <td style={{ cursor: "pointer" }}>
                                            {getStatusText(assessment.id) === "Resume" ? (
                                                <p style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }} onClick={() => window.location.href = `/EditResult?id=${getStatusId(assessment.id)}`}>
                                                    Resume Quiz
                                                </p>
                                            ) : getStatusText(assessment.id) === "Completed" ? null : (
                                                <p style={{ textDecoration: "underline", fontWeight: "600", cursor: "pointer" }} onClick={() => { window.location.href = "/quiz?id=" + assessment.id }}>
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
                </>
            )}
        </DashboardContent>
    );
}

export default EnrolledQuiz;