import { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Modal } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";

function MyCourses() {
    const [courses, setCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const authorId = localStorage.getItem("authorid");

    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [visibleCourses, setVisibleCourses] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
    
    const [statuses, setStatuses] = useState({});
    const [loadingStatuses, setLoadingStatuses] = useState(true);
    
    const [userDetails, setUserDetails] = useState(null);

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
        fetchCourses();
    }, []);

   const fetchCourses = async () => {
    try {
        const response = await get('usercourseenrollment');
        const organizationid = localStorage.getItem("organizationid");

        console.log("Raw enrollments:", response.response.filter(
            a => a.user?.id === authorId && a.organization?.id === organizationid
        ));

        const allCourses = response.response.filter(admin =>
            admin.organization && admin.organization?.id === organizationid && 
            admin.user && admin.user.id === authorId && 
            admin.course?.status === true && 
            admin.courseCalendarTimeSlots === null &&
            admin.course?.type === "Course" &&
            admin.isPending !== true &&
            admin.isRejected !== true   
        );
            
            allCourses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            setCourses(allCourses);
            setVisibleCourses(allCourses.slice(0, itemsPerPage));

            setIsLoading(false);
            
            fetchDetailedStatuses(allCourses);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setIsLoading(false);
        }
    };

    const fetchDetailedStatuses = async (allCourses) => {
        try {
            const tabResponse = await get('globalevents/user/' + authorId + '?type=tabevent');
            const lessonResponse = await get('globalevents/user/' + authorId + '?type=lessonevent');
            const completedResponse = await get('globalevents/user/' + authorId + '?type=coursecompleted');

            const tabEventsByCourse = tabResponse.response.reduce((acc, event) => {
                const courseId = event.course;
                if (!acc[courseId] || new Date(event.createdAt) > new Date(acc[courseId].createdAt)) {
                    acc[courseId] = event;
                }
                return acc;
            }, {});

            const lessonEventsByCourse = lessonResponse.response.reduce((acc, event) => {
                const courseId = event.course;
                if (!acc[courseId] || new Date(event.createdAt) > new Date(acc[courseId].createdAt)) {
                    acc[courseId] = event;
                }
                return acc;
            }, {});

            const completedEventsByCourse = completedResponse.response.reduce((acc, event) => {
                const courseId = event.course;
                acc[courseId] = event;
                return acc;
            }, {});

            const newStatuses = {};
            allCourses.forEach(course => {
                const courseId = course?.course?.id;
                
                if (completedEventsByCourse[courseId]) {
                    newStatuses[courseId] = "Course Completed";
                } else if (lessonEventsByCourse[courseId]) {
                    newStatuses[courseId] = lessonEventsByCourse[courseId].name;
                } else if (tabEventsByCourse[courseId]) {
                    newStatuses[courseId] = tabEventsByCourse[courseId].name;
                } else {
                    newStatuses[courseId] = "Not Started";
                }
            });

            setStatuses(newStatuses);
        } catch (error) {
            console.error('Error fetching course statuses:', error);
        } finally {
            setLoadingStatuses(false);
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
        setCurrentPage(1);
        setVisibleCourses(courses.slice(0, rows));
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

    const totalPages = Math.ceil(courses.length / itemsPerPage);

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
                                    <td 
                                        onClick={() => window.location.href=`/lms?id=${course?.course?.id}`} 
                                        style={{ cursor: "pointer", fontWeight: "bold" }}
                                    >
                                        <img 
                                            src={course?.course?.thumbnail} 
                                            alt={course?.course?.course_title} 
                                            style={{ width: "100px" }} 
                                        />
                                    </td>
                                    
                                    <td 
                                        onClick={() => window.location.href=`/lms?id=${course?.course?.id}`} 
                                        style={{ cursor: "pointer", fontWeight: "bold"}}
                                    >
                                        {course?.course?.course_title}
                                    </td>
                                    
                                    <td>
                                        {loadingStatuses ? 'Loading...' : (statuses[course?.course?.id] || 'Not Started')}
                                    </td>
                                    
                                    <td>
                                        {course?.course?.updatedBy?.firstname || course?.course?.createdBy?.firstname}{' '}
                                        {course?.course?.updatedBy?.lastname || course?.course?.createdBy?.lastname}
                                    </td>

                                    <td>
                                        <Button 
                                            className="secondary-btn" 
                                            onClick={() => { window.location.href='/uploaddocuments' }}
                                        >
                                            Upload Document
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>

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