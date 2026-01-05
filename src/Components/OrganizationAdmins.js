import React, { useState, useEffect } from 'react';
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function OrganizationAdmins() {
  const [organizationAdmins, setOrganizationAdmins] = useState([]);
  const [filteredOrganizationAdmins, setFilteredOrganizationAdmins] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [organizationAdminsPerPage, setOrganizationAdminsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('createdAt'); // Default sorting by creation date
  const [sortDirection, setSortDirection] = useState('desc'); // Default sorting direction

  useEffect(() => {
    fetchOrganizationAdmins();
  }, []);

  const fetchOrganizationAdmins = async () => {
    debugger
    try {
      get('users')
        .then(response => {
          var role = localStorage.getItem("roletype");
          var organizationid = localStorage.getItem("organizationid");
          var orgAdmins = '';
          if (role === 'superadmin') {
            orgAdmins = response.response.filter(admin => admin.role && admin.role?.roletype !== "Student" && admin.role?.roletype !== "superadmin");
          } else if (role === 'organizationadmin') {
            orgAdmins = response.response.filter(admin => admin.role && admin.role?.roletype !== 'superadmin' && admin.role?.roletype !== 'Student' && admin.organization && admin.organization?.id === organizationid);
          } else {
            orgAdmins = response.response.filter(admin => admin.role && admin.role?.roletype !== 'superadmin' && admin.role?.roletype !== 'Student' && admin.organization && admin.organization?.id === organizationid);
          }
          setOrganizationAdmins(orgAdmins);
          setFilteredOrganizationAdmins(orgAdmins);
        })
        .catch(error => console.error('Error fetching data:', error));
    } catch (error) {
      console.error('Error fetching OrganizationAdmins:', error);
    }
  };

  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterOrganizationAdmins(e.target.value);
  };

  const filterOrganizationAdmins = (query) => {
    const lowerCaseQuery = query.toLowerCase();
    const filteredOrgAdmins = organizationAdmins.filter((OrgAdmin) => {
      const fullName = `${OrgAdmin.firstname || ''} ${OrgAdmin.lastname || ''}`.trim().toLowerCase();
      const email = OrgAdmin.email ? OrgAdmin.email.toLowerCase() : '';
      const role = OrgAdmin.role?.role ? OrgAdmin.role.role.toLowerCase() : '';
      const state = OrgAdmin.state ? OrgAdmin.state.toLowerCase() : '';
      const city = OrgAdmin.city ? OrgAdmin.city.toLowerCase() : '';
      const phone = OrgAdmin.phoneNumber ? OrgAdmin.phoneNumber.toLowerCase() : '';

      return (
        fullName.includes(lowerCaseQuery) ||
        email.includes(lowerCaseQuery) ||
        role.includes(lowerCaseQuery) ||
        state.includes(lowerCaseQuery) ||
        city.includes(lowerCaseQuery) ||
        phone.includes(lowerCaseQuery)
      );
    });
    setFilteredOrganizationAdmins(sortData(filteredOrgAdmins, sortField, sortDirection));
    setCurrentPage(1);
  };

  const sortData = (data, field, direction) => {
    return [...data].sort((a, b) => {
      const getValue = (obj, path) => path.split('.').reduce((acc, part) => acc && acc[part], obj);
      let aValue = getValue(a, field) || '';
      let bValue = getValue(b, field) || '';
  
      if (field === 'phoneNumber') {
        aValue = aValue.replace(/\D/g, ''); // Remove non-digits
        bValue = bValue.replace(/\D/g, '');
      }

      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  };
  

  const handleSort = (field) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(newDirection);
    setFilteredOrganizationAdmins(sortData(filteredOrganizationAdmins, field, newDirection));
  };

  const indexOfLastOrgAdmin = currentPage * organizationAdminsPerPage;
  const indexOfFirstOrgAdmin = indexOfLastOrgAdmin - organizationAdminsPerPage;
  const currentOrgAdmins = filteredOrganizationAdmins.slice(indexOfFirstOrgAdmin, indexOfLastOrgAdmin);

  async function handleDelete(Id) {
    try {
      await del(`users/${Id}`);
      fetchOrganizationAdmins();
    } catch (error) {
      console.error('Error deleting industries:', error);
    }
  }

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredOrganizationAdmins.length / organizationAdminsPerPage);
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
    if (currentPage < Math.ceil(filteredOrganizationAdmins.length / organizationAdminsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleRowsPerPageChange = (e) => {
    setOrganizationAdminsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <DashboardContent pageTitle="List of Employees">
      <div style={{ overflowX: 'hidden' }}>
        <Row className='text-right my-5 d-flex align-items-center'>
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} placeholder="Search ..." className="form-control" onChange={handleChange} />
          </Col>
          <Col md={{ span: 3, offset: 5 }}>
            <Button type="button" onClick={() => window.location = '/createemployee'} className="fw-btn-fill btn-gradient-yellow">Create Employee</Button>
          </Col>
        </Row>
        <Row>
          <Col md={{ span: 1, offset: 11 }} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={organizationAdminsPerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>
        <div className="table-responsive" style={{ overflowX: 'auto', overflowY: 'hidden', width: '100%' }}>
          <Table className="table display data-table" striped hover style={{ minWidth: 'fit-content' }}>
            <thead>
              <tr>
                <th onClick={() => handleSort('firstname')} style={{ cursor: 'pointer' }}>
                  Name {sortField === 'firstname' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => handleSort('email')} style={{ cursor: 'pointer' }}>
                  E-mail {sortField === 'email' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => handleSort('phoneNumber')} style={{ cursor: 'pointer' }}>
                  Phone {sortField === 'phoneNumber' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => handleSort('role.role')} style={{ cursor: 'pointer' }}>
                  Role {sortField === 'role.role' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th>Messages</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="requestedusers">
              {currentOrgAdmins.map((OrgAdmin, index) => (
                <tr key={index}>
                  <td>{OrgAdmin?.firstname} {OrgAdmin?.lastname}</td>
                  <td>{OrgAdmin?.email}</td>
                  <td>{OrgAdmin?.phoneNumber}</td>
                  <td>{OrgAdmin?.role?.role}</td>
                  <td className='m-auto'>
                    <i onClick={() => window.location = '/chats?id=' + OrgAdmin?.id} className='fa fa-comment'></i>
                  </td>
                  <td>
                    <i onClick={() => window.location = '/editemployee?id=' + OrgAdmin?.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i>
                    <i onClick={() => handleDelete(OrgAdmin?.id)} className="fa-regular fa-trash-can"></i>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredOrganizationAdmins.length / organizationAdminsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredOrganizationAdmins.length / organizationAdminsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default OrganizationAdmins;
