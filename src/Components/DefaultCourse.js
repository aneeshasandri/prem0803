import React, { useState, useEffect } from 'react';
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import { get, del, put } from './rest';
import Select from 'react-select';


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
  
  useEffect(() => {
    fetchDefaultCourse();
  }, []);

  const fetchDefaultCourse = async () => {
    try {
      get('courses')
          .then(response => {
            
            var role = localStorage.getItem("roletype");
          var organizationid = localStorage.getItem("organizationid");
          var authorid = localStorage.getItem("authorid");
          var coursedata ='';
          if (role === 'superadmin') {
            coursedata = response.response.filter(admin => admin.role?.roletype !== "employee" && admin.role?.roletype !== "organizationadmin" );
          } else if (role === 'organizationadmin') {
            coursedata = response.response.filter(admin => admin.organization && admin.organization === organizationid);
          } else {
            // For teachers/instructors - show all courses in their organization
            coursedata = response.response.filter(admin => admin.organization && admin.organization === organizationid);
          }
          coursedata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setDefaultCourse(coursedata);
            setFilteredDefaultCourse(coursedata);
          })
          .catch(error => console.error('Error fetching data:', error)); 
     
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
      // Refresh organizations after deletion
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
    setCurrentPage(1); // Reset pagination to first page when filtering
  };
  
  const sortColumns = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  
    const sortedCourses = [...filteredDefaultCourse].sort((a, b) => {
      let aValue, bValue;
  
      // Check which column is being sorted
      if (key === 'price' || key === 'discount') {
        // Sort `price` and `discount` as numbers
        aValue = parseFloat(a[key]) || 0;
        bValue = parseFloat(b[key]) || 0;
       } else if (key === 'createdBy?.firstname') {
        // Sort by updatedBy if available, otherwise use createdBy
        aValue = a.updatedBy ? 
          `${a.updatedBy?.firstname || ''} ${a.updatedBy?.lastname || ''}`.trim().toLowerCase() :
          `${a.createdBy?.firstname || ''} ${a.createdBy?.lastname || ''}`.trim().toLowerCase();
        bValue = b.updatedBy ? 
          `${b.updatedBy?.firstname || ''} ${b.updatedBy?.lastname || ''}`.trim().toLowerCase() :
          `${b.createdBy?.firstname || ''} ${b.createdBy?.lastname || ''}`.trim().toLowerCase();
      }
       else if (key === 'category') {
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
  
  // Add this function to fetch instructors
  const fetchInstructors = async () => {
    var organizationid = localStorage.getItem("organizationid");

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

  // Add this function to handle instructor change
  const handleInstructorChange = async () => {
    try {
      const formdata = { updatedBy: selectedInstructor};
      const response = await put(`courses/${selectedCourse.id}`, formdata);
      if (response.statusCode === 200) {
        console.log('Instructor changed successfully');
      } else {
        console.error('Failed to change instructor');
      }
      setShowInstructorModal(false);
      fetchDefaultCourse(); // Refresh the course list
    } catch (error) {
      console.error('Error changing instructor:', error);
    }
  };

  // Check if user can edit/delete courses
  const canEditCourse = (course) => {
    var role = localStorage.getItem("roletype");
    var authorid = localStorage.getItem("authorid");
    
    if (role === 'superadmin' || role === 'organizationadmin') {
      return true;
    }
    
    // For teachers - only allow edit/delete if they created the course
    return (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid));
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

  // Check if current user can create courses
  const canCreateCourse = () => {
    var role = localStorage.getItem("roletype");
    return role === 'superadmin' || role === 'organizationadmin';
  };

  return (
    <DashboardContent pageTitle="Courses">
      <div>
        <Row className='text-right my-5 d-flex align-items-center'>
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} placeholder="Search ..." className="form-control" onChange={handleChange} />
          </Col>
          {canCreateCourse() && (
            <Col md={{span:3, offset:5}}>
              <Button type="button" onClick={()=>window.location='/createcourse'} className="fw-btn-fill btn-gradient-yellow">Create Course</Button>
            </Col>
          )}
        </Row>

        <Row>
          <Col md={{span:1, offset:11}} className="form-group mb-4">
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
              {/* Render Default Course */}
              {currentcourses.map((course, index) => (
                <tr key={index}>
                  <td><img src={course.thumbnail} alt='courseimage' width={100}></img></td>
                  <td>{course.course_title}</td>
                  <td>{course?.category?.industry}</td>
                  <td>{course.price}</td>
                  <td>{course.discount || "-"}</td>
                  <td>
                    {course.updatedBy ? 
                      `${course.updatedBy?.firstname || ''} ${course.updatedBy?.lastname || ''}` : 
                      `${course.createdBy?.firstname || ''} ${course.createdBy?.lastname || ''}`
                    }
                    {canEditCourse(course) && (
                      <p onClick={() => {
                        setSelectedCourse(course);
                        setShowInstructorModal(true);
                        fetchInstructors();
                      }} style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}>
                        Change Instructor
                      </p>
                    )}
                  </td>
                  <td>
                    {canEditCourse(course) ? (
                      <>
                        <i onClick={()=>window.location='/editcourse?id='+ course.id} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer' }}></i>
                        <i onClick={()=>handleDelete(course.id)} className="fa-regular fa-trash-can" style={{ cursor: 'pointer' }}></i>
                      </>
                    ) : (
                      <span style={{ color: '#999' }}>View Only</span>
                    )}
                  </td>
                </tr>
              ))}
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
                  <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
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
        
        {/* Modal for changing instructor */}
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
            <Button variant="primary" onClick={handleInstructorChange} className="fw-btn-fill btn-gradient-yellow">
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </DashboardContent>
  );
}

export default DefaultCourse;