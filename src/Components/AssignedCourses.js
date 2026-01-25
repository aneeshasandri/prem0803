// import { useEffect, useState } from "react";
// import DashboardContent from "./DashboardContent";
// import { get } from "./rest";
// import { Button, Table, Spinner, Form, Row, Col, Modal, Card, Tabs, Tab } from "react-bootstrap";
// import RazorpayButton from "./RazorpayButton";
// import { toast, ToastContainer } from "react-toastify";
// import moment from "moment/moment";
// import Calendar from "react-calendar";


// function AssignedCourses() {
//     const [courses, setCourses] = useState([]); // Store enrolled courses
//     const [isLoading, setIsLoading] = useState(true);
//     const authorId = localStorage.getItem("authorid");

//     const [itemsPerPage, setItemsPerPage] = useState(5);  // Number of items to display per page
//     const [visibleCourses, setVisibleCourses] = useState([]); // For lazy loading enrolled courses
//     const [currentPage, setCurrentPage] = useState(1); // For enrolled courses

//     const [searchTerm, setSearchTerm] = useState(""); // Search input state
//     const [statuses, setStatuses] = useState({}); // Store course statuses
//     const [loadingStatuses, setLoadingStatuses] = useState(true); // Track status loading
//     const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' });
//     const [showContent, setShowContent] = useState(false);
//     const [content, setContent] = useState(null);
//     const [events, setEvents] = useState({}); // Store events for calendar
//     const [courseCalendars, setCourseCalendars] = useState({});
//     const [activeTab, setActiveTab] = useState("calendar");

//     const sortCourses = (courses) => {
//         return [...courses].sort((a, b) => {
//             const key = sortConfig.key === 'title' ? 'course_title' : sortConfig.key;
//             const aValue = a.course[key]?.toLowerCase() || '';
//             const bValue = b.course[key]?.toLowerCase() || '';
//             if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
//             if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
//             return 0;
//         });
//     };
    
//     const toggleSort = (key) => {
//         setSortConfig((prevState) => ({
//             key,
//             direction: prevState.direction === 'asc' ? 'desc' : 'asc',
//         }));
//     };
    
//     useEffect(() => {
//         setIsLoading(true);
//         fetchCourses(); // Fetch courses initially
//     }, []);

   

//     const fetchCourses = async () => {
//         try {
//             const response = await get('usercourseenrollment');
//             const organizationid = localStorage.getItem("organizationid");

//             const allCourses = response.response
//             .filter(admin =>
//                 admin?.organization?.id === organizationid 
//             && admin?.user?.id === authorId 
//             && admin?.course?.status === true
//             && admin?.courseCalendarTimeSlots !== null
//             );
//  // Filter duplicates based on course ID
//  const uniqueCourses = Array.from(new Map(allCourses.map(course => [course.course.id, course])).values());
//  setCourses(uniqueCourses);
//  setVisibleCourses(uniqueCourses.slice(0, itemsPerPage)); // set first page data
//  setCurrentPage(1); // reset to page 1
//  fetchStatuses(uniqueCourses);
//  const eventMap = await createEventMap(allCourses);
//  setEvents(eventMap);
//  setIsLoading(false);
 
//         } catch (error) {
//             console.error('Error fetching courses:', error);
//             setIsLoading(false);
//         }
//     };
//     useEffect(() => {
//         setVisibleCourses(courses.slice(0, itemsPerPage));
//         setCurrentPage(1);
//     }, [itemsPerPage, courses]);

//     useEffect(() => {
//         const loadCalendars = async () => {
//           const calendars = {};
      
//           for (const course of courses) {
//             if (course.courseCalendarTimeSlots?.course_calendar) {
//               const calendarData = await fetchCourseCalendar(course.courseCalendarTimeSlots?.course_calendar);
//               calendars[course.courseCalendarTimeSlots?.course_calendar] = calendarData;
//             }
//           }
//       debugger
//           setCourseCalendars(calendars);
//         };
      
