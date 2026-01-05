import React, { useState, useEffect } from 'react';
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import { get, del, put } from './rest';
import Select from 'react-select';
import moment from 'moment';

function DefaultCourse() {
  const [DefaultCourse, setDefaultCourse] = useState([]);
  const [filteredDefaultCourse, setFilteredDefaultCourse] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [DefaultCoursePerPage, setDefaultCoursePerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'course_title', direction: 'ascending' });
  const [showInstructorModal, setShowInstructorModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");
  const role = localStorage.getItem("roletype");

  useEffect(() => {
    fetchDefaultCourse();
  }, []);

  // Utility function to filter active courses based on calendar dates
  const filterActiveCourses = (courses, calendarData) => {
    const today = moment().startOf('day');
    
    return courses.filter(course => {
      // Find calendar entries for this course
      const courseCalendars = calendarData.filter(cal => 
        cal.course?.id === course.id || cal.course?._id === course.id
      );
      
      // If no calendar entry exists, show the course
      if (courseCalendars.length === 0) {
        return true;
      }
      
      // Check if any calendar entry is active
      return courseCalendars.some(cal => {
        const startDate = moment(cal.start_date).startOf('day');
        const endDate = moment(cal.end_date).endOf('day');
        return today.isSameOrAfter(startDate) && today.isSameOrBefore(endDate);
      });
    });
  };

  const fetchDefaultCourse = async () => {
    try {
      // Fetch courses
      const coursesResponse = await get('courses');
      
      // Fetch calendar data to check active status
      const calendarResponse = await get('coursecalendar');
      
      let coursedata = [];
      
      if (role === 'superadmin') {
        // Superadmin sees all courses (excluding quizzes)
        coursedata = coursesResponse.response.filter(course => 
          course.type !== 'Quiz'
        );
      } else if (role === 'organizationadmin' || role === 'teacher') {  
        // Filter by organization AND exclude quizzes
        coursedata = coursesResponse.response.filter(course => 
          course.organization && 
          course.organization === organizationid &&
          course.type !== 'Quiz'
        );
      } else {
        // Filter by organization, creator AND exclude quizzes
        coursedata = coursesResponse.response.filter(course => 
          course.organization && 
          course.organization === organizationid &&
          (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid)) &&
          course.type !== 'Quiz'
        );
      }
      
      // Filter to show only active courses based on calendar dates
      const activeCourses = filterActiveCourses(coursedata, calendarResponse.response);
      
      // Sort by creation date
      activeCourses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setDefaultCourse(activeCourses);
      setFilteredDefaultCourse(activeCourses);
      
      console.log("Total courses:", coursedata.length);
      console.log("Active courses:", activeCourses.length);
    } catch (error) {
      console.error('Error fetching DefaultCourse:', error);
    }
  };

  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterDefaultCourse(e.target.value);
  };

  async function handleDelete(orgId) {
    try {
      await del(`courses/${orgId}`);
      fetchDefaultCourse();
    } catch (error) {
      console.error('Error deleting organization:', error);
    }
  }

  const filterDefaultCourse = (query) => {
    const lowerCaseQuery = query.toLowerCase();
  
    const filteredCourses = DefaultCourse.filter(course => {
      const instructorFullName = course.updatedBy ? 
        `${course.updatedBy?.firstname || ''} ${course.updatedBy?.lastname || ''}`.trim().toLowerCase() :
        `${course.createdBy?.firstname || ''} ${course.createdBy?.lastname || ''}`.trim().toLowerCase();

      return (
        instructorFullName.includes(lowerCaseQuery) ||
        (course.course_title && course.course_title.toLowerCase().includes(lowerCaseQuery)) ||
        (course.category && course.category?.industry && course.category?.industry.toLowerCase().includes(lowerCaseQuery)) ||
        (course.price && course.price.toString().toLowerCase().includes(lowerCaseQuery)) ||
        (course.discount && course.discount.toString().toLowerCase().includes(lowerCaseQuery))
      );
    });
  
    setFilteredDefaultCourse(filteredCourses);
    setCurrentPage(1);
  };
  
  const sortColumns = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  
    const sortedCourses = [...filteredDefaultCourse].sort((a, b) => {
      let aValue, bValue;
  
      if (key === 'price' || key === 'discount') {
        aValue = parseFloat(a[key]) || 0;
        bValue = parseFloat(b[key]) || 0;
      } else if (key === 'createdBy?.firstname') {
        aValue = a.updatedBy ? 
          `${a.updatedBy?.firstname || ''} ${a.updatedBy?.lastname || ''}`.trim().toLowerCase() :
          `${a.createdBy?.firstname || ''} ${a.createdBy?.lastname || ''}`.trim().toLowerCase();
        bValue = b.updatedBy ? 
          `${b.updatedBy?.firstname || ''} ${b.updatedBy?.lastname || ''}`.trim().toLowerCase() :
          `${b.createdBy?.firstname || ''} ${b.createdBy?.lastname || ''}`.trim().toLowerCase();
      } else if (key === 'category') {
        aValue = a.category?.industry?.toLowerCase() || '';
        bValue = b.category?.industry?.toLowerCase() || '';
      } else {
        aValue = a[key]?.toString().toLowerCase() || '';
        bValue = b[key]?.toString().toLowerCase() || '';
      }
  
      if (aValue < bValue) return direction === 'ascending' ? -1 : 1;
      if (aValue > bValue) return direction === 'ascending' ? 1 : -1;
      return 0;
    });
  
    setFilteredDefaultCourse(sortedCourses);
  };

  const fetchInstructors = async () => {
    try {
      const response = await get('users');
      const formattedInstructors = response.response
        .filter(instructor => instructor?.role?.roletype !== 'Student' && instructor?.organization?.id === organizationid)
        .map(instructor => ({
          value: instructor.id,
          label: `${instructor.firstname} ${instructor.lastname} (${instructor.email})`
        }));
      setInstructors(formattedInstructors);
    } catch (error) {
      console.error('Error fetching instructors:', error);
    }
  };

  const handleInstructorChange = async () => {
    try {
      const formdata = { updatedBy: selectedInstructor };
      const response = await put(`courses/${selectedCourse.id}`, formdata);
      
      if (response.statusCode === 200) {
        console.log('Instructor changed successfully');
      } else {
        console.error('Failed to change instructor');
      }
      setShowInstructorModal(false);
      fetchDefaultCourse();
    } catch (error) {
      console.error('Error changing instructor:', error);
    }
  };

  const indexOfLastcourse = currentPage * DefaultCoursePerPage;
  const indexOfFirstcourse = indexOfLastcourse - DefaultCoursePerPage;
  const currentcourses = filteredDefaultCourse.slice(indexOfFirstcourse, indexOfLastcourse);

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredDefaultCourse.length / DefaultCoursePerPage);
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
    if (currentPage < Math.ceil(filteredDefaultCourse.length / DefaultCoursePerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleRowsPerPageChange = (e) => {
    setDefaultCoursePerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <DashboardContent pageTitle="Courses">
      <div>
        <Row className='text-right my-5 d-flex align-items-center'>
          <Col md={4} className="form-group">
            <Form.Control 
              type="text" 
              name="name" 
              value={searchQuery} 
              placeholder="Search ..." 
              className="form-control" 
              onChange={handleChange} 
            />
          </Col>
          <Col md={{span: 3, offset: 5}}>
            <Button 
              type="button" 
              onClick={() => window.location = '/createcourse'} 
              className="fw-btn-fill btn-gradient-yellow"
            >
              Create Course
            </Button>
          </Col>
        </Row>

        <Row>
          <Col md={{span: 1, offset: 11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={DefaultCoursePerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>

        <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Table className="table display data-table" striped hover responsive>
            <thead>
              <tr>
                <th>Image</th>
                <th className="sortable-header" onClick={() => sortColumns('course_title')}>
                  Title <span className="sort-icon">{sortConfig.key === 'course_title' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}</span>
                </th>
                <th className="sortable-header" onClick={() => sortColumns('category')}>
                  Category <span className="sort-icon">{sortConfig.key === 'category' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}</span>
                </th>
                <th className="sortable-header" onClick={() => sortColumns('price')}>
                  Price <span className="sort-icon">{sortConfig.key === 'price' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}</span>
                </th>
                <th className="sortable-header" onClick={() => sortColumns('discount')}>
                  Discount <span className="sort-icon">{sortConfig.key === 'discount' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}</span>
                </th>
                <th className="sortable-header" onClick={() => sortColumns('createdBy?.firstname')}>
                  Instructor <span className="sort-icon">{sortConfig.key === 'createdBy?.firstname' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}</span>
                </th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody id="requestedDefaultCourse">
              {currentcourses.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">No active courses found</td>
                </tr>
              ) : (
                currentcourses.map((course, index) => (
                  <tr key={index}>
                    <td><img src={course.thumbnail} alt='courseimage' width={100} /></td>
                    <td>{course.course_title}</td>
                    <td>{course?.category?.industry}</td>
                    <td>{course.price}</td>
                    <td>{course.discount || "-"}</td>
                    <td>
                      {course.updatedBy ? 
                        `${course.updatedBy?.firstname || ''} ${course.updatedBy?.lastname || ''}` : 
                        `${course.createdBy?.firstname || ''} ${course.createdBy?.lastname || ''}`
                      }
                      <p 
                        onClick={() => {
                          setSelectedCourse(course);
                          setShowInstructorModal(true);
                          fetchInstructors();
                        }} 
                        style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline', marginTop: '5px' }}
                      >
                        Change Instructor
                      </p>
                    </td>
                    <td>
                      <i 
                        onClick={() => window.location = '/editcourse?id=' + course.id} 
                        className='fa fa-edit' 
                        style={{ paddingRight: '10px', cursor: 'pointer' }}
                      />
                      <i 
                        onClick={() => handleDelete(course.id)} 
                        className="fa-regular fa-trash-can" 
                        style={{ cursor: 'pointer' }}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>

        {/* Pagination */}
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
                  <button onClick={() => setCurrentPage(pageNumber)} className="page-link">
                    {pageNumber}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button
            className={`btn plain-btn ${currentPage === Math.ceil(filteredDefaultCourse.length / DefaultCoursePerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredDefaultCourse.length / DefaultCoursePerPage)}
          >
            Next
          </Button>
        </nav>

        {/* Instructor Change Modal */}
        <Modal show={showInstructorModal} onHide={() => setShowInstructorModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Change Instructor</Modal.Title>
          </Modal.Header>
          <Modal.Body className='form-group'>
            <Select
              options={instructors}
              onChange={(selected) => setSelectedInstructor(selected?.value)}
              placeholder="Select Instructor"
              className="basic-single"
              classNamePrefix="select"
              isClearable
              isSearchable
              value={instructors.find(option => option.value === selectedInstructor)}
              menuPortalTarget={document.body}
              styles={{
                menuPortal: base => ({ ...base, zIndex: 9999 })
              }}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="primary" 
              onClick={handleInstructorChange} 
              className="fw-btn-fill btn-gradient-yellow"
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </DashboardContent>
  );
}

export default DefaultCourse;