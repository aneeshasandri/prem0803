
import { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Modal, Card, Tabs, Tab, Alert } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";
import moment from "moment/moment";
import Calendar from "react-calendar";

function AssignedCourses() {
    const [courses, setCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const authorId = localStorage.getItem("authorid");

    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [visibleCourses, setVisibleCourses] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' });
    
    const [statuses, setStatuses] = useState({});
    const [loadingStatuses, setLoadingStatuses] = useState(true);
    
    const [showContent, setShowContent] = useState(false);
    const [content, setContent] = useState(null);
    const [events, setEvents] = useState({});
    const [activeTab, setActiveTab] = useState("calendar");

    const sortCourses = (courses) => {
        return [...courses].sort((a, b) => {
            const key = sortConfig.key === 'title' ? 'course_title' : sortConfig.key;
            const aValue = a.course[key]?.toLowerCase() || '';
            const bValue = b.course[key]?.toLowerCase() || '';
            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    };
    
    const toggleSort = (key) => {
        setSortConfig((prevState) => ({
            key,
            direction: prevState.direction === 'asc' ? 'desc' : 'asc',
        }));
    };
    
    const isCourseExpired = (endDate) => {
        if (!endDate) return false;
        return moment().isAfter(moment(endDate), 'day');
    };
    
    const handleCourseClick = (course) => {
        window.location.href = `/lms?id=${course.course.id}`;
    };
    
    useEffect(() => {
        setIsLoading(true);
        fetchCourses();
    }, []);

    const fetchCourseCalendar = async (courseCalendarId) => {
        try {
            const response = await get(`coursecalendar/${courseCalendarId}`);
            return response.response;
        } catch (error) {
            console.error('Error fetching course calendar:', error);
            return null;
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await get('usercourseenrollment');
            const organizationid = localStorage.getItem("organizationid");

            const allCourses = response.response.filter(admin =>
                admin?.organization?.id === organizationid 
                && admin?.user?.id === authorId 
                && admin?.course?.status === true
            );
            
            console.log("Total courses after filter:", allCourses.length);
            console.log("All courses:", allCourses);
            
            const coursesWithCalendars = await Promise.all(
                allCourses.map(async (course) => {
                    const calendarId = course.courseCalendarTimeSlots?.course_calendar || course.courseCalendar;
                    
                    if (calendarId) {
                        const calendarData = await fetchCourseCalendar(calendarId);
                        return {
                            ...course,
                            calendarData: calendarData
                        };
                    }
                    return course;
                })
            );
            
            console.log("Courses with calendars:", coursesWithCalendars);
            
            const coursesWithValidCalendar = coursesWithCalendars.filter(course => course.calendarData);
            
            const uniqueCourses = Array.from(
                new Map(coursesWithValidCalendar.map(course => [course.course.id, course])).values()
            );
            
            console.log("Unique courses with calendar count:", uniqueCourses.length);
            
            const reversedCourses = uniqueCourses.reverse();
            
            setCourses(reversedCourses);
            setVisibleCourses(reversedCourses.slice(0, itemsPerPage));
            setCurrentPage(1);
            
            fetchDetailedStatuses(reversedCourses);
            
            const eventMap = await createEventMap(coursesWithValidCalendar);
            setEvents(eventMap);
            setIsLoading(false);

        } catch (error) {
            console.error('Error fetching courses:', error);
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        setVisibleCourses(courses.slice(0, itemsPerPage));
        setCurrentPage(1);
    }, [itemsPerPage, courses]);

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
                
                const isExpired = course.calendarData?.end_date && isCourseExpired(course.calendarData.end_date);
                
                if (isExpired) {
                    newStatuses[courseId] = "Expired";
                } else if (completedEventsByCourse[courseId]) {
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
        const filtered = courses?.filter(course => {
            const title = course?.course?.course_title;
            const status = statuses[course?.course?.id] || '';
            
            const instructorFullName = course?.course?.updatedBy ? 
            `${course?.course?.updatedBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || ''}`.trim().toLowerCase() :
            `${course?.course?.createdBy?.firstname || ''} ${course?.course?.createdBy?.lastname || ''}`.trim().toLowerCase();
      
            return (
                instructorFullName.includes(searchTerm.toLowerCase()) ||
                title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                status.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });
        return sortCourses(filtered);
    };
    
    const handleRowsPerPageChange = (e) => {
        const rows = Number(e.target.value);
        setItemsPerPage(rows);
        setCurrentPage(1);
        setVisibleCourses(courses?.slice(0, rows));
    };

    const paginateCourses = (page) => {
        const startIndex = (page - 1) * itemsPerPage;
        const selectedCourses = courses?.slice(startIndex, startIndex + itemsPerPage);
        setVisibleCourses(selectedCourses);
        setCurrentPage(page);
    };

    const totalPages = Math.ceil(courses?.length / itemsPerPage);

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
  
    const createEventMap = async (allCourses) => {
        const eventMap = {};
        for (const course of allCourses) {
            const calendarData = course.calendarData;
            if (calendarData) {
                const { start_date, end_date } = calendarData;
                const courseDates = getDatesInRange(start_date, end_date);
                courseDates.forEach(date => {
                    if (!eventMap[date]) {
                        eventMap[date] = [];
                    }
                    eventMap[date].push(course);
                });
            }
        }
        return eventMap;
    };
    
    const getDatesInRange = (start, end) => {
        const startDate = moment(start);
        const endDate = moment(end);
        const dates = [];
    
        while (startDate <= endDate) {
            dates.push(startDate.format('YYYY-MM-DD'));
            startDate.add(1, 'days');
        }
    
        return dates;
    };
    
    const tileContent = ({ date }) => {
        const dateString = moment(date).format('YYYY-MM-DD');
        if (events[dateString]) {
            return (
                <div>
                    {events[dateString].map((course, index) => (
                        <div key={index} className="course-box mb-1">
                            {course.course.course_title}
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };
  
    const onClickDay = (date) => {
        const dateString = moment(date).format('YYYY-MM-DD');
        const eventList = events[dateString];
    
        if (eventList && eventList.length > 0) {
            const content = eventList.map((course, index) => {
                const isExpired = course.calendarData?.end_date && isCourseExpired(course.calendarData.end_date);
                
                return (
                    <Card 
                        key={index} 
                        className="mt-3" 
                        onClick={() => handleCourseClick(course)} 
                        style={{ cursor: "pointer", opacity: isExpired ? 0.7 : 1 }}
                    >
                        <Card.Body>
                            {isExpired && (
                                <Alert variant="warning" className="mb-2">
                                    This course has expired
                                </Alert>
                            )}
                            <Card.Title>
                                <img src={course.course.thumbnail} alt={course.course.course_title} style={{ width: "100px" }} />
                                <h5>{course.course.course_title}</h5>
                            </Card.Title>
                            <Card.Text>
                                <p>Status: {statuses[course.course.id] || 'Loading...'}</p>
                                {course.calendarData?.slots && course.calendarData.slots.length > 0 && (
                                    <div>
                                        <strong>Time Slots:</strong>
                                        {course.calendarData.slots.map((slot, idx) => (
                                            <p key={idx}>{slot.startTime} - {slot.endTime}</p>
                                        ))}
                                    </div>
                                )}
                            </Card.Text>
                            <Button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.location.href = '/uploaddocuments';
                                }}
                            >
                                Upload Document
                            </Button>
                        </Card.Body>
                    </Card>
                );
            });
    
            setShowContent(true);
            setContent(content);
        } else {
            setShowContent(false);
            setContent(<p>No courses found for this date.</p>);
        }
    };
    
    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        const options = { day: '2-digit', month: 'short', year: 'numeric' };
        return new Date(dateStr).toLocaleDateString(undefined, options);
    };
      
    const hideContent = () => {
        setShowContent(false);
    };
    
    return (
        <DashboardContent pageTitle="Assigned Courses">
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
                                <th onClick={() => toggleSort('title')} style={{ cursor: 'pointer' }}>
                                    Title {sortConfig.key === 'title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th>Start Date - End Date</th>
                                <th>Time Slots</th>
                                <th onClick={() => toggleSort('status')} style={{ cursor: 'pointer' }}>
                                    Status
                                    {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th onClick={() => toggleSort('instructor')} style={{ cursor: 'pointer' }}>
                                    Instructor {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filterCourses(visibleCourses).map((course, index) => {
                                const calendarData = course.calendarData;
                                
                                let startDate = '-';
                                let endDate = '-';
                                let timeSlots = '-';
                                const isExpired = calendarData?.end_date && isCourseExpired(calendarData.end_date);
                                
                                if (calendarData?.start_date && calendarData?.end_date) {
                                    startDate = moment(calendarData.start_date).format('DD MMM YYYY');
                                    endDate = moment(calendarData.end_date).format('DD MMM YYYY');
                                    
                                    if (calendarData.slots && calendarData.slots.length > 0) {
                                        timeSlots = calendarData.slots.map((slot, idx) => (
                                            <div key={idx}>
                                                {slot.startTime} - {slot.endTime}
                                            </div>
                                        ));
                                    }
                                }

                                return (
                                    <tr key={course.id || index} style={{ opacity: isExpired ? 0.7 : 1 }}>
                                        <td 
                                            onClick={() => handleCourseClick(course)} 
                                            style={{ cursor: "pointer", fontWeight: "bold"}}
                                        >
                                            <img 
                                                src={course?.course?.thumbnail} 
                                                alt={course?.course?.course_title} 
                                                style={{ width: "100px" }} 
                                            />
                                        </td>
                                        
                                        <td 
                                            onClick={() => handleCourseClick(course)} 
                                            style={{ cursor: "pointer", fontWeight: "bold"}}
                                        >
                                            {course?.course?.course_title}
                                            {isExpired && (
                                                <span className="badge bg-warning text-dark ms-2">Expired</span>
                                            )}
                                        </td>
                                        
                                        <td>{startDate && endDate ? `${startDate} - ${endDate}` : '-'}</td>
                                        
                                        <td>{timeSlots}</td>
                                        
                                        <td>
                                            {loadingStatuses ? (
                                                'Loading...'
                                            ) : (
                                                <span className={`badge ${
                                                    statuses[course?.course?.id] === 'Course Completed' ? 'bg-success' :
                                                    statuses[course?.course?.id] === 'Expired' ? 'bg-warning text-dark' :
                                                    statuses[course?.course?.id] === 'Not Started' ? 'bg-secondary' :
                                                    'bg-primary'
                                                }`}>
                                                    {statuses[course?.course?.id] || 'Not Started'}
                                                </span>
                                            )}
                                        </td>
                                        
                                        <td>
                                            {course?.course?.updatedBy ?
                                                `${course?.course?.updatedBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || ''}` :
                                                `${course?.course?.createdBy?.firstname || ''} ${course?.course?.createdBy?.lastname || ''}`
                                            }
                                        </td>
                                        
                                        <td>
                                            <Button 
                                                className="secondary-btn" 
                                                onClick={() => { 
                                                    window.location.href = '/uploaddocuments';
                                                }}
                                            >
                                                Upload Document
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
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

export default AssignedCourses;