//         if (courses.length > 0) {
//           loadCalendars();
//         }
//       }, [courses]);
      

//     const fetchStatuses = async (allCourses) => {
//         try {
//             const response = await get('globalevents/user/'+ authorId + '?type=coursecompleted' );
//             const completedCourseIds = response.response.map(event => event.course);

//             const newStatuses = {};
//             allCourses.forEach(course => {
//                 newStatuses[course?.course?.id] = completedCourseIds.includes(course?.course?.id) 
//                     ? "Completed" 
//                     : "In Progress";
//             });
//             setStatuses(newStatuses); // Update statuses state
//         } catch (error) {
//             console.error('Error fetching course statuses:', error);
//         } finally {
//             setLoadingStatuses(false); // Stop loading spinner for statuses
//         }
//     };

//     const filterCourses = (courses) => {
//         const filtered = courses?.filter(course => {
//             const title = course?.course?.course_title;
//             const status = statuses[course?.course?.id] || '';
            
//             const instructorFullName = course?.course?.updatedBy ? 
//             `${course?.course?.updatedBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || ''}`.trim().toLowerCase() :
//             `${course?.course?.createdBy?.firstname || ''} ${course?.course?.createdBy?.lastname || ''}`.trim().toLowerCase();
      
//             return (
//                 instructorFullName.includes(searchTerm.toLowerCase()) ||
//                 title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                 status.toLowerCase().includes(searchTerm.toLowerCase())
//             );
//         });
//         return sortCourses(filtered);
//     };
    

//     const handleRowsPerPageChange = (e) => {
//         const rows = Number(e.target.value);
//         setItemsPerPage(rows);
//         setCurrentPage(1); // Reset to first page
//         setVisibleCourses(courses?.slice(0, rows)); // Display new set of courses based on items per page
//     };

//     const paginateCourses = (page) => {
//         const startIndex = (page - 1) * itemsPerPage;
//         const selectedCourses = courses?.slice(startIndex, startIndex + itemsPerPage);
//         setVisibleCourses(selectedCourses);
//         setCurrentPage(page);
//     };

//     const totalPages = Math.ceil(courses?.length / itemsPerPage); // Calculate total pages

//     // Function to get an array of page numbers
//     const getPageNumbers = () => {
//         const pages = [];
//         if (totalPages <= 5) {
//             for (let i = 1; i <= totalPages; i++) {
//                 pages.push(i);
//             }
//         } else {
//             if (currentPage <= 3) {
//                 for (let i = 1; i <= 5; i++) {
//                     pages.push(i);
//                 }
//                 pages.push('...');
//             } else if (currentPage >= totalPages - 2) {
//                 pages.push(1);
//                 pages.push('...');
//                 for (let i = totalPages - 4; i <= totalPages; i++) {
//                     pages.push(i);
//                 }
//             } else {
//                 pages.push(1);
//                 pages.push('...');
//                 for (let i = currentPage - 1; i <= currentPage + 1; i++) {
//                     pages.push(i);
//                 }
//                 pages.push('...');
//                 pages.push(totalPages);
//             }
//         }
//         return pages;
//     };
  
   
//     const createEventMap = async (allCourses) => {
//         const eventMap = {};
//         for (const course of allCourses) {
//             const timeSlot = course.courseCalendarTimeSlots;
//             if (timeSlot) {
//                 const calendarData = await fetchCourseCalendar(timeSlot.course_calendar);
//                 if (calendarData) {
//                     const { start_date, end_date } = calendarData; // Assuming these fields are present
//                     const courseDates = getDatesInRange(start_date, end_date);
//                     courseDates.forEach(date => {
//                         if (!eventMap[date]) {
//                             eventMap[date] = [];
//                         }
//                         eventMap[date].push(course.course.course_title); // Add course title to the date
//                     });
//                 }
//             }
//         }
//         return eventMap;
//     };
    
//     const getDatesInRange = (start, end) => {
//         const startDate = moment(start);
//         const endDate = moment(end);
//         const dates = [];
    
//         while (startDate <= endDate) {
//             dates.push(startDate.format('YYYY-MM-DD'));
//             startDate.add(1, 'days');
//         }
    
//         return dates;
//     };
    

//     const tileContent = ({ date }) => {
//         const dateString = moment(date).format('YYYY-MM-DD');
//         if (events[dateString]) {
//             return (
//                 <div>
//                     {events[dateString].map((courseTitle, index) => (
//                         <div key={index} className="course-box mb-1">{courseTitle}</div>
//                     ))}
//                 </div>
//             );
//         }
//         return null;
//     };
//     // const fetchStatuses = async (allCourses) => {
//     //     try {
//     //         const response = await get('globalevents/user/'+ authorId + '?type=coursecompleted' );
//     //         const completedCourseIds = response.response.map(event => event.course);

//     //         const newStatuses = {};
//     //         allCourses.forEach(course => {
//     //             newStatuses[course.course.id] = completedCourseIds.includes(course.course.id) 
//     //                 ? "Completed" 
//     //                 : "In Progress";
//     //         });
//     //         setStatuses(newStatuses); // Update statuses state
//     //     } catch (error) {
//     //         console.error('Error fetching course statuses:', error);
//     //     } finally {
//     //     }
//     // };
//     const fetchCourseCalendar = async (courseCalendarId) => {
//         try {
//             const response = await get(`/coursecalendar/${courseCalendarId}`);
//             return response.response; // Assuming the response contains the calendar data
//         } catch (error) {
//             console.error('Error fetching course calendar:', error);
//             return null; // Handle error appropriately
//         }
//     };
  
//     const onClickDay = (date) => {
//         const dateString = moment(date).format('YYYY-MM-DD');
//         const eventList = events[dateString];
    
//         if (eventList && eventList.length > 0) {
            
//             const content = eventList.map((course, index) => (
//                 <Card key={index} className="mt-3" onClick={() => window.location.href = `/lms?id=${course.course.id}`} style={{ cursor: "pointer" }}>
//                     <Card.Body>
//                         <Card.Title>
//                             <img src={course.course.thumbnail} alt={course.course.course_title} style={{ width: "100px" }} />
//                             <h5>{course.course.course_title}</h5>
//                         </Card.Title>
//                         <Card.Text>
//                             <p>Status: {statuses[course.course.id] || 'Loading...'}</p>
//                         </Card.Text>
//                         <Button onClick={() => window.location.href = '/uploaddocuments'}>Upload Document</Button>
//                     </Card.Body>
//                 </Card>
//             ));
    
//             setShowContent(true);
//             setContent(content);
//         } else {
//             setShowContent(false);
//             setContent(<p>No courses found for this date.</p>);
//         }
//     };
    
//     const formatDate = (dateStr) => {
//         if (!dateStr) return "";
//         const options = { day: '2-digit', month: 'short', year: 'numeric' };
//         return new Date(dateStr).toLocaleDateString(undefined, options);
//       };
      
//     const hideContent = () => {
//         setShowContent(false);
//     };
//     return (
//         <DashboardContent pageTitle="Assigned Courses">
//             {isLoading ? (
//                 <div className="text-center">
//                     <Spinner animation="border" role="status">
//                         <span className="sr-only">Loading...</span>
//                     </Spinner>
//                 </div>
//             ) : (
//                 <>
//                 {/* <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-3">
//                     <Tab eventKey="table" title="Table View"> */}
//                         <Row className="align-items-center">
//                             <Col md={4} className="form-group my-4">
//                                 <Form.Control
//                                     type="text"
//                                     placeholder="Search Courses..."
//                                     value={searchTerm}
//                                     onChange={e => setSearchTerm(e.target.value)}
//                                     className="mb-3 form-control"
//                                 />
//                             </Col>
//                             <Col md={{span:1, offset:7}} className="form-group mb-4">
//                                 <Form.Label>Rows</Form.Label>
//                                 <Form.Control as="select" value={itemsPerPage} onChange={handleRowsPerPageChange}>
//                                     <option value={5}>5</option>
//                                     <option value={10}>10</option>
//                                     <option value={20}>20</option>
//                                     <option value={50}>50</option>
//                                     <option value={100}>100</option>
//                                 </Form.Control>
//                             </Col>
//                         </Row>

//                         {/* Enrolled Courses Table */}
//                         <Table className="table display data-table" striped hover responsive>
//                                 <thead>
//                                     <tr>
//                                         <th>Thumbnail</th>
//                                         <th onClick={() => toggleSort('title')}>
//                                             Title {sortConfig.key === 'title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//                                         </th>
//                                         <th>Start Date - End Date</th>
//                                         <th onClick={() => toggleSort('status')}>
//                                             Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//                                         </th>
//                                         <th onClick={() => toggleSort('instructor')}>
//                                             Instructor {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//                                         </th>
//                                         <th>Actions</th>
//                                     </tr>
//                                 </thead>
//                                 <tbody>
//                                     {filterCourses(visibleCourses).map((course, index) => {
//                                         debugger
//                                         const calendarData = courseCalendars[course.courseCalendarTimeSlots?.course_calendar];
//                                         const startDate = calendarData ? moment(calendarData.start_date).format('YYYY-MM-DD') : '-';
//                                         const endDate = calendarData ? moment(calendarData.end_date).format('YYYY-MM-DD') : '-';

//                                         return (
//                                         <tr key={index}>
//                                             <td onClick={() => window.location.href = `/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
//                                                 <img src={course?.course?.thumbnail} alt={course?.course?.course_title} style={{ width: "100px" }} />
//                                             </td>
//                                             <td onClick={() => window.location.href = `/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
//                                                 {course?.course?.course_title}
//                                             </td>
//                                             <td>{`${startDate} - ${endDate}`}</td>

//                                             <td>{statuses[course?.course?.id] || 'Loading...'}</td>
//                                             <td>
//                                                 {course?.course?.updatedBy ?
//                                                     `${course?.course?.updatedBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || ''}` :
//                                                     `${course?.course?.createdBy?.firstname || ''} ${course?.course?.createdBy?.lastname || ''}`
//                                                 }
//                                             </td>
//                                             <td><Button className="secondary-btn" onClick={() => { window.location.href = '/uploaddocuments' }}>Upload Document</Button></td>
//                                         </tr>
//                                     );
//                                     })}
//                                 </tbody>
//                             </Table>

//                         {/* Pagination Controls */}
//                         <nav className='d-flex justify-content-end my-5 align-items-center'>
//                             <Button
//                                 className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`}
//                                 onClick={() => paginateCourses(currentPage - 1)}
//                                 disabled={currentPage === 1}
//                             >
//                                 Previous
//                             </Button>
//                             <ul className="pagination">
//                                 {getPageNumbers().map((pageNumber, index) => (
//                                     <li
//                                         key={index}
//                                         className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}
//                                     >
//                                         {pageNumber === '...' ? (
//                                             <span className="page-link">...</span>
//                                         ) : (
//                                             <button onClick={() => paginateCourses(pageNumber)} className="page-link">{pageNumber}</button>
//                                         )}
//                                     </li>
//                                 ))}
//                             </ul>
//                             <Button
//                                 className={`btn plain-btn ${currentPage === totalPages ? 'disabled' : ''}`}
//                                 onClick={() => paginateCourses(currentPage + 1)}
//                                 disabled={currentPage === totalPages}
//                             >
//                                 Next
//                             </Button>
//                         </nav>
//                     {/* </Tab>
//                     <Tab eventKey="calendar" title="Calendar View">
//                     <Calendar
//                         onClickDay={onClickDay}
//                         tileContent={tileContent}
//                         />

//                         {showContent && (
//                         <div className="calendar-event-content mt-4">
//                             <h5>Events on Selected Date:</h5>
//                             {content}
//                             <Button variant="secondary" className="mt-3" onClick={hideContent}>Hide</Button>
//                         </div>
//                         )}
//                     </Tab>
//                     </Tabs> */}
//                 </>
//             )}
//             <ToastContainer />
//         </DashboardContent>
//     );
// }

// export default AssignedCourses;

import { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Button, Table, Spinner, Form, Row, Col, Modal, Card, Tabs, Tab } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";
import moment from "moment/moment";
import Calendar from "react-calendar";


function AssignedCourses() {
    const [courses, setCourses] = useState([]); // Store enrolled courses
    const [isLoading, setIsLoading] = useState(true);
    const authorId = localStorage.getItem("authorid");

    const [itemsPerPage, setItemsPerPage] = useState(5);  // Number of items to display per page
    const [visibleCourses, setVisibleCourses] = useState([]); // For lazy loading enrolled courses
    const [currentPage, setCurrentPage] = useState(1); // For enrolled courses

    const [searchTerm, setSearchTerm] = useState(""); // Search input state
    const [statuses, setStatuses] = useState({}); // Store course statuses
    const [loadingStatuses, setLoadingStatuses] = useState(true); // Track status loading
    const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' });
    const [showContent, setShowContent] = useState(false);
    const [content, setContent] = useState(null);
    const [events, setEvents] = useState({}); // Store events for calendar
    const [courseCalendars, setCourseCalendars] = useState({});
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
    
    useEffect(() => {
        setIsLoading(true);
        fetchCourses(); // Fetch courses initially
    }, []);

   

    const fetchCourses = async () => {
        try {
            const response = await get('usercourseenrollment');
            const organizationid = localStorage.getItem("organizationid");

            const allCourses = response.response
            .filter(admin =>
                admin?.organization?.id === organizationid 
            && admin?.user?.id === authorId 
            && admin?.course?.status === true
            && admin?.courseCalendarTimeSlots !== null
            );
            
            // Filter duplicates based on course ID
            const uniqueCourses = Array.from(new Map(allCourses.map(course => [course.course.id, course])).values());
            
            // Reverse the array to show newest first
            const reversedCourses = uniqueCourses.reverse();
            
            setCourses(reversedCourses);
            setVisibleCourses(reversedCourses.slice(0, itemsPerPage)); // set first page data
            setCurrentPage(1); // reset to page 1
            fetchStatuses(reversedCourses);
            const eventMap = await createEventMap(allCourses);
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

    useEffect(() => {
        const loadCalendars = async () => {
          const calendars = {};
      
          for (const course of courses) {
            if (course.courseCalendarTimeSlots?.course_calendar) {
              const calendarData = await fetchCourseCalendar(course.courseCalendarTimeSlots?.course_calendar);
              calendars[course.courseCalendarTimeSlots?.course_calendar] = calendarData;
            }
          }
      
          setCourseCalendars(calendars);
        };
      
        if (courses.length > 0) {
          loadCalendars();
        }
      }, [courses]);
      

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
        setCurrentPage(1); // Reset to first page
        setVisibleCourses(courses?.slice(0, rows)); // Display new set of courses based on items per page
    };

    const paginateCourses = (page) => {
        const startIndex = (page - 1) * itemsPerPage;
        const selectedCourses = courses?.slice(startIndex, startIndex + itemsPerPage);
        setVisibleCourses(selectedCourses);
        setCurrentPage(page);
    };

    const totalPages = Math.ceil(courses?.length / itemsPerPage); // Calculate total pages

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
  
   
    const createEventMap = async (allCourses) => {
        const eventMap = {};
        for (const course of allCourses) {
            const timeSlot = course.courseCalendarTimeSlots;
            if (timeSlot) {
                const calendarData = await fetchCourseCalendar(timeSlot.course_calendar);
                if (calendarData) {
                    const { start_date, end_date } = calendarData; // Assuming these fields are present
                    const courseDates = getDatesInRange(start_date, end_date);
                    courseDates.forEach(date => {
                        if (!eventMap[date]) {
                            eventMap[date] = [];
                        }
                        eventMap[date].push(course.course.course_title); // Add course title to the date
                    });
                }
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
                    {events[dateString].map((courseTitle, index) => (
                        <div key={index} className="course-box mb-1">{courseTitle}</div>
                    ))}
                </div>
            );
        }
        return null;
    };

    const fetchCourseCalendar = async (courseCalendarId) => {
        try {
            const response = await get(`/coursecalendar/${courseCalendarId}`);
            return response.response; // Assuming the response contains the calendar data
        } catch (error) {
            console.error('Error fetching course calendar:', error);
            return null; // Handle error appropriately
        }
    };
  
    const onClickDay = (date) => {
        const dateString = moment(date).format('YYYY-MM-DD');
        const eventList = events[dateString];
    
        if (eventList && eventList.length > 0) {
            
            const content = eventList.map((course, index) => (
                <Card key={index} className="mt-3" onClick={() => window.location.href = `/lms?id=${course.course.id}`} style={{ cursor: "pointer" }}>
                    <Card.Body>
                        <Card.Title>
                            <img src={course.course.thumbnail} alt={course.course.course_title} style={{ width: "100px" }} />
                            <h5>{course.course.course_title}</h5>
                        </Card.Title>
                        <Card.Text>
                            <p>Status: {statuses[course.course.id] || 'Loading...'}</p>
                        </Card.Text>
                        <Button onClick={() => window.location.href = '/uploaddocuments'}>Upload Document</Button>
                    </Card.Body>
                </Card>
            ));
    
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

                        {/* Enrolled Courses Table */}
                        <Table className="table display data-table" striped hover responsive>
                                <thead>
                                    <tr>
                                        <th>Thumbnail</th>
                                        <th onClick={() => toggleSort('title')}>
                                            Title {sortConfig.key === 'title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th>Start Date - End Date</th>
                                        <th onClick={() => toggleSort('status')}>
                                            Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th onClick={() => toggleSort('instructor')}>
                                            Instructor {sortConfig.key === 'instructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filterCourses(visibleCourses).map((course, index) => {
                                        const calendarData = courseCalendars[course.courseCalendarTimeSlots?.course_calendar];
                                        const startDate = calendarData ? moment(calendarData.start_date).format('YYYY-MM-DD') : '-';
                                        const endDate = calendarData ? moment(calendarData.end_date).format('YYYY-MM-DD') : '-';

                                        return (
                                        <tr key={index}>
                                            <td onClick={() => window.location.href = `/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
                                                <img src={course?.course?.thumbnail} alt={course?.course?.course_title} style={{ width: "100px" }} />
                                            </td>
                                            <td onClick={() => window.location.href = `/lms?id=${course?.course?.id}`} style={{ cursor: "pointer" }}>
                                                {course?.course?.course_title}
                                            </td>
                                            <td>{`${startDate} - ${endDate}`}</td>

                                            <td>{statuses[course?.course?.id] || 'Loading...'}</td>
                                            <td>
                                                {course?.course?.updatedBy ?
                                                    `${course?.course?.updatedBy?.firstname || ''} ${course?.course?.updatedBy?.lastname || ''}` :
                                                    `${course?.course?.createdBy?.firstname || ''} ${course?.course?.createdBy?.lastname || ''}`
                                                }
                                            </td>
                                            <td><Button className="secondary-btn" onClick={() => { window.location.href = '/uploaddocuments' }}>Upload Document</Button></td>
                                        </tr>
                                    );
                                    })}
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

export default AssignedCourses;

