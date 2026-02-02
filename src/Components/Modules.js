import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function Modules() {
    const [modules, setModules] = useState([]);
    const [filteredModules, setFilteredModules] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [modulesPerPage, setModulesPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    var authorid = localStorage.getItem("authorid");
    const [sortField, setSortField] = useState('');
    const [sortDirection, setSortDirection] = useState('asc');
    

    useEffect(() => {
      fetchModules();
    }, []);
  
    const fetchModules = async () => {
      try {
        get('coursemodule')
          .then(response => {
            
            var role = localStorage.getItem("roletype");
            var organizationid = localStorage.getItem("organizationid");
            var moduledata = '';
            
            if (role === 'superadmin') {
              moduledata = response.response.filter(module => role !== "employee" && role !== "organizationadmin" && !module.organization);
            } else if (role === 'organizationadmin') {
              // OA can see all modules in their organization
              moduledata = response.response.filter(module => role !== 'superadmin' && module.organization === organizationid);
            } else if (role === 'teacher') {
              // Teachers can only see modules they created
              moduledata = response.response.filter(module => role !== 'superadmin' && module.organization === organizationid 
                && (module?.course?.updatedBy === authorid || (!module?.course?.updatedBy && module?.course?.createdBy === authorid)));
            } else {
              // Students can see all modules in their organization
              moduledata = response.response.filter(module => role !== 'superadmin' && module.organization === organizationid);
            }
            
            moduledata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setModules(moduledata);
            setFilteredModules(moduledata);
          })
          .catch(error => console.error('Error fetching data:', error));          
    
      } catch (error) {
        console.error('Error fetching Modules:', error);
      }
    };
  
    const handleChange = (e) => {
      setSearchQuery(e.target.value);
      filterModules(e.target.value);
    };

    const handleSort = (field) => {
      const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
      setSortField(field);
      setSortDirection(newDirection);
      
      const sortedModules = [...filteredModules].sort((a, b) => {
        let valueA = field === 'course' ? a.course?.course_title : a[field];
        let valueB = field === 'course' ? b.course?.course_title : b[field];
        
        valueA = valueA?.toLowerCase() || '';
        valueB = valueB?.toLowerCase() || '';
    
        if (newDirection === 'asc') {
          return valueA.localeCompare(valueB);
        }
        return valueB.localeCompare(valueA);
      });
    
      setFilteredModules(sortedModules);
    };

    const filterModules = (query) => {
      const filteredMods = modules.filter(Mod =>
        Mod.title.toLowerCase().includes(query.toLowerCase()) ||
        Mod.course.course_title.toLowerCase().includes(query.toLowerCase()) 
      );
      setFilteredModules(filteredMods);
      setCurrentPage(1);
    };
  
    const indexOfLastMod = currentPage * modulesPerPage;
    const indexOfFirstMod = indexOfLastMod - modulesPerPage;
    const currentMods = filteredModules.slice(indexOfFirstMod, indexOfLastMod);

    async function handleDelete(Id) {
      try {
        await del(`coursemodule/${Id}`);
        // Refresh Modules after deletion
        fetchModules();
      } catch (error) {
        console.error('Error deleting Modules:', error);
      }
    }

    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredModules.length / modulesPerPage);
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
      if (currentPage < Math.ceil(filteredModules.length / modulesPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };

    const handleRowsPerPageChange = (e) => {
      setModulesPerPage(Number(e.target.value));
      setCurrentPage(1);
    };

    // Check user role to determine permissions
    const role = localStorage.getItem("roletype");
    const canEdit = role === 'superadmin' || role === 'organizationadmin' || role === 'teacher';
    const canCreate = role === 'superadmin' || role === 'organizationadmin' || role === 'teacher';

  return (
    <DashboardContent pageTitle="Modules">
      <div>
        <Row className="d-flex align-items-center">
          <Col md={4} className="form-group my-4">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control" />
          </Col>
          <Col md={4} className="form-group"></Col>
          <Col md={{ span: 3, offset: 1 }}>
            {canCreate && (
              <Button
                type="button"
                onClick={() => (window.location = "/createmodule")}
                className="fw-btn-fill btn-gradient-yellow"
              >
                Create Module
              </Button>
            )}
          </Col>
        </Row>

        <Row>
          <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={modulesPerPage} onChange={handleRowsPerPageChange}>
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
                  Module {sortField === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('course')} style={{cursor: 'pointer'}}>
                  Course {sortField === 'course' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>

            <tbody id="requestedModules">
              {/* Render Modules */}
              {currentMods.map((Mod, index) => (
                <tr key={index}>
                  <td>{Mod.title}</td>
                  <td>{Mod.course && Mod.course.course_title}</td>
                  {canEdit && (
                    <td>
                      <i onClick={()=>window.location='/editmodule?id='+ Mod.id} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer' }}></i>
                      <i onClick={()=>handleDelete(Mod.id)} className="fa-regular fa-trash-can" style={{ cursor: 'pointer' }}></i>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredModules.length / modulesPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredModules.length / modulesPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Modules;