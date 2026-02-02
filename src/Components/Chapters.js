import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function Chapters() {
    const [chapters, setChapters] = useState([]);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [chaptersPerPage, setChaptersPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const authorid = localStorage.getItem("authorid");
    const [sortField, setSortField] = useState('');
    const [sortDirection, setSortDirection] = useState('asc');

    const handleSort = (field) => {
      const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
      setSortField(field);
      setSortDirection(newDirection);
      
      const sortedChapters = [...filteredChapters].sort((a, b) => {
        let valueA = field === 'courseModule' ? a.courseModule?.title : a[field];
        let valueB = field === 'courseModule' ? b.courseModule?.title : b[field];
        
        valueA = valueA?.toLowerCase() || '';
        valueB = valueB?.toLowerCase() || '';

        if (newDirection === 'asc') {
          return valueA.localeCompare(valueB);
        }
        return valueB.localeCompare(valueA);
      });

      setFilteredChapters(sortedChapters);
    };

    useEffect(() => {
      fetchChapters();
    }, []);
  
    const fetchChapters = async () => {
      try {
        var role = localStorage.getItem("roletype");
        role = role.toLowerCase();
        var organizationid = localStorage.getItem("organizationid");
        
        // For teachers, get authorized course IDs
        let authorizedCourseIds = [];
        if (role === 'teacher') {
          const coursesResponse = await get('courses');
          authorizedCourseIds = coursesResponse.response
            .filter(course => 
              course.updatedBy?.id === authorid || 
              (!course.updatedBy && course.createdBy?.id === authorid)
            )
            .map(course => course.id);
        }
        
        get('coursechapter')
          .then(response => {
            var chapterdata = '';
            
            if (role === 'superadmin') {
              chapterdata = response.response.filter(chapter => role !== "employee" && role !== "organizationadmin" && !chapter.organization);
            } else if (role === 'organizationadmin') {
              // OA can see all units in their organization
              chapterdata = response.response.filter(chapter => role !== 'superadmin' && chapter.organization === organizationid);
            } else if (role === 'teacher') {
              // Teachers can only see units they created
              chapterdata = response.response.filter(chapter => role !== 'superadmin' && chapter.organization === organizationid
                && authorizedCourseIds.includes(chapter?.courseModule?.course));
            } else {
              // Students can see all units in their organization
              chapterdata = response.response.filter(chapter => role !== 'superadmin' && chapter.organization === organizationid);
            }
            
            chapterdata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setChapters(chapterdata);
            setFilteredChapters(chapterdata);
          })
          .catch(error => console.error('Error fetching data:', error));          
    
      } catch (error) {
        console.error('Error fetching Units:', error);
      }
    };
  
    const handleChange = (e) => {
      setSearchQuery(e.target.value);
      filterChapters(e.target.value);
    };
  
    const filterChapters = (query) => {
      const filteredChaps = chapters.filter(Chap =>
        Chap.title.toLowerCase().includes(query.toLowerCase()) ||
        Chap.courseModule.title.toLowerCase().includes(query.toLowerCase()) 
      );
      setFilteredChapters(filteredChaps);
      setCurrentPage(1);
    };
  
    const indexOfLastChap = currentPage * chaptersPerPage;
    const indexOfFirstChap = indexOfLastChap - chaptersPerPage;
    const currentChaps = filteredChapters.slice(indexOfFirstChap, indexOfLastChap);

    async function handleDelete(Id) {
      try {
        await del(`coursechapter/${Id}`);
        // Refresh Chapters after deletion
        fetchChapters();
      } catch (error) {
        console.error('Error deleting Units:', error);
      }
    }

    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredChapters.length / chaptersPerPage);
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
      if (currentPage < Math.ceil(filteredChapters.length / chaptersPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };

    const handleRowsPerPageChange = (e) => {
      setChaptersPerPage(Number(e.target.value));
      setCurrentPage(1);
    };

    // Check user role to determine permissions
    const role = localStorage.getItem("roletype");
    const canEdit = role === 'superadmin' || role === 'organizationadmin' || role === 'teacher';
    const canCreate = role === 'superadmin' || role === 'organizationadmin' || role === 'teacher';

  return (
    <DashboardContent pageTitle="Units">
      <div>
        <Row className="my-5">
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control" />
          </Col>
          <Col md={{span:3, offset:5}}>
            {canCreate && (
              <Button type="button" onClick={()=>window.location='/createunit'} className="fw-btn-fill btn-gradient-yellow">Create Unit</Button>
            )}
          </Col>
        </Row>

        <Row>
          <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={chaptersPerPage} onChange={handleRowsPerPageChange}>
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
                <th onClick={() => handleSort('title')} style={{cursor: 'pointer'}}>
                  Unit {sortField === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('courseModule')} style={{cursor: 'pointer'}}>
                  Module {sortField === 'courseModule' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>

            <tbody id="requestedChapters">
              {/* Render Chapters */}
              {currentChaps.map((Chap, index) => (
                <tr key={index}>
                  <td>{Chap.title}</td>
                  <td>{Chap.courseModule && Chap.courseModule.title}</td>
                  {canEdit && (
                    <td>
                      <i onClick={()=>window.location='/editunit?id='+ Chap.id} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer' }}></i>
                      <i onClick={()=>handleDelete(Chap.id)} className="fa-regular fa-trash-can" style={{ cursor: 'pointer' }}></i>
                    </td>
                  )}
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredChapters.length / chaptersPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredChapters.length / chaptersPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Chapters;