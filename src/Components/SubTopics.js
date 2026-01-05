import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';

function SubTopics() {
    const [subTopics, setSubTopics] = useState([]);
    const [filteredSubTopics, setFilteredSubTopics] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [subTopicsPerPage, setSubTopicsPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({
      key: null,
      direction: 'asc'
    });
    
    useEffect(() => {
  
      fetchSubTopics();
    }, []);
  
    const fetchSubTopics = async () => {
      try {
        get('pqsubtopic')
          .then(response => {
            
            var role = localStorage.getItem("roletype");
          var organizationid = localStorage.getItem("organizationid");
          var subTopicdata ='';
          if (role === 'superadmin') {
            subTopicdata = response.response.filter(subTopic => role !== "employee" && role !== "organizationadmin" && !subTopic.organization );
          } else if (role === 'organizationadmin') {
            subTopicdata = response.response.filter(subTopic => role !== 'superadmin' && subTopic.organization === organizationid);
          } else {
            subTopicdata = response.response.filter(subTopic => role !== 'superadmin' && subTopic.organization === organizationid);
          }
          subTopicdata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setSubTopics(subTopicdata);
            setFilteredSubTopics(subTopicdata);
          })
          .catch(error => console.error('Error fetching data:', error));          
    
      } catch (error) {
        console.error('Error fetching Sub Topics:', error);
      }
    };
  
    const sortData = (key) => {
      let direction = 'asc';
      if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
      }
      
      const sortedData = [...filteredSubTopics].sort((a, b) => {
        let aValue = key === 'pq_topic' ? a.pq_topic?.title : 
                     key === 'pq_subject' ? a.pq_subject?.title :
                     a[key];
        let bValue = key === 'pq_topic' ? b.pq_topic?.title :
                     key === 'pq_subject' ? b.pq_subject?.title :
                     b[key];
                     
        if (aValue < bValue) return direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    
      setFilteredSubTopics(sortedData);
      setSortConfig({ key, direction });
    };
    

    const handleChange = (e) => {
      setSearchQuery(e.target.value);
      filterSubTopics(e.target.value);
    };
  
    const filterSubTopics = (query) => {
      const filteredSubTopics = subTopics.filter(subTopic =>
        subTopic.title.toLowerCase().includes(query.toLowerCase()) ||
        subTopic.pq_subject.title.toLowerCase().includes(query.toLowerCase()) ||
        subTopic.pq_topic.title.toLowerCase().includes(query.toLowerCase()) 
      );
      setFilteredSubTopics(filteredSubTopics);
      setCurrentPage(1);
    };
  
    const indexOfLastSubTopic = currentPage * subTopicsPerPage;
    const indexOfFirstSubTopic = indexOfLastSubTopic - subTopicsPerPage;
    const currentSubTopics = filteredSubTopics.slice(indexOfFirstSubTopic, indexOfLastSubTopic);
    async function handleDelete(Id) {
      try {
        await del(`pqsubtopic/${Id}`);
        // Refresh SubTopics after deletion
        fetchSubTopics();
      } catch (error) {
        console.error('Error deleting SubTopics:', error);
      }
    }
    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredSubTopics.length / subTopicsPerPage);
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
      if (currentPage < Math.ceil(filteredSubTopics.length / subTopicsPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };
    const handleRowsPerPageChange = (e) => {
      setSubTopicsPerPage(Number(e.target.value));
      setCurrentPage(1);
    };
  return (
    <DashboardContent pageTitle="SubTopics">
  <div>

      {/* <Form onSubmit={handleSubmit} className="mg-b-20"> */}
        <Row className="my-5 ">
          <Col md={4} className="form-group">
            <Form.Control type="text" name="name" value={searchQuery} onChange={handleChange} placeholder="Search ..." className="form-control"  />
          </Col>
          <Col md={{span:3, offset:5}}>
          <Button type="button" onClick={()=>window.location='/createsubtopic'} className="fw-btn-fill btn-gradient-yellow">Create Sub Topic</Button>
          </Col>
        </Row>
        <Row>
        <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={subTopicsPerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>
      {/* </Form> */}
        <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Table className="table display data-table" striped hover responsive>
          <thead>
            <tr>
              <th onClick={() => sortData('title')} style={{cursor: 'pointer'}}>
                Sub Topic {sortConfig.key === 'title' && (
                  <i className={`fas fa-sort-${sortConfig.direction === 'asc' ? 'up' : 'down'}`}></i>
                )}
              </th>
              <th onClick={() => sortData('pq_topic')} style={{cursor: 'pointer'}}>
                Topic {sortConfig.key === 'pq_topic' && (
                  <i className={`fas fa-sort-${sortConfig.direction === 'asc' ? 'up' : 'down'}`}></i>
                )}
              </th>
              <th onClick={() => sortData('pq_subject')} style={{cursor: 'pointer'}}>
                Subject {sortConfig.key === 'pq_subject' && (
                  <i className={`fas fa-sort-${sortConfig.direction === 'asc' ? 'up' : 'down'}`}></i>
                )}
              </th>
              <th>Actions</th>
            </tr>
          </thead>

            <tbody id="requestedSubTopics">

              {/* Render SubTopics */}
              {currentSubTopics.map((subTopic, index) => (
                <tr key={index}>
                   <td>{subTopic.title}</td>
                   <td>{subTopic.pq_topic && subTopic.pq_topic.title}</td>
                   <td>{subTopic.pq_subject && subTopic.pq_subject.title}</td>
                  <td><i onClick={()=>window.location='/editsubTopic?id='+ subTopic.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i><i onClick={()=>handleDelete(subTopic.id)} className="fa-regular fa-trash-can"></i></td>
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
            className={`btn plain-btn ${currentPage === Math.ceil(filteredSubTopics.length / subTopicsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredSubTopics.length / subTopicsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default SubTopics;
