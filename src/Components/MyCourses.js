import { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Modal } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";

function MyCourses() {
    const [courses, setCourses] = useState([]); // Store enrolled courses
    const [isLoading, setIsLoading] = useState(true);
    // const [showPaymentModal, setShowPaymentModal] = useState(false);
    // const [selectedCourse, setSelectedCourse] = useState(null);
    const authorId = localStorage.getItem("authorid");

    const [itemsPerPage, setItemsPerPage] = useState(5);  // Number of items to display per page
    const [visibleCourses, setVisibleCourses] = useState([]); // For lazy loading enrolled courses
    const [currentPage, setCurrentPage] = useState(1); // For enrolled courses

    const [searchTerm, setSearchTerm] = useState(""); // Search input state
    const [statuses, setStatuses] = useState({}); // Store course statuses
    const [loadingStatuses, setLoadingStatuses] = useState(true); // Track status loading
    const [userDetails, setUserDetails] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
    const sortCourses = (courses, key, direction) => {
        return [...courses].sort((a, b) => {
            const valueA = key === 'instructor'
                ? `${a.course?.updatedBy?.firstname || a.course?.createdBy?.firstname || ''} ${a.course?.updatedBy?.lastname || a.course?.createdBy?.lastname || ''}`.toLowerCase()
                : a.course[key]?.toString().toLowerCase();
    
            const valueB = key === 'instructor'
                ? `${b.course?.updatedBy?.firstname || b.course?.createdBy?.firstname || ''} ${b.course?.updatedBy?.lastname || b.course?.createdBy?.lastname || ''}`.toLowerCase()
                : b.course[key]?.toString().toLowerCase();
    
            if (valueA < valueB) return direction === 'asc' ? -1 : 1;
            if (valueA > valueB) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    };
    
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
        const sortedCourses = sortCourses(visibleCourses, key, direction);
        setVisibleCourses(sortedCourses);
    };
        
    useEffect(() => {
        setIsLoading(true);
        fetchCourses(); // Fetch courses initially
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await get('usercourseenrollment');
            const organizationid = localStorage.getItem("organizationid");

            const allCourses = response.response.filter(admin =>
                admin.organization && admin.organization?.id === organizationid && admin.user && admin.user.id === authorId 
                && admin.course?.status === true 
                && admin.courseCalendarTimeSlots === null
                && admin.course?.type === "Course"
            );
            allCourses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setCourses(allCourses);
            setVisibleCourses(allCourses.slice(0, itemsPerPage)); // Initial lazy loading for enrolled courses

            setIsLoading(false);
            fetchStatuses(allCourses);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setIsLoading(false);
        }
    };

    const fetchStatuses = async (allCourses) => {
        try {
            const response = await get('globalevents/user/'+ authorId + '?type=coursecompleted' );
            const completedCourseIds = response.response.map(event => event.course);

            const newStatuses = {};
            allCourses.forEach(course => {
                newStatuses[course?.course?.id] = completedCourseIds.includes(course?.course?.id) 
                    ? "Completed" 
                    : "In Progress";
            });
            setStatuses(newStatuses); // Update statuses state
        } catch (error) {
            console.error('Error fetching course statuses:', error);
        } finally {
            setLoadingStatuses(false); // Stop loading spinner for statuses
        }
    };

    const filterCourses = (courses) => {
        return courses.filter(course => {
            const title = course?.course?.course_title;
            const status = statuses[course?.course?.id] || '';
            const instructorFullName = `${course?.course?.updatedBy?.firstname || course?.course?.createdBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || course?.course?.createdBy?.lastname || ''}`.trim().toLowerCase();
    
            return (
                instructorFullName.includes(searchTerm.toLowerCase()) ||
                title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (status.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        });
    };
    

    const handleRowsPerPageChange = (e) => {
        const rows = Number(e.target.value);
        setItemsPerPage(rows);
        setCurrentPage(1); // Reset to first page
        setVisibleCourses(courses.slice(0, rows)); // Display new set of courses based on items per page
    };

    const paginateCourses = (page) => {
        const startIndex = (page - 1) * itemsPerPage;
        const selectedCourses = courses.slice(startIndex, startIndex + itemsPerPage);
        setVisibleCourses(selectedCourses);
        setCurrentPage(page);
    };
    const filteredAndSortedCourses = sortConfig.key
    ? sortCourses(filterCourses(visibleCourses), sortConfig.key, sortConfig.direction)
    : filterCourses(visibleCourses);

    const totalPages = Math.ceil(courses.length / itemsPerPage); // Calculate total pages

    // Function to get an array of page numbers
    const getPageNumbers = () => {
        const pages = [];
        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
                pages.push('...');
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
        }
        return pages;
    };

    return (
        <DashboardContent pageTitle="Purchased Courses">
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
                        <Col md={{span:1, offset:7}} className="form-group mb-4">
                            <Form.Label>Rows</Form.Label>
                            <Form.Control as="select" value={itemsPerPage} onChange={handleRowsPerPageChange}>
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </Form.Control>
                        </Col>
                    </Row>

                    {/* Enrolled Courses Table */}
                    <Table className="table display data-table" striped hover responsive>
                    <thead>
    <tr>
        <th>Thumbnail</th>
        <th onClick={() => handleSort('course_title')} style={{ cursor: 'pointer' }}>
            Title {sortConfig.key === 'course_title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
        </th>
        <th>
            Status 
        </th>
        <th onClick={() => handleSort('instructor')} style={{ cursor: 'pointer' }}>
            Instructor {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
        </th>
        <th>Actions</th>
    </tr>
</thead>

                        <tbody>
                        {filteredAndSortedCourses.map((course, index) => (
    <tr key={index}>
        <td onClick={() => window.location.href=`/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
            <img src={course?.course?.thumbnail} alt={course?.course?.course_title} style={{ width: "100px" }} />
        </td>
        <td onClick={() => window.location.href=`/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
            {course?.course?.course_title}
        </td>
        <td>{statuses[course?.course?.id] || 'Loading...'}</td>
        <td>
            {course?.course?.updatedBy?.firstname || course?.course?.createdBy?.firstname} {course?.course?.updatedBy?.lastname || course?.course?.createdBy?.lastname}
        </td>

        <td><Button className="secondary-btn" onClick={() => { window.location.href='/uploaddocuments' }}>Upload Document</Button></td>
    </tr>
))}

                        </tbody>
                    </Table>

                    {/* Pagination Controls */}
                    <nav className='d-flex justify-content-end my-5 align-items-center'>
                        <Button
                            className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`}
                            onClick={() => paginateCourses(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <ul className="pagination">
                            {getPageNumbers().map((pageNumber, index) => (
                                <li
                                    key={index}
                                    className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}
                                >
                                    {pageNumber === '...' ? (
                                        <span className="page-link">...</span>
                                    ) : (
                                        <button onClick={() => paginateCourses(pageNumber)} className="page-link">{pageNumber}</button>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <Button
                            className={`btn plain-btn ${currentPage === totalPages ? 'disabled' : ''}`}
                            onClick={() => paginateCourses(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </nav>
                </>
            )}
            <ToastContainer />
        </DashboardContent>
    );
}

export default MyCourses;
