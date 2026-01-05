import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function Subjects() {
    const [subjects, setSubjects] = useState([]);
    const [filteredSubjects, setFilteredSubjects] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [subjectsPerPage, setSubjectsPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' }); // Default sorting by title

  useEffect(() => {
    fetchSubjects();
  }, []);

    const fetchSubjects = async () => {
      try {
        get('pqsubject')
          .then(response => {
            
            var role = localStorage.getItem("roletype");
          var organizationid = localStorage.getItem("organizationid");
          var subjectdata ='';
          if (role === 'superadmin') {
            subjectdata = response.response.filter(subject => role !== "employee" && role !== "organizationadmin" && !subject.organization );
          } else if (role === 'organizationadmin') {
            debugger
            subjectdata = response.response.filter(subject => role !== 'superadmin' && subject.organization?.id === organizationid);
          } else {
            subjectdata = response.response.filter(subject => role !== 'superadmin' && subject.organization?.id === organizationid);
          }
          subjectdata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setSubjects(subjectdata);
            setFilteredSubjects(subjectdata);
          })
          .catch(error => console.error('Error fetching data:', error));          
    
      } catch (error) {
        console.error('Error fetching Subjects:', error);
      }
    };
  
    const handleChange = (e) => {
      setSearchQuery(e.target.value);
      filterSubjects(e.target.value);
    };
  
    const filterSubjects = (query) => {
      const filteredSubs = subjects.filter(Sub =>
        Sub.title.toLowerCase().includes(query.toLowerCase())  ||
        Sub.course.course_title.toLowerCase().includes(query.toLowerCase()) 
      );
      setFilteredSubjects(filteredSubs);
      setCurrentPage(1);
    };
  
    const indexOfLastSub = currentPage * subjectsPerPage;
    const indexOfFirstSub = indexOfLastSub - subjectsPerPage;
    const currentSubs = filteredSubjects.slice(indexOfFirstSub, indexOfLastSub);
    async function handleDelete(Id) {
      try {
        await del(`pqsubject/${Id}`);
        // Refresh Subjects after deletion
        fetchSubjects();
      } catch (error) {
        console.error('Error deleting Subjects:', error);
      }
    }
    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredSubjects.length / subjectsPerPage);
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
      if (currentPage < Math.ceil(filteredSubjects.length / subjectsPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };
    const handleRowsPerPageChange = (e) => {
      setSubjectsPerPage(Number(e.target.value));
      setCurrentPage(1);
    };

    const handleSort = (key) => {
      let direction = 'asc';
      if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
      }
      const newSortConfig = { key, direction };
      setSortConfig(newSortConfig);
      
      // Apply sorting to filtered subjects
      const sortedSubjects = [...filteredSubjects].sort((a, b) => {
        if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
        if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    
      setFilteredSubjects(sortedSubjects);
    };
    
  return (
    <DashboardContent pageTitle="Subjects">
  <div>
        {/* <Row className='text-right my-5'>
          <Col md={{span:3, offset:9}}>
          <Button type="button" onClick={()=>window.location='/createIndustry'} className="fw-btn-fill btn-gradient-yellow">Create Category</Button>
          </Col>
        </Row> */}

      {/* <Form onSubmit={handleSubmit} className="mg-b-20"> */}
        <Row className="d-flex align-items-center">
          <Col md={4} className="form-group my-4">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control"  />
          </Col>
          <Col md={4} className="form-group"></Col>
          <Col md={{ span: 3, offset: 1 }}>
            <Button
              type="button"
              onClick={() => (window.location = "/createsubject")}
              className="fw-btn-fill btn-gradient-yellow"
            >
              Create Subject
            </Button>
            </Col>
        </Row>
      {/* </Form> */}
      <Row>
        <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={subjectsPerPage} onChange={handleRowsPerPageChange}>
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
                 {/* <th> */}
                {/*  <div className="form-check">
                    <Form.Control type="checkbox" className="form-check-input checkAll" /> 
                    <Form.Label className="form-check-label">Logo</Form.Label>
                  </div>*/}
                {/* </th>  */}
                <th onClick={() => handleSort('title')}>
                  Subjects {sortConfig.key === 'title' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                {/* <th>Course</th> */}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="requestedSubjects">

              {/* Render Subjects */}
              {currentSubs.map((Sub, index) => (
                <tr key={index}>
                   <td>{Sub.title}</td>
                   {/* <td>{Sub.course && Sub.course.course_title}</td> */}
                  <td><i onClick={()=>window.location='/editsubject?id='+ Sub.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i><i onClick={()=>handleDelete(Sub.id)} className="fa-regular fa-trash-can"></i></td>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredSubjects.length / subjectsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredSubjects.length / subjectsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Subjects;
