import { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get, post } from "./rest";
import { Button, Table, Spinner, Form, Row, Col } from "react-bootstrap";

function AvailableCourses() {
    const [courses, setCourses] = useState([]); 
    const [remainingCourses, setRemainingCourses] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);
    const [itemsPerPage, setItemsPerPage] = useState(6); 
    const [currentPage, setCurrentPage] = useState(1); 
    const [totalPages, setTotalPages] = useState(1); 
    const [searchTerm, setSearchTerm] = useState(""); 
    const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
 
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    
        const sortedCourses = sortCourses(remainingCourses, key, direction);
        setRemainingCourses(sortedCourses);
    };
    
    useEffect(() => {
        if (remainingCourses.length > 0) {
            // Can sort by default if needed
        }
    }, [remainingCourses]);
    
    const sortCourses = (courses, key, direction) => {
        return [...courses].sort((a, b) => {
            const valueA = key === 'instructor'
                ? `${a.updatedBy?.firstname || a.createdBy?.firstname || ''} ${a.updatedBy?.lastname || a.createdBy?.lastname || ''}`.toLowerCase()
                : a[key]?.toString().toLowerCase() || '';
    
            const valueB = key === 'instructor'
                ? `${b.updatedBy?.firstname || b.createdBy?.firstname || ''} ${b.updatedBy?.lastname || b.createdBy?.lastname || ''}`.toLowerCase()
                : b[key]?.toString().toLowerCase() || '';
    
            if (valueA < valueB) return direction === 'asc' ? -1 : 1;
            if (valueA > valueB) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    };
        
    const authorid = localStorage.getItem("authorid");

    useEffect(() => {
        setIsLoading(true);
        fetchCourses();
    }, []);

    useEffect(() => {
        setTotalPages(Math.ceil(remainingCourses.length / itemsPerPage));
    }, [remainingCourses, itemsPerPage]);

    const fetchCourses = async () => {
        try {
            const response = await get("usercourseenrollment");
            const organizationid = localStorage.getItem("organizationid");

            // Get all enrolled courses for this user
            const allCourses = response.response.filter(
                admin =>
                    admin.organization &&
                    admin.organization.id === organizationid &&
                    admin.user &&
                    admin.user.id === authorid
            );

            setCourses(allCourses);

            // Get all courses
            const cresponse = await get("courses");
            
            // Get course calendar to check dates
            const calendarResponse = await get("coursecalendar");
            const currentDate = new Date();
            currentDate.setHours(0, 0, 0, 0); // Set to start of day for comparison
            
            // Create a map of course IDs to their calendar status
            const courseCalendarMap = {};
            calendarResponse.response.forEach(item => {
                if (item.organization && item.organization?.id === organizationid && item.course) {
                    const endDate = new Date(item.end_date);
                    endDate.setHours(23, 59, 59, 999); // Set to end of day
                    const isActive = endDate >= currentDate;
                    
                    // Get course ID - handle both string and object formats
                    const courseId = typeof item.course === 'object' ? item.course.id : item.course;
                    
                    console.log('Calendar Entry:', {
                        courseName: item.course.course_title || item.course,
                        courseId: courseId,
                        endDate: item.end_date,
                        isActive: isActive
                    });
                    
                    // If course ID is already in map, keep it active if any entry is active
                    if (courseCalendarMap[courseId]) {
                        courseCalendarMap[courseId] = courseCalendarMap[courseId] || isActive;
                    } else {
                        courseCalendarMap[courseId] = isActive;
                    }
                }
            });
            
            console.log('Course Calendar Map:', courseCalendarMap);

            // Filter remaining courses
            const remainingCoursesList = cresponse.response.filter(
                remainingCourse => {
                    // Check if already enrolled
                    const isEnrolled = allCourses.some(
                        enrolledCourse => enrolledCourse.course.id === remainingCourse.id
                    );
                    
                    // Basic course requirements
                    const meetsBasicRequirements = 
                        remainingCourse.organization &&
                        remainingCourse.organization === organizationid && 
                        remainingCourse.isDraft === false && 
                        remainingCourse.isPublished === true &&
                        remainingCourse.type !== 'Quiz';
                    
                    // Check calendar status
                    const courseId = remainingCourse.id;
                    const inCalendar = courseCalendarMap.hasOwnProperty(courseId);
                    const isActiveInCalendar = inCalendar ? courseCalendarMap[courseId] : true;
                    
                    console.log('Checking Course:', {
                        courseName: remainingCourse.course_title,
                        courseId: courseId,
                        inCalendar: inCalendar,
                        isActiveInCalendar: isActiveInCalendar,
                        willShow: !isEnrolled && meetsBasicRequirements && isActiveInCalendar
                    });
                    
                    // Show course if:
                    // 1. Not enrolled
                    // 2. Meets basic requirements
                    // 3. Either not in calendar OR is active in calendar
                    return !isEnrolled && meetsBasicRequirements && isActiveInCalendar;
                }
            );

            setRemainingCourses(remainingCoursesList);
            setIsLoading(false);
        } catch (error) {
            console.error("Error fetching courses:", error);
            setIsLoading(false);
        }
    };

    const filterCourses = courses => {
        return courses.filter(course => {
            const title = course?.course_title.toLowerCase();
            return title.includes(searchTerm.toLowerCase());
        });
    };

    const paginateCourses = pageNumber => {
        setCurrentPage(pageNumber);
    };

    const getPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            if (currentPage <= 3) {
                pageNumbers.push(1, 2, 3, "...", totalPages);
            } else if (currentPage > totalPages - 3) {
                pageNumbers.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
            } else {
                pageNumbers.push(
                    1,
                    "...",
                    currentPage - 1,
                    currentPage,
                    currentPage + 1,
                    "...",
                    totalPages
                );
            }
        }

        return pageNumbers;
    };

    const currentVisibleCourses = filterCourses(remainingCourses).slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    
    const handleRowsPerPageChange = e => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    return (
        <DashboardContent pageTitle="Available Courses">
            {isLoading ? (
                <div className="text-center">
                    <Spinner animation="border" role="status">
                        <span className="sr-only">Loading...</span>
                    </Spinner>
                </div>
            ) : (
                <>
                    <Row className="align-items-center">
                        <Col md={4} className="form-group my-4">
                            <Form.Control
                                type="text"
                                placeholder="Search Courses..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="mb-3 form-control"
                            />
                        </Col>
                        <Col md={{ span: 1, offset: 7 }} className="form-group mb-4">
                            <Form.Label>Rows</Form.Label>
                            <Form.Control
                                as="select"
                                value={itemsPerPage}
                                onChange={handleRowsPerPageChange}
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </Form.Control>
                        </Col>
                    </Row>

                    {currentVisibleCourses.length === 0 ? (
                        <div className="text-center my-5">
                            <p>No active courses available for enrollment at this time.</p>
                        </div>
                    ) : (
                        <>
                            <Table>
                                <thead>
                                    <tr>
                                        <th>Thumbnail</th>
                                        <th onClick={() => handleSort('course_title')} style={{ cursor: 'pointer' }}>
                                            Title {sortConfig.key === 'course_title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th onClick={() => handleSort('instructor')} style={{ cursor: 'pointer' }}>
                                            Instructor {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentVisibleCourses.map((course, index) => (
                                        <tr key={index}>
                                            <td>
                                                <img
                                                    src={course.thumbnail}
                                                    alt={course.course_title}
                                                    style={{ width: "100px" }}
                                                />
                                            </td>
                                            <td>{course.course_title}</td>
                                            <td>
                                                {course.updatedBy 
                                                    ? `${course.updatedBy.firstname} ${course.updatedBy.lastname}`
                                                    : `${course.createdBy?.firstname} ${course.createdBy?.lastname}`}
                                            </td>
                                            <td>
                                                <Button
                                                    className="secondary-btn"
                                                    onClick={() =>
                                                        (window.location.href =
                                                            "/lms?id=" + course.id)
                                                    }
                                                >
                                                    Enroll
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>

                            {/* Pagination Controls */}
                            <nav className="d-flex justify-content-end my-5 align-items-center">
                                <Button
                                    className={`btn plain-btn ${
                                        currentPage === 1 ? "disabled" : ""
                                    }`}
                                    onClick={() => paginateCourses(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </Button>
                                <ul className="pagination">
                                    {getPageNumbers().map((pageNumber, index) => (
                                        <li
                                            key={index}
                                            className={`page-item ${
                                                currentPage === pageNumber ? "active" : ""
                                            } ${pageNumber === "..." ? "disabled" : ""}`}
                                        >
                                            {pageNumber === "..." ? (
                                                <span className="page-link">...</span>
                                            ) : (
                                                <button
                                                    onClick={() => paginateCourses(pageNumber)}
                                                    className="page-link"
                                                >
                                                    {pageNumber}
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    className={`btn plain-btn ${
                                        currentPage === totalPages ? "disabled" : ""
                                    }`}
                                    onClick={() => paginateCourses(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </Button>
                            </nav>
                        </>
                    )}
                </>
            )}
        </DashboardContent>
    );
}

export default AvailableCourses;