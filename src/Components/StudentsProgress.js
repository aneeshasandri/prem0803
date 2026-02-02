import React, { useEffect, useState } from "react";
import { get } from "./rest";
import DashboardContent from "./DashboardContent";
import { Col, Form, Row, Table, InputGroup, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import SelectField from "./SelectField";

function StudentsProgress() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [optionsStudents, setOptionsStudents] = useState([]);
  const [allProgressData, setAllProgressData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: 'studentName', direction: 'ascending' });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentsAndProgress();
  }, []);

  const fetchStudentsAndProgress = async () => {
    try {
      setLoading(true);
      const authorid = localStorage.getItem("authorid");
      const organizationid = localStorage.getItem("organizationid");
      
      // Get all user course enrollments
      const enrollments = await get("usercourseenrollment");
      
      // Get all users
      const response = await get("users");
      
      // Filter students who are:
      // 1. Have student role
      // 2. Belong to the organization
      // 3. Are enrolled in courses created by the authorid
      const filteredStudents = response.response.filter(student => {
        // Check if student has enrollments
        const studentEnrollments = enrollments.response.filter(enrollment => 
          enrollment.user?.id === student.id && 
          (enrollment?.course?.updatedBy?.id === authorid || (!enrollment?.course?.updatedBy && enrollment?.course?.createdBy?.id === authorid))
        );
        
        return student.role?.roletype === "Student" &&
               student.organization?.id === organizationid &&
               studentEnrollments.length > 0;
      });
  
      const options = filteredStudents.map((student) => ({
        value: student.id,
        label: `${student.firstname} ${student.lastname} (${student.email})`,
      }));
  
      setOptionsStudents(options);
      setStudents(filteredStudents);

      // Prepare progress data for all students
      const progressData = [];

      for (const student of filteredStudents) {
        // Get student courses
        const studentCourses = enrollments.response.filter(
          (enrollment) => enrollment.user?.id === student.id
        );

        // Get student events
        const events = await fetchEventsForStudent(student.id);

        // Create a row for each course the student is enrolled in
        for (const course of studentCourses) {
          const progressStatus = getProgressStatus(events, course.course?.id);
          
          progressData.push({
            studentId: student.id,
            studentName: `${student.firstname} ${student.lastname}`,
            studentEmail: student.email,
            courseId: course.course?.id,
            courseTitle: course.course?.course_title,
            courseThumbnail: course.course?.thumbnail,
            progressStatus: progressStatus
          });
        }
      }

      setAllProgressData(progressData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching Students data:", error);
      setLoading(false);
    }
  };

  // ✅ UPDATED: Now fetches tab events too
  const fetchEventsForStudent = async (studentId) => {
    try {
      // Fetch TAB events (NEW)
      const tabResponse = await get("globalevents/user/" + studentId + "?type=tabevent");
      
      // Fetch lesson events
      const lessonResponse = await get("globalevents/user/" + studentId + "?type=lessonevent");
      
      // Fetch course completed events
      const completedResponse = await get("globalevents/user/" + studentId + "?type=coursecompleted");

      // Organize tab events by course ID, keep most recent
      const tabEventsByCourse = tabResponse.response.reduce((acc, event) => {
        const courseId = event.course;
        if (!acc[courseId] || new Date(event.createdAt) > new Date(acc[courseId].createdAt)) {
          acc[courseId] = event;
        }
        return acc;
      }, {});

      // Organize lesson events by course ID and keep only the most recent one
      const lessonEventsByCourse = lessonResponse.response.reduce((acc, event) => {
        const courseId = event.course;
        if (!acc[courseId] || new Date(event.createdAt) > new Date(acc[courseId].createdAt)) {
          acc[courseId] = event;
        }
        return acc;
      }, {});

      // Organize course completed events by course ID
      const courseCompletedEventsByCourse = completedResponse.response.reduce((acc, event) => {
        const courseId = event.course;
        acc[courseId] = event;
        return acc;
      }, {});

      return {
        tabEvents: tabEventsByCourse,
        lessonEvents: lessonEventsByCourse,
        completedEvents: courseCompletedEventsByCourse
      };
    } catch (error) {
      console.error("Error fetching events for student:", error);
      return { tabEvents: {}, lessonEvents: {}, completedEvents: {} };
    }
  };

  // ✅ UPDATED: Now checks tab events with priority
  const getProgressStatus = (events, courseId) => {
    if (!events) return "No progress recorded";
    
    const { completedEvents, lessonEvents, tabEvents } = events;
    
    // Priority: Course Completed > Lesson Completed > Tab Completed > No Progress
    if (completedEvents[courseId]) {
      return "Course Completed";
    } else if (lessonEvents[courseId]) {
      return lessonEvents[courseId].name; // Full lesson completed
    } else if (tabEvents[courseId]) {
      return tabEvents[courseId].name; // Individual tab completed
    } else {
      return "No progress recorded";
    }
  };

  const handleStudentSelect = (selectedValue) => {
    setSelectedStudent(selectedValue === "" ? null : selectedValue);
    setCurrentPage(1);
  };

  // Filter data based on search term and selected student
  const filteredData = allProgressData.filter(item => {
    const matchesSearch = 
      item.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.studentEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.progressStatus.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStudent = selectedStudent ? item.studentId === selectedStudent : true;
    
    return matchesSearch && matchesStudent;
  });

  // Sort data based on sort configuration
  const sortedData = [...filteredData].sort((a, b) => {
    let aValue, bValue;
    
    switch (sortConfig.key) {
      case 'studentName':
        aValue = a.studentName.toLowerCase();
        bValue = b.studentName.toLowerCase();
        break;
      case 'studentEmail':
        aValue = a.studentEmail.toLowerCase();
        bValue = b.studentEmail.toLowerCase();
        break;
      case 'courseTitle':
        aValue = a.courseTitle.toLowerCase();
        bValue = b.courseTitle.toLowerCase();
        break;
      case 'progressStatus':
        aValue = a.progressStatus.toLowerCase();
        bValue = b.progressStatus.toLowerCase();
        break;
      default:
        return 0;
    }
    
    if (sortConfig.direction === 'ascending') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Pagination
  const paginatedData = sortedData.slice(
    (currentPage - 1) * rowsPerPage, 
    currentPage * rowsPerPage
  );

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'ascending' ? 
        'descending' : 'ascending'
    });
  };

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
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
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < Math.ceil(filteredData.length / rowsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <DashboardContent pageTitle="Students Progress">
          <Row className="mb-4 d-flex align-items-center">
            {/* <Col md={4} xl={4} lg={4} xs={12}>
              <Form.Group controlId="selectStudent" className="form-group">
                <Form.Label>Filter by Student (Optional):</Form.Label>
                <SelectField
                  options={optionsStudents}
                  onChange={handleStudentSelect}
                  placeholder="All Students"
                />
              </Form.Group>
            </Col> */}
            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Form.Group className="form-group">
                {/* <Form.Label>Search:</Form.Label> */}
                <InputGroup>
                  <Form.Control                  
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            <Col md={4} xl={4} lg={4} xs={12}></Col>
            <Col md={4} xl={4} lg={4} xs={12} className="d-flex justify-content-end">
              <Form.Group className="form-group">
                <Form.Label className="mt-0">Rows</Form.Label>
                <Form.Select 
                  style={{ width: '100px' }}
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          {loading ? (
            <div className="text-center my-5">
              <p>Loading student progress data...</p>
            </div>
          ) : filteredData.length > 0 ? (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Course Image</th>
                    <th 
                      onClick={() => handleSort('studentName')} 
                      style={{ cursor: 'pointer' }}
                    >
                      Student Name {sortConfig.key === 'studentName' && (
                        sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                      )}
                    </th>
                    <th 
                      onClick={() => handleSort('studentEmail')} 
                      style={{ cursor: 'pointer' }}
                    >
                      Student Email {sortConfig.key === 'studentEmail' && (
                        sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                      )}
                    </th>
                    <th 
                      onClick={() => handleSort('courseTitle')} 
                      style={{ cursor: 'pointer' }}
                    >
                      Course Title {sortConfig.key === 'courseTitle' && (
                        sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                      )}
                    </th>
                    <th 
                      onClick={() => handleSort('progressStatus')} 
                      style={{ cursor: 'pointer' }}
                    >
                      Progress Status {sortConfig.key === 'progressStatus' && (
                        sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                      )}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((item, index) => (
                    <tr key={index}>
                      <td style={{ width: '150px' }}>
                        <Link to={`/lms?id=${item.courseId}`}>
                          <img
                            src={item.courseThumbnail}
                            alt={item.courseTitle}
                            className="img-fluid"
                            style={{ maxHeight: '100px' }}
                          />
                        </Link>
                      </td>
                      <td>{item.studentName}</td>
                      <td>{item.studentEmail}</td>
                      <td>
                        <Link to={`/lms?id=${item.courseId}`}>
                          {item.courseTitle}
                        </Link>
                      </td>
                      <td>{item.progressStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              <nav className='d-flex justify-content-end my-5 align-items-center'>
                <Button
                  className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`}
                  onClick={handlePrevious}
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
                        <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
                      )}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`btn plain-btn ${currentPage === Math.ceil(filteredData.length / rowsPerPage) ? 'disabled' : ''}`}
                  onClick={handleNext}
                  disabled={currentPage === Math.ceil(filteredData.length / rowsPerPage)}
                >
                  Next
                </Button>
              </nav>
            </>
          ) : (
            <div className="text-center my-5">
              <p>No records found.</p>
            </div>
          )}
        
    </DashboardContent>
  );
}

export default StudentsProgress;