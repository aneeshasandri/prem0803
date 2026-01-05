import { useEffect, useRef, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get, post } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Pagination, Modal } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";

function AvailableQuiz() {
    const [quizzes, setQuizzes] = useState([]);
    const [courseIds, setCourseIds] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const authorId = localStorage.getItem("authorid");
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [userDetails, setUserDetails] = useState(null);
    const [sortColumn, setSortColumn] = useState("");
    const [sortOrder, setSortOrder] = useState("asc");
    const [organizationsPerPageAssessments, setOrganizationsPerPageAssessments] = useState(10);
    const [currentPageAssessments, setCurrentPageAssessments] = useState(1);
    const [showTransactionModal, setShowTransactionModal] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [paymentMode, setPaymentMode] = useState('');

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

            const enrolledQuizzes = response.response.filter(admin =>
                admin.organization && admin.organization?.id === organizationid && 
                admin.user && admin.user.id === authorid && 
                admin.status === true && 
                admin.course.role?.slug !== 'superadmin'
            );
            
            setQuizzes(enrolledQuizzes);
            const courseIds = enrolledQuizzes.map(quiz => quiz?.course.id);
            setCourseIds(courseIds);

            console.log("=== ENROLLED COURSES ===");
            console.log("Enrolled Course IDs:", courseIds);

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
            
            // Get quiz calendar to check active dates
            const calendarResponse = await get('quizcalendar');
            const currentDate = new Date();
            currentDate.setHours(0, 0, 0, 0);
            
            console.log("=== AVAILABLE QUIZ CALENDAR CHECK ===");
            console.log("Current Date:", currentDate.toISOString());
            console.log("Current Date (readable):", currentDate.toLocaleString());
            
            // Create a map of assessment IDs to their calendar status
            const assessmentCalendarMap = {};
            calendarResponse.response.forEach(item => {
                if (item.organization && item.organization?.id === organizationid && item.assessmentQuiz) {
                    const startDate = new Date(item.start_date);
                    startDate.setHours(0, 0, 0, 0);
                    
                    const endDate = new Date(item.end_date);
                    endDate.setHours(23, 59, 59, 999);
                    
                    // Quiz is active ONLY if current date is BETWEEN start and end date
                    const isActive = currentDate >= startDate && currentDate <= endDate;
                    
                    const assessmentId = typeof item.assessmentQuiz === 'object' ? item.assessmentQuiz.id : item.assessmentQuiz;
                    
                    console.log('📅 Calendar Entry:', {
                        quizName: item.assessmentQuiz.title || item.assessmentQuiz,
                        assessmentId: assessmentId,
                        startDate: startDate.toISOString(),
                        endDate: endDate.toISOString(),
                        currentDate: currentDate.toISOString(),
                        isAfterStart: currentDate >= startDate,
                        isBeforeEnd: currentDate <= endDate,
                        isActive: isActive
                    });
                    
                    // If assessment is already in map, keep it active if ANY entry is active
                    if (assessmentCalendarMap[assessmentId]) {
                        assessmentCalendarMap[assessmentId] = assessmentCalendarMap[assessmentId] || isActive;
                    } else {
                        assessmentCalendarMap[assessmentId] = isActive;
                    }
                }
            });
            
            console.log('📋 Assessment Calendar Map:', assessmentCalendarMap);

            // Filter assessments
            const nonEnrolledAssessments = response.response.filter(assessment => {
                const isNotEnrolled = !courseIds.includes(assessment.course?.id);
                const isCorrectOrg = assessment.organization && assessment.organization === organizationid;
                const isCorrectType = assessment.type === 'normal' || assessment.type === 'Standard';
                
                // Check calendar status
                const assessmentId = assessment.id;
                const inCalendar = assessmentCalendarMap.hasOwnProperty(assessmentId);
                const isActiveInCalendar = inCalendar ? assessmentCalendarMap[assessmentId] : true;
                
                console.log('🔍 Checking Assessment:', {
                    title: assessment.title,
                    assessmentId: assessmentId,
                    courseId: assessment.course?.id,
                    isNotEnrolled: isNotEnrolled,
                    enrolledCourseIds: courseIds,
                    inCalendar: inCalendar,
                    isActiveInCalendar: isActiveInCalendar,
                    isCorrectOrg: isCorrectOrg,
                    isCorrectType: isCorrectType,
                    willShow: isNotEnrolled && isCorrectOrg && isCorrectType && isActiveInCalendar
                });
                
                // Show assessment if:
                // 1. Not enrolled
                // 2. Correct organization
                // 3. Correct type
                // 4. Either not in calendar (default show) OR is active in calendar (between start and end date)
                return isNotEnrolled && isCorrectOrg && isCorrectType && isActiveInCalendar;
            });

            nonEnrolledAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAssessments(nonEnrolledAssessments);
            
            console.log("✅ Total Available Assessments:", nonEnrolledAssessments.length);
            console.log("📝 Available Assessment Titles:", nonEnrolledAssessments.map(a => a.title));

            const responsereports = await get('assessmentreports');
            responsereports.response.forEach(result => {
                if (nonEnrolledAssessments.some(assessment => assessment.id === result.assessment.id)) {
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

    const filterAssessments = (assessments) => {
        return assessments.filter(assessment => {
            const search = searchTerm.toLowerCase();
    
            const title = assessment.title?.toLowerCase() || "";
            const courseTitle = assessment.course?.course_title?.toLowerCase() || "";
            const difficultyLevel = assessment.difficultyLevel?.toString() || "";
            const duration = assessment.timer?.toString() || "";
            const passPercentage = assessment.averagePassPercentage?.toString() || "";
            const typeText = (assessment.type)?.toLowerCase() || "";
            const instructor = `${assessment.updatedBy?.firstname || assessment.createdBy?.firstname || ""} ${assessment.updatedBy?.lastname || assessment.createdBy?.lastname || ""}`.toLowerCase();
    
            return (
                title.includes(search) ||
                courseTitle.includes(search) ||
                difficultyLevel.includes(search) ||
                duration.includes(search) ||
                passPercentage.includes(search) ||
                typeText.includes(search) ||
                instructor.includes(search)
            );
        });
    };
    
    const getNestedValue = (obj, path) => {
        return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
    };

    const handleSort = (column) => {
        const order = sortColumn === column && sortOrder === "asc" ? "desc" : "asc";
        setSortColumn(column);
        setSortOrder(order);
    };
    
    const sortedAssessments = [...assessments].sort((a, b) => {
        if (sortColumn === "createdBy") {
            const nameA = `${a.updatedBy?.firstname || a.createdBy?.firstname || ''} ${a.updatedBy?.lastname || a.createdBy?.lastname || ''}`.toLowerCase();
            const nameB = `${b.updatedBy?.firstname || b.createdBy?.firstname || ''} ${b.updatedBy?.lastname || b.createdBy?.lastname || ''}`.toLowerCase();
            return sortOrder === "asc" ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
        }
        
        const valueA = getNestedValue(a, sortColumn);
        const valueB = getNestedValue(b, sortColumn);
    
        const isNumericColumn = ["averagePassPercentage", "timer"].includes(sortColumn);
        const numA = isNumericColumn ? parseFloat(valueA) || 0 : valueA?.toString().toLowerCase();
        const numB = isNumericColumn ? parseFloat(valueB) || 0 : valueB?.toString().toLowerCase();
    
        if (numA < numB) return sortOrder === "asc" ? -1 : 1;
        if (numA > numB) return sortOrder === "asc" ? 1 : -1;
        return 0;
    });

    const handleRowsPerPageChangeAssessments = (e) => {
        setOrganizationsPerPageAssessments(Number(e.target.value));
        setCurrentPageAssessments(1);
    };

    const indexOfLastAssessment = currentPageAssessments * organizationsPerPageAssessments;
    const indexOfFirstAssessment = indexOfLastAssessment - organizationsPerPageAssessments;
    const filteredAssessments = filterAssessments(sortedAssessments);
    const paginatedAssessments = filteredAssessments.slice(indexOfFirstAssessment, indexOfLastAssessment);
    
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

    const fetchUserDetails = async (authorId) => {
        try {
            const response = await get(`users/${authorId}`);
            setUserDetails(response.response);
        } catch (error) {
            console.error('Error fetching user details:', error);
        }
    };

    const handleClosePaymentModal = () => {
        setShowPaymentModal(false);
    };

    const handlePayment = () => {
        setShowTransactionModal(true);
        setShowPaymentModal(false);
    };
    
    const handleTransactionSubmit = async () => {
        const enrollmentData = {
            name: userDetails.firstname,
            user: userDetails.id,
            course: selectedCourse.id,
            organization: userDetails.organization?.id,
            transaction_id: transactionId,
            paymentMode: paymentMode,
            paymentType: 'offline',
            subscription: null,
            courseCalendarTimeSlots: null
        };
    
        const enrollmentRes = await post('usercourseenrollment', enrollmentData);
    
        if (enrollmentRes.statusCode === 201) {
            const username = localStorage.getItem("authorname");
            const useremail = localStorage.getItem("authoremail");
            const websiteUrl = localStorage.getItem("websiteUrl");
            const currentDate = new Date();
            const readableDate = currentDate.toLocaleString();
    
            const paymentInvoice = await post('usercourseenrollment/send-payment-course-invoice-email', {
                studentName: username,
                studentEmail: useremail,
                course_title: selectedCourse.course_title,
                thumbnail: selectedCourse.thumbnail,
                course_description: selectedCourse.course_description,
                transaction_id: transactionId,
                payment_date: readableDate,
                amount: selectedCourse.price,
                courseLink: websiteUrl + `/lms?id=${selectedCourse.id}`,
                logo: selectedCourse.thumbnail
            });
    
            if (paymentInvoice.statusCode === 201) {
                setShowTransactionModal(false);
                toast.success("Your course enrollment has been successfully completed.");

                setTimeout(() => {
                    window.location.href = `/lms?id=${selectedCourse.id}`;
                }, 3000);
            }
        }
    };
    
    return (
        <DashboardContent pageTitle="Available Quizzes">
            <Row className='d-flex justify-content-end mb-5 align-items-center'>
                <Col md={4} className="form-group my-4">
                    <Form.Control
                        type="text"
                        placeholder="Search Quizzes..."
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

            {isLoading ? (
                <div className="text-center">
                    <Spinner animation="border" role="status">
                        <span className="sr-only">Loading...</span>
                    </Spinner>
                </div>
            ) : (
                <>
                    {paginatedAssessments.length === 0 ? (
                        <div className="text-center my-5">
                            <p>No active quizzes available for enrollment at this time.</p>
                        </div>
                    ) : (
                        <>
                            <Table className="table display data-table" striped hover responsive>
                                <thead>
                                    <tr>
                                        <th onClick={() => handleSort("title")}>
                                            Assessment Title {sortColumn === "title" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("course.course_title")}>
                                            Quiz Title {sortColumn === "course.course_title" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("difficultyLevel")}>
                                            Difficulty Level {sortColumn === "difficultyLevel" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("timer")}>
                                            Duration {sortColumn === "timer" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("averagePassPercentage")}>
                                            Pass Percentage {sortColumn === "averagePassPercentage" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("type")}>
                                            Type {sortColumn === "type" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th onClick={() => handleSort("updatedBy || createdBy")}>
                                            Instructor {sortColumn === "updatedBy || createdBy" && (sortOrder === "asc" ? "↑" : "↓")}
                                        </th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAssessments.map((assessment, index) => (
                                        <tr key={index}>
                                            <td>{assessment.title}</td>
                                            <td>{assessment.course?.course_title}</td>
                                            <td>{assessment.difficultyLevel}</td>
                                            <td>{assessment.timer}</td>
                                            <td>{assessment.averagePassPercentage}</td>
                                            <td>{assessment.type}</td>
                                            <td>
                                                {assessment.updatedBy?.firstname || assessment.createdBy?.firstname} {assessment.updatedBy?.lastname || assessment.createdBy?.lastname}
                                            </td>
                                            <td>
                                                {assessment.course && (
                                                    <Button 
                                                        className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark" 
                                                        onClick={() => {
                                                            setSelectedCourse(assessment.course); 
                                                            fetchUserDetails(authorId); 
                                                            setShowPaymentModal(true);
                                                        }}
                                                    >
                                                        Enroll
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                            {renderPagination(filteredAssessments.length, organizationsPerPageAssessments, currentPageAssessments, setCurrentPageAssessments)}
                        </>
                    )}
                </>
            )}

            <Modal show={showPaymentModal} onHide={handleClosePaymentModal}>
                <Modal.Header className="d-flex justify-content-between">
                    <Modal.Title>Payment Required</Modal.Title>
                    <Button variant="link" onClick={handleClosePaymentModal} style={{ border: 'none', boxShadow: 'none' }}>
                        <i className='fa fa-close'></i>
                    </Button>
                </Modal.Header>
                <Modal.Body className="py-5">
                    {selectedCourse && <p className="text-center">Course Name: {selectedCourse?.course_title}</p>}
                    {selectedCourse && <p className="text-center">Amount: {selectedCourse?.price}</p>}

                    <div className="d-flex justify-content-around pt-5">
                        <RazorpayButton course={selectedCourse} userDetails={userDetails} />
                        <Button 
                            onClick={handlePayment} 
                            className='secondary-btn'
                        >
                            Cash Pay
                        </Button>
                    </div>
                </Modal.Body>
            </Modal>

            <Modal show={showTransactionModal} onHide={() => setShowTransactionModal(false)}>
                <Modal.Header>
                    <Modal.Title>Enter Transaction Details</Modal.Title>
                    <Button variant="link" onClick={() => setShowTransactionModal(false)}>
                        <i className='fa fa-close'></i>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3 form-group">
                        <Form.Label>Mode Of Payment</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Mode Of Payment" 
                            className="form-control"
                            value={paymentMode}
                            onChange={(e) => setPaymentMode(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Form.Group className="mb-3 form-group">
                        <Form.Label>Transaction ID</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Transaction ID" 
                            className="form-control"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Button 
                        onClick={handleTransactionSubmit}
                        className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                        disabled={!transactionId}
                    >
                        Submit
                    </Button>
                </Modal.Body>
            </Modal>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </DashboardContent>
    );
}

export default AvailableQuiz;