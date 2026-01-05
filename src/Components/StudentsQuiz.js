import React, { useEffect, useRef, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Pagination, Alert } from "react-bootstrap";

function StudentsQuiz() {
    const [quizzes, setQuizzes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [organizationsPerPage, setOrganizationsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" }); // Sorting configuration
    const organizationid = localStorage.getItem("organizationid");
    // useEffect(() => {
    //     if (quizzes.length > 0) {
    //         const sortedQuizzes = [...quizzes].sort((a, b) => {
    //             const dateA = new Date(a.createdAt);
    //             const dateB = new Date(b.createdAt);
    //             return dateB - dateA;
    //         });
    //         setQuizzes(sortedQuizzes);
    //     }
    // }, [quizzes]);
    
    const submissionStatuses = useRef({});
    const handleSort = (key) => {
        const direction = sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
        setSortConfig({ key, direction });
    
        const sortedQuizzes = [...quizzes].sort((a, b) => {

            if (!key) {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }
            
            let aValue = "";
            let bValue = "";
    
            if (key === "studentName") {
                // Sort alphabetically, even if multiple students are listed
                aValue = a.studentName ? a.studentName.split(',').map(name => name.trim().toLowerCase()).sort().join(', ') : '';
                bValue = b.studentName ? b.studentName.split(',').map(name => name.trim().toLowerCase()).sort().join(', ') : '';
            } else if (key === "instructorName") {
                aValue = a.updatedBy 
                    ? `${a.updatedBy?.firstname} ${a.updatedBy?.lastname}`.toLowerCase()
                    : a.createdBy 
                        ? `${a.createdBy?.firstname} ${a.createdBy?.lastname}`.toLowerCase()
                        : '';
                bValue = b.updatedBy
                    ? `${b.updatedBy?.firstname} ${b.updatedBy?.lastname}`.toLowerCase()
                    : b.createdBy
                        ? `${b.createdBy?.firstname} ${b.createdBy?.lastname}`.toLowerCase()
                        : '';
            } else if (key === "course") {
                // Sort by course_title
                aValue = a.course?.course_title?.toLowerCase() || "";
                bValue = b.course?.course_title?.toLowerCase() || "";
            } else if (key === "duration") {
                // Sort by numerical duration (handle missing values)
                aValue = a.duration || 0; // Default to 0 if undefined
                bValue = b.duration || 0;
            } else if (key === "averagePassPercentage") {
                // Sort by numerical pass percentage (handle missing values)
                aValue = a.averagePassPercentage || 0; // Default to 0 if undefined
                bValue = b.averagePassPercentage || 0;
            } else if (key === "difficultyLevel") {
                // Sort alphabetically by difficulty level
                aValue = a.difficultyLevel || "";
                bValue = b.difficultyLevel || "";
            } else if (key === "timer") {
                // Sort numerically by timer (handle missing values)
                aValue = a.timer || 0; // Default to 0 if undefined
                bValue = b.timer || 0;
            } else if (key === "createdAt") {
                // Sort by date
                aValue = new Date(a.createdAt);
                bValue = new Date(b.createdAt);
            } else {
                // Default alphabetical sorting for other fields
                aValue = a[key]?.toString().toLowerCase() || "";
                bValue = b[key]?.toString().toLowerCase() || "";
            }
    
            if (direction === "asc") {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });
    
        setQuizzes(sortedQuizzes);
        setCurrentPage(1); // Reset to the first page after sorting
    };
    
    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        setIsLoading(true);
        try {
            const response = await get('usercourseenrollment');
            debugger
            const allQuizzes = response.response.filter(admin => admin.organization?.id === organizationid)
                                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            const courseIds = allQuizzes.map(quiz => quiz?.course.id);
            await Promise.all([fetchAssessments(courseIds), fetchQuizCalendar()]);
            
        } catch (error) {
            console.error('Error fetching Quizzes:', error);
            setError("Failed to fetch quizzes. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAssessments = async (courseIds) => {
        try {
            const response = await get('assessmentquiz');
            const assessments = response.response.filter(assessment => courseIds.includes(assessment?.course?.id));
    
            const responseusers = await get('usercourseenrollment');
            const organizationid = localStorage.getItem("organizationid");
            const userCourseEnrollment = responseusers.response.filter(admin => admin.organization?.id === organizationid);
    
            const studentNamesByCourseId = userCourseEnrollment.reduce((acc, enrollment) => {
                const courseId = enrollment.course?.id;
                if (!acc[courseId]) acc[courseId] = [];
                acc[courseId].push(`${enrollment.user?.firstname} ${enrollment.user?.lastname}`);
                return acc;
            }, {});
    
            const newQuizzes = assessments.map(assessment => ({
                ...assessment,
                type: "Assessment",
                studentName: studentNamesByCourseId[assessment?.course?.id]?.join(', ') || 'N/A',
                instructorName: assessment?.updatedBy
                        ? `${assessment?.updatedBy?.firstname} ${assessment?.updatedBy?.lastname}`
                        : assessment?.createdBy
                            ? `${assessment?.createdBy?.firstname} ${assessment?.createdBy?.lastname}`
                            : 'N/A',
                courseTitle: assessment?.course?.course_title || 'N/A', // Add courseTitle here
            }));
    debugger
    setQuizzes(prevQuizzes => {
        const combinedQuizzes = [...prevQuizzes, ...newQuizzes];
        return combinedQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
            // if (quizzes.length > 0) {
            //     const sortedQuizzes = [...quizzes].sort((a, b) => {
            //         const dateA = new Date(a.createdAt);
            //         const dateB = new Date(b.createdAt);
            //         return dateB - dateA;
            //     });
            //     setQuizzes(sortedQuizzes);
            // }
        } catch (error) {
            console.error('Error fetching assessments:', error);
            setError("Failed to fetch assessments.");
        }
    };
    
    const fetchQuizCalendar = async () => {
        try {
            const quizcalendarresponse = await get('/quizcalendartimeslot');
            const quizCalendarData = quizcalendarresponse.response.filter(quiz => quiz?.quiz_calendar?.organization === organizationid);
    
            const courseIds = [...new Set(quizCalendarData.map(quiz => quiz?.quiz_calendar?.assessmentQuiz?.course))];
            const courseDetails = await Promise.all(
                courseIds.map(async courseId => {
                    if (!courseId) return null;
                    const courseResponse = await get(`courses/${courseId}`);
                    return {
                        courseId,
                        title: courseResponse.response?.course_title,
                    };
                })
            );
    
            const courseMap = courseDetails.reduce((acc, course) => {
                if (course) acc[course.courseId] = course.title;
                return acc;
            }, {});
    // Fetch all unique instructor IDs
    const instructorIds = [...new Set(quizCalendarData.map(quiz => quiz.updatedBy || quiz.createdBy))];
        
    // Fetch instructor details
    const instructorDetails = await Promise.all(
        instructorIds.map(async id => {
            if (!id) return null;
            const userResponse = await get(`users/${id}`);
            return {
                id,
                firstname: userResponse.response.firstname,
                lastname: userResponse.response.lastname
            };
        })
    );
     // Create instructor lookup map
     const instructorMap = instructorDetails.reduce((acc, instructor) => {
        if (instructor) acc[instructor.id] = instructor;
        return acc;
    }, {});
            const newQuizzes = quizCalendarData.map(quiz => ({
                ...quiz,
                type: "Quiz Calendar",
                studentName: quiz?.subscribed_students
                    ? quiz?.subscribed_students.map(student => `${student.firstname} ${student.lastname}`).join(', ')
                    : 'N/A',
                instructorName: instructorMap[quiz.updatedBy]
                    ? `${instructorMap[quiz.updatedBy].firstname} ${instructorMap[quiz.updatedBy].lastname}`
                    : instructorMap[quiz.createdBy]
                        ? `${instructorMap[quiz.createdBy].firstname} ${instructorMap[quiz.createdBy].lastname}`
                        : 'N/A',
                courseTitle: courseMap[quiz?.quiz_calendar?.assessmentQuiz?.course] || 'N/A', // Ensure courseTitle is mapped here
            }));
    debugger
    setQuizzes(prevQuizzes => {
        const combinedQuizzes = [...prevQuizzes, ...newQuizzes];
        return combinedQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
        } catch (error) {
            console.error('Error fetching Quiz Calendar:', error);
            setError("Failed to fetch quiz calendar.");
        }
    };
    
    const filterQuizzes = (quizzes) => {
        return quizzes.filter(quiz => {
            const search = searchTerm.toLowerCase();
            
            return (
                (quiz?.title && quiz?.title.toLowerCase().includes(search)) ||
                (quiz?.courseTitle && quiz?.courseTitle.toLowerCase().includes(search)) || // For courseTitle
                (quiz?.studentName && quiz?.studentName.toLowerCase().includes(search)) ||
                (quiz?.instructorName && quiz?.instructorName.toLowerCase().includes(search)) ||
                (quiz?.difficultyLevel && quiz?.difficultyLevel.toLowerCase().includes(search)) ||
                (quiz?.timer && quiz?.timer.toString().includes(search)) || // Handle numerical values
                (quiz?.averagePassPercentage && quiz?.averagePassPercentage.toString().includes(search)) || // Handle numerical values
                (quiz?.quiz_calendar?.assessmentQuiz?.title &&
                    quiz?.quiz_calendar?.assessmentQuiz?.title.toLowerCase().includes(search)) // For nested title
            );
        });
    };
    

    const handleRowsPerPageChange = (e) => {
        setOrganizationsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const getStatusText = (quizId) => {
        const status = submissionStatuses.current[quizId];
        return status?.submissionStatus === "saved" ? "Resume"
             : status?.submissionStatus === "submitted" ? "Completed"
             : "Take Quiz";
    };

    const indexOfLastQuiz = currentPage * organizationsPerPage;
    const indexOfFirstQuiz = indexOfLastQuiz - organizationsPerPage;
    const paginatedQuizzes = filterQuizzes(quizzes).slice(indexOfFirstQuiz, indexOfLastQuiz);

    const getPageNumbers = () => {
        const totalPages = Math.ceil(filterQuizzes(quizzes).length / organizationsPerPage);
        const pageNumbers = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            const startPage = Math.max(1, currentPage - 2);
            const endPage = Math.min(totalPages, currentPage + 2);

            if (startPage > 1) pageNumbers.push(1, '...');
            for (let i = startPage; i <= endPage; i++) {
                pageNumbers.push(i);
            }
            if (endPage < totalPages) pageNumbers.push('...', totalPages);
        }
        return pageNumbers;
    };

    const handlePrevious = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const handleNext = () => {
        if (currentPage < Math.ceil(filterQuizzes(quizzes).length / organizationsPerPage)) setCurrentPage(currentPage + 1);
    };

    if (isLoading) return <Spinner animation="border" />;

    return (
        <DashboardContent pageTitle="Quiz Students">
            {error && <Alert variant="danger">{error}</Alert>}
            <Row>
                <Col md={4} className="form-group my-4">
                    <Form.Control
                        type="text"
                        placeholder="Search Quizzes..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="mb-3 form-control"
                    />
                </Col>
            </Row>

            <Row className='d-flex justify-content-end mb-5 align-items-center'>
                <Col md={{ span: 2, offset: 6 }} className="form-group mb-4">
                    <Form.Label>Rows</Form.Label>
                    <Form.Control as="select" value={organizationsPerPage} onChange={handleRowsPerPageChange}>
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
            <th onClick={() => handleSort("title")}>Title </th>
            <th onClick={() => handleSort("courseTitle")}>Course Title</th>
            <th onClick={() => handleSort("studentName")}>Student</th>
            <th onClick={() => handleSort("instructorName")}>Instructor </th>
            <th onClick={() => handleSort("difficultyLevel")}>Difficulty </th>
            <th onClick={() => handleSort("timer")}>Duration </th>
            <th onClick={() => handleSort("averagePassPercentage")}>Pass % </th>
        </tr>
    </thead>
    <tbody>
        {paginatedQuizzes.length === 0 ? (
            <tr>
                <td colSpan="9" className="text-center">No Quizzes Available</td>
            </tr>
        ) : (
            paginatedQuizzes.map((quiz, index) => {
                // Separate each student into their own row
                return quiz?.studentName.split(',').map((student, studentIndex) => (
                    <tr key={`${index}-${studentIndex}`}>
                        <td>{quiz?.title ? quiz?.title : quiz?.quiz_calendar?.assessmentQuiz?.title }</td>
                        <td>{quiz?.courseTitle ? quiz?.courseTitle : quiz?.course?.course_title }</td>
                        <td>{student}</td>
                        <td>{quiz?.instructorName ? quiz?.instructorName : quiz?.quiz_calendar?.assessmentQuiz.instructorName}</td>
                        <td>{quiz?.difficultyLevel ? quiz?.difficultyLevel : quiz?.quiz_calendar?.assessmentQuiz.difficultyLevel}</td>
                        <td>{quiz?.timer ? quiz?.timer : quiz?.quiz_calendar?.assessmentQuiz.timer}</td>
                        <td>{quiz?.averagePassPercentage ? quiz?.averagePassPercentage : quiz?.quiz_calendar?.assessmentQuiz.averagePassPercentage}</td>
                        {/* <td>{getStatusText(quiz?.id)}</td> */}
                    </tr>
                ));
            })
        )}
    </tbody>
</Table>


            <nav className='d-flex justify-content-end my-5 align-items-center'>
                <Button className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`} onClick={handlePrevious} disabled={currentPage === 1}>
                    Previous
                </Button>
                <ul className="pagination">
                    {getPageNumbers().map((pageNumber, index) => (
                        <li key={index} className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}>
                            {pageNumber === '...' ? (
                                <span className="page-link">...</span>
                            ) : (
                                <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
                            )}
                        </li>
                    ))}
                </ul>
                <Button className={`btn plain-btn ${currentPage === Math.ceil(filterQuizzes(quizzes).length / organizationsPerPage) ? 'disabled' : ''}`} onClick={handleNext} disabled={currentPage === Math.ceil(filterQuizzes(quizzes).length / organizationsPerPage)}>
                    Next
                </Button>
            </nav>
        </DashboardContent>
    );
}

export default StudentsQuiz;
