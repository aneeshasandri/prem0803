import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function RolesAssigned() {
    const [rolesAssigned, setRolesAssigned] = useState([]);
    const [filteredRolesAssigned, setFilteredRolesAssigned] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [rolesAssignedPerPage, setRolesAssignedPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortField, setSortField] = useState('');
    const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'
    
    useEffect(() => {
  
      fetchRolesAssigned();
    }, []);
  
    const fetchRolesAssigned = async () => {
      try {
        var organizationid = localStorage.getItem("organizationid");

        get('roleactivity')
          .then(response => {
            
            const rolesAssignedData = response.response.filter(rol => rol.role?.organization === organizationid);
            rolesAssignedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setRolesAssigned(rolesAssignedData);
            setFilteredRolesAssigned(rolesAssignedData);
          })
          .catch(error => console.error('Error fetching data:', error));          
    
      } catch (error) {
        console.error('Error fetching RolesAssigned:', error);
      }
    };
  
    const handleChange = (e) => {
      setSearchQuery(e.target.value);
      filterRolesAssigned(e.target.value);
    };
  
    const filterRolesAssigned = (query) => {
      const filteredAsss = rolesAssigned.filter(Ass => {
        const activityNames = Ass?.activity
          ? Ass.activity.map(activityItem => activityItem.name).join(', ').toLowerCase()
          : '';
        const groupName = Ass?.activity_group && Ass?.activity_group?.name
          ? Ass.activity_group.name.toLowerCase()
          : '';
        const roleName = Ass?.role?.role ? Ass.role.role.toLowerCase() : '';
        
        return (
          activityNames.includes(query.toLowerCase()) ||
          groupName.includes(query.toLowerCase()) ||
          roleName.includes(query.toLowerCase())
        );
      });
      setFilteredRolesAssigned(filteredAsss);
      setCurrentPage(1);
    };
    
    const sortRolesAssigned = (field) => {
      const order = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc'; // Toggle sort order
      setSortField(field);
      setSortOrder(order);
    
      const sortedData = [...filteredRolesAssigned].sort((a, b) => {
        const aValue = field === 'role' ? a?.role?.role : a?.activity_group?.name;
        const bValue = field === 'role' ? b?.role?.role : b?.activity_group?.name;
    
        if (aValue === bValue) return 0;
    
        if (!aValue) return order === 'asc' ? -1 : 1;
        if (!bValue) return order === 'asc' ? 1 : -1;
    
        return order === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      });
    
      setFilteredRolesAssigned(sortedData);
    };
    
    const indexOfLastAss = currentPage * rolesAssignedPerPage;
    const indexOfFirstAss = indexOfLastAss - rolesAssignedPerPage;
    const currentAsss = filteredRolesAssigned.slice(indexOfFirstAss, indexOfLastAss);
    async function handleDelete(Id) {
      try {
        await del(`roleactivity/${Id}`);
        // Refresh RolesAssigned after deletion
        fetchRolesAssigned();
      } catch (error) {
        console.error('Error deleting RolesAssigned:', error);
      }
    }
    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredRolesAssigned.length / rolesAssignedPerPage);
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
      if (currentPage < Math.ceil(filteredRolesAssigned.length / rolesAssignedPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };
    const handleRowsPerPageChange = (e) => {
      setRolesAssignedPerPage(Number(e.target.value));
      setCurrentPage(1);
    };
  return (
    <DashboardContent pageTitle="RolesAssigned">
  <div>
        {/* <Row className='text-right my-5'>
          <Col md={{span:3, offset:9}}>
          <Button type="button" onClick={()=>window.location='/createIndustry'} className="fw-btn-fill btn-gradient-yellow">Create Industry</Button>
          </Col>
        </Row> */}

      {/* <Form onSubmit={handleSubmit} className="mg-b-20"> */}
        <Row className="my-5 ">
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control"  />
          </Col>
        </Row>
      {/* </Form> */}
      <Row>
        <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={rolesAssignedPerPage} onChange={handleRowsPerPageChange}>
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
    <th onClick={() => sortRolesAssigned('role')}>
      Role {sortField === 'role' && (sortOrder === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => sortRolesAssigned('group')}>
      Groups {sortField === 'group' && (sortOrder === 'asc' ? '▲' : '▼')}
    </th>
    <th>Activities</th>
    <th>Actions</th>
  </tr>
</thead>

            <tbody id="requestedRolesAssigned">

              {/* Render RolesAssigned */}
              {currentAsss.map((ass, index) => (
                <tr key={index}>
                  <td>{ass?.role?.role}</td>
                  <td>{ass?.activity_group && ass?.activity_group?.name}</td>

                  <td>{ass?.activity && ass?.activity.map(activityItem => activityItem.name).join(', ')}</td>

                   {/* <td>{ass.group ? ass.group.join(', ') : ''}</td>
                    <td>{ass.activity ? ass.activity.join(', ') : ''}</td> */}
                  <td><i onClick={()=>handleDelete(ass.id)} className="fa-regular fa-trash-can"></i></td>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredRolesAssigned.length / rolesAssignedPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredRolesAssigned.length / rolesAssignedPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default RolesAssigned;
