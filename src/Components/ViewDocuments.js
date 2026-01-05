import { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import { get } from './rest';
import { Button, Col, Form, Row, Table } from 'react-bootstrap';

function ViewDocuments() {
  const [users, setUsers] = useState([]);
  const [flattenedDocuments, setFlattenedDocuments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  const role = localStorage.getItem('roletype');
  const authorid = localStorage.getItem('authorid');
  const authoremail = localStorage.getItem('authoremail');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await get('users');
      const organizationid = localStorage.getItem('organizationid');
      let orgAdmins = [];

      if (role.toLocaleLowerCase() === 'superadmin') {
        orgAdmins = response.response.filter(admin => 
          admin.role?.roletype.toLocaleLowerCase() !== 'employee' &&
          admin.role?.roletype.toLocaleLowerCase() !== 'superadmin' &&
          Array.isArray(admin.docURL) && 
          admin.docURL.length > 0
        );
      } else if (role.toLocaleLowerCase() === 'organizationadmin') {
        orgAdmins = response.response.filter(admin =>
          admin?.role?.roletype.toLocaleLowerCase() !== 'superadmin' &&
          admin.organization && 
          admin.organization?.id === organizationid &&
          Array.isArray(admin.docURL) && 
          admin.docURL.length > 0
        );
      } else {
        console.log('Role is not superadmin or organizationadmin, skipping document fetch', role);
        orgAdmins = response.response.filter(admin => 
          admin.role?.roletype?.toLocaleLowerCase() !== 'superadmin' &&
          admin.organization && 
          admin.organization?.id === organizationid && 
          admin.id === authorid 
        );
      }

      const flattenedDocs = flattenDocuments(orgAdmins);
      setUsers(orgAdmins);
      setFlattenedDocuments(flattenedDocs);
    } catch (error) {
      console.error('Error fetching Users:', error);
    }
  };

  const flattenDocuments = (users) => {
    return users.flatMap(user => 
      user.docURL.map(doc => ({
        ...doc,
        userId: user.id,
        userName: `${user.firstname} ${user.lastname}`,
        userEmail: user.email,
      }))
    );
  };

  const handleSort = (key) => {
    const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });

    const sortedDocuments = [...flattenedDocuments].sort((a, b) => {
      let aValue = '';
      let bValue = '';

      if (key === 'name') {
        aValue = a.name?.toLowerCase() || '';
        bValue = b.name?.toLowerCase() || '';
      } else if (key === 'coursename') {
        aValue = a.coursename?.toLowerCase() || '';
        bValue = b.coursename?.toLowerCase() || '';
      } else if (key === 'recipient') {
        aValue = a.userName.toLowerCase();
        bValue = b.userName.toLowerCase();
      }

      return direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    });

    setFlattenedDocuments(sortedDocuments);
    setCurrentPage(1); // Reset to the first page after sorting
  };

  const handleChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterUsers(query);
  };

  const filterUsers = (query) => {
    const queryLowerCase = query.toLowerCase();

    const filteredDocs = flattenDocuments(users).filter(doc => {
      const docName = doc.name?.toLowerCase() || '';
      const courseName = doc.coursename?.toLowerCase() || '';
      const userName = doc.userName?.toLowerCase() || '';
      const userEmail = doc.userEmail?.toLowerCase() || '';

      return (
        docName.includes(queryLowerCase) ||
        courseName.includes(queryLowerCase) ||
        userName.includes(queryLowerCase) ||
        userEmail.includes(queryLowerCase)
      );
    });

    setFlattenedDocuments(filteredDocs);
    setCurrentPage(1); // Reset to the first page after filtering
  };

  const paginateCourses = (page) => {
    if (page >= 1 && page <= Math.ceil(flattenedDocuments.length / usersPerPage)) {
      setCurrentPage(page);
    }
  };

  const indexOfLastDoc = currentPage * usersPerPage;
  const indexOfFirstDoc = indexOfLastDoc - usersPerPage;
  const currentDocuments = flattenedDocuments.slice(indexOfFirstDoc, indexOfLastDoc);

  const getPageNumbers = () => {
    const totalPages = Math.ceil(flattenedDocuments.length / usersPerPage);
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

  return (
    <DashboardContent pageTitle="List of Documents">
      <div style={{ overflowX: 'hidden' }}>
        <Row className="text-right my-5 d-flex align-items-center">          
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
          <Col md={{ span: 1, offset: 7 }} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={usersPerPage} onChange={(e) => setUsersPerPage(Number(e.target.value))}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>

        <Table className="table display data-table" striped hover responsive>
        <thead>
  <tr>
    <th onClick={() => handleSort('name')} style={{cursor: 'pointer'}}>
      Document Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
    </th>
    <th onClick={() => handleSort('coursename')} style={{cursor: 'pointer'}}>
      Course Name {sortConfig.key === 'coursename' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
    </th>
    {role.toLocaleLowerCase() !== "student" && 
    <>
      <th onClick={() => handleSort('recipient')} style={{cursor: 'pointer'}}>
        Recipient {sortConfig.key === 'recipient' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
      </th>
      <th onClick={() => handleSort('uploader')} style={{cursor: 'pointer'}}>
        Uploader {sortConfig.key === 'uploader' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
      </th>
      </>
    }
    <th>Action</th>
  </tr>
</thead>

          <tbody>
            {currentDocuments.map((doc, index) => (
              <tr key={index}>
                <td>{doc.name}</td>
                <td>{doc.coursename || 'N/A'}</td>
                {role.toLocaleLowerCase() !== "student" &&
                <>
                <td>{doc.userName} ({doc.userEmail})</td>
                <td>{doc.uploadedByName || 'N/A'}</td>
                </>
                }
                <td>
                  <Button onClick={() => window.location = doc.url} className="mr-2 secondary-btn">
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* Pagination Controls */}
        <nav className="d-flex justify-content-end my-5 align-items-center">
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
            className={`btn plain-btn ${currentPage === Math.ceil(flattenedDocuments.length / usersPerPage) ? 'disabled' : ''}`}
            onClick={() => paginateCourses(currentPage + 1)}
            disabled={currentPage === Math.ceil(flattenedDocuments.length / usersPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default ViewDocuments;
