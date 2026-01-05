import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function Topics() {
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [topicsPerPage, setTopicsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' }); // Default sorting by title

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      get('pqtopic')
        .then(response => {
          const role = localStorage.getItem("roletype");
          const organizationid = localStorage.getItem("organizationid");
          let topicdata = '';
          
          if (role === 'superadmin') {
            topicdata = response.response.filter(topic => role !== "employee" && role !== "organizationadmin" && !topic.organization );
          } else if (role === 'organizationadmin') {
            topicdata = response.response.filter(topic => role !== 'superadmin' && topic.organization === organizationid);
          } else {
            topicdata = response.response.filter(topic => role !== 'superadmin' && topic.organization === organizationid);
          }
          
          topicdata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setTopics(topicdata);
          setFilteredTopics(topicdata);
        })
        .catch(error => console.error('Error fetching data:', error));
    } catch (error) {
      console.error('Error fetching Topics:', error);
    }
  };

  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterTopics(e.target.value);
  };

  const filterTopics = (query) => {
    const filteredTopics = topics.filter(Topic =>
      Topic.title.toLowerCase().includes(query.toLowerCase()) ||
      Topic.pq_subject.title.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredTopics(filteredTopics);
    setCurrentPage(1);
  };

  const indexOfLastTopic = currentPage * topicsPerPage;
  const indexOfFirstTopic = indexOfLastTopic - topicsPerPage;
  const currentTopics = filteredTopics.slice(indexOfFirstTopic, indexOfLastTopic);

  async function handleDelete(Id) {
    try {
      await del(`pqtopic/${Id}`);
      // Refresh Topics after deletion
      fetchTopics();
    } catch (error) {
      console.error('Error deleting Topics:', error);
    }
  }

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredTopics.length / topicsPerPage);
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
    if (currentPage < Math.ceil(filteredTopics.length / topicsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleRowsPerPageChange = (e) => {
    setTopicsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort filteredTopics based on sortConfig
// Update the sortedTopics logic to handle nested subject title
const sortedTopics = [...filteredTopics].sort((a, b) => {
  if (sortConfig.key === 'pq_subject.title') {
    const subjectA = a.pq_subject?.title || '';
    const subjectB = b.pq_subject?.title || '';
    return sortConfig.direction === 'asc' 
      ? subjectA.localeCompare(subjectB)
      : subjectB.localeCompare(subjectA);
  }
  
  if (a[sortConfig.key] < b[sortConfig.key]) {
    return sortConfig.direction === 'asc' ? -1 : 1;
  }
  if (a[sortConfig.key] > b[sortConfig.key]) {
    return sortConfig.direction === 'asc' ? 1 : -1;
  }
  return 0;
});


  return (
    <DashboardContent pageTitle="Topics">
      <div>
        <Row className="my-5">
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control" />
          </Col>
          <Col md={{ span: 3, offset: 5 }}>
            <Button type="button" onClick={() => window.location = '/createtopic'} className="fw-btn-fill btn-gradient-yellow">Create Topic</Button>
          </Col>
        </Row>

        <Row>
          <Col md={{ span: 1, offset: 11 }} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={topicsPerPage} onChange={handleRowsPerPageChange}>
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
                <th onClick={() => handleSort('title')}>
                  Topic {sortConfig.key === 'title' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('pq_subject.title')}>
                  Subject {sortConfig.key === 'pq_subject.title' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="requestedTopics">
              {/* Render Topics */}
              {sortedTopics.slice(indexOfFirstTopic, indexOfLastTopic).map((Topic, index) => (
                <tr key={index}>
                  <td>{Topic.title}</td>
                  <td>{Topic.pq_subject && Topic.pq_subject.title}</td>
                  <td>
                    <i onClick={() => window.location = '/edittopic?id=' + Topic.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i>
                    <i onClick={() => handleDelete(Topic.id)} className="fa-regular fa-trash-can"></i>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredTopics.length / topicsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredTopics.length / topicsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Topics;
