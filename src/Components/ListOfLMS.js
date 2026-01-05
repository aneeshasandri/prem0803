import React, { useState, useEffect } from 'react';
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { get,del } from './rest'


function ListOfLMS() {
  const [organizations, setOrganizations] = useState([]);
  const [filteredOrganizations, setFilteredOrganizations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [organizationsPerPage, setOrganizationsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'ascending'
  });
  

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
        get('lms')
            .then(response => {
                
                var role = localStorage.getItem("roletype");
                var organizationid = localStorage.getItem("organizationid");
                var authorid = localStorage.getItem("authorid");
                var lmsdata = '';

                if (role === 'superadmin') {
                    // Filter data for superadmin
                    lmsdata = response.response.filter(lms => lms.lms_cluster !== null && lms.lms_cluster.name === 'superadmin');
                } else if (role === 'organizationadmin') {
                  lmsdata = response.response.filter(lms => {
                    return lms.organization && lms.organization === organizationid 
                    ;
                  });
                } else{
                  debugger
                  lmsdata = response.response.filter(lms => {
                    return lms.organization && lms.organization === organizationid &&
                    (lms?.course?.updatedBy === authorid || (!lms?.course?.updatedBy && lms?.course?.createdBy === authorid));
                  });
                }       
                lmsdata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));         
                setOrganizations(lmsdata);
                setFilteredOrganizations(lmsdata);
            })
            .catch(error => console.error('Error fetching data:', error));
    } catch (error) {
        console.error('Error fetching Lesson:', error);
    }
};
const sortData = (key) => {
  let direction = 'ascending';
  if (sortConfig.key === key && sortConfig.direction === 'ascending') {
    direction = 'descending';
  }
  
  const sortedData = [...filteredOrganizations].sort((a, b) => {
    // Handle nested objects
    const aValue = key.includes('.') ? 
      key.split('.').reduce((obj, i) => obj?.[i], a) : 
      a[key];
    const bValue = key.includes('.') ? 
      key.split('.').reduce((obj, i) => obj?.[i], b) : 
      b[key];

    if (aValue < bValue) return direction === 'ascending' ? -1 : 1;
    if (aValue > bValue) return direction === 'ascending' ? 1 : -1;
    return 0;
  });

  setFilteredOrganizations(sortedData);
  setSortConfig({ key, direction });
};
const handleRowsPerPageChange = (e) => {
  setOrganizationsPerPage(Number(e.target.value));
  setCurrentPage(1);
};
  async function handleDelete(orgId) {
    try {
      await del(`lms/${orgId}`);
      fetchOrganizations();
    } catch (error) {
      console.error('Error deleting organization:', error);
    }
  }

  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterOrganizations(e.target.value);
  };

  const filterOrganizations = (query) => {
    const filteredOrgs = organizations.filter(org => {
        // Safely access properties with optional chaining (?.)
        const industry = org.category?.industry?.toLowerCase();
        const courseTitle = org.course?.course_title?.toLowerCase();
        const moduleTitle = org.courseModule?.title?.toLowerCase();
        const chapterTitle = org.courseChapter?.title?.toLowerCase();
        const lessonTitle = org.lesson_title?.toLowerCase();

        // Check if any field includes the search query
        return (
            (industry && industry.includes(query.toLowerCase())) ||
            (courseTitle && courseTitle.includes(query.toLowerCase())) ||
            (moduleTitle && moduleTitle.includes(query.toLowerCase())) ||
            (chapterTitle && chapterTitle.includes(query.toLowerCase())) ||
            (lessonTitle && lessonTitle.includes(query.toLowerCase()))
        );
    });

    setFilteredOrganizations(filteredOrgs);
    setCurrentPage(1);
};

  const indexOfLastOrg = currentPage * organizationsPerPage;
  const indexOfFirstOrg = indexOfLastOrg - organizationsPerPage;
  const currentOrgs = filteredOrganizations.slice(indexOfFirstOrg, indexOfLastOrg);

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredOrganizations.length / organizationsPerPage);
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
    if (currentPage < Math.ceil(filteredOrganizations.length / organizationsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <DashboardContent pageTitle="List of Lesson">
      <div>
        <Row className='text-right my-4 d-flex align-items-center'>
        <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} placeholder="Search ..." className="form-control" onChange={handleChange} />
          </Col>
          <Col md={{span:3, offset:5}}>
          <Button type="button" onClick={()=>window.location='/createlesson'} className="fw-btn-fill btn-gradient-yellow">Create Lesson</Button>
          </Col>
        </Row>
        <Row>
          <Col md={{span:1, offset:11}} className="form-group mb-4">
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

      {/* <Form onSubmit={handleSubmit} className="mg-b-20"> */}
        <Row className=" ">
          
          {/* <div className="col-4-xxxl col-xl-4 col-lg-3 col-12 form-group">
            <Form.Control type="text" name="area" value={formData.area} onChange={handleChange} placeholder="SearchArea ..." className="form-control" onChange={handleChange} />
          </div>
          <div className="col-4-xxxl col-xl-3 col-lg-3 col-12 form-group">
            <Form.Control type="text" name="username" value={formData.username} onChange={handleChange} placeholder="SearchUsername ..." className="form-control" onChange={handleChange} />
          </div> */}
          {/* <div className="col-1-xxxl col-xl-2 col-lg-3 col-12 form-group">
            <button type="submit" className="fw-btn-fill btn-gradient-yellow">SEARCH</button>
          </div> */}
        </Row>
      {/* </Form> */}
      
        <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Table className="table display data-table" striped hover responsive>
          <thead>
  <tr>
    <th onClick={() => sortData('category.industry')}>
      Category {sortConfig.key === 'category.industry' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
    </th>
    <th onClick={() => sortData('course.course_title')}>
      Course {sortConfig.key === 'course.course_title' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
    </th>
    <th onClick={() => sortData('courseModule.title')}>
      Module {sortConfig.key === 'courseModule.title' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
    </th>
    <th onClick={() => sortData('courseChapter.title')}>
      Unit {sortConfig.key === 'courseChapter.title' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
    </th>
    <th onClick={() => sortData('lesson_title')}>
      Title {sortConfig.key === 'lesson_title' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
    </th>
    <th>Actions</th>
  </tr>
</thead>

            <tbody id="requestedLMS">
            
              {/* Render LMS */}
              {currentOrgs.map((org, index) => (
                <tr key={index}>
                  {/* <td><img alt='thumbnail' src={org.thumbnail_URL} width={100}></img></td> */}
                  {/* <td>{org.adminusername}</td> */}
                  <td>{org.category && org.category.industry }</td>
                  <td>{org.course.course_title}</td>
                  <td>{org.courseModule && org.courseModule.title}</td>
                  <td>{org.courseChapter && org.courseChapter.title}</td>
                  <td>{org.lesson_title}</td>

                  <td><i onClick={()=>window.location='/editlesson?id='+ org.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i><i onClick={()=>handleDelete(org.id)} className="fa-regular fa-trash-can"></i></td>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredOrganizations.length / organizationsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredOrganizations.length / organizationsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default ListOfLMS;
