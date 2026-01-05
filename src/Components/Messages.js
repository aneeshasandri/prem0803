import React, { useState, useEffect, useCallback } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';
import { useLocation } from "react-router-dom";
import { format, isToday, isThisWeek } from 'date-fns';

function Messages() {
    const [assessments, setAssessments] = useState([]);
    const [filteredAssessments, setFilteredAssessments] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [assessmentsPerPage, setAssessmentsPerPage] = useState(6);
    const [searchQuery, setSearchQuery] = useState('');
    const organizationId = localStorage.getItem("organizationid");
    const authorId = localStorage.getItem("authorid");
    const [id, setId] = useState(null);
    const location = useLocation();
    const [sortField, setSortField] = useState('updatedAt');
    const [sortDirection, setSortDirection] = useState('desc');
    
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const id = searchParams.get("id");
        setId(id);
        if (id) {
            fetchChats(id);
        } else {
            fetchIssues();
        }
    }, [location.search]);

    // const fetchIssues = useCallback(async () => {
    //     try {
    //         const role = localStorage.getItem("roletype");
    //         const response = await get('messages');
    //         let filteredAssessments = response.response;

    //         if (role === 'superadmin') {
    //             filteredAssessments = filteredAssessments;
    //         } else {
    //             filteredAssessments = filteredAssessments.filter(assessment =>
    //                 (assessment.sender && assessment.sender.organization === organizationId) ||
    //                 (assessment.users.some(user => user.id === authorId) || (assessment.sender && assessment.sender.id === authorId))
    //             );
    //         }
    //         filteredAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    //         setAssessments(filteredAssessments);
    //         setFilteredAssessments(filteredAssessments);
    //     } catch (error) {
    //         console.error('Error fetching Assessments:', error);
    //     }
    // }, []);

    const fetchIssues = useCallback(async () => {
    try {
        const role = localStorage.getItem("roletype");
        const response = await get('messages');
        let filteredAssessments = response.response;

        if (role === 'superadmin') {
            // Superadmin sees everything
            filteredAssessments = filteredAssessments;
        } else {
            // Regular users only see chats they're part of
            filteredAssessments = filteredAssessments.filter(assessment =>
                (assessment.sender?.id === authorId) || 
                (assessment.users?.some(user => user.id === authorId))
            );
        }
        
        filteredAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setAssessments(filteredAssessments);
        setFilteredAssessments(filteredAssessments);
    } catch (error) {
        console.error('Error fetching Assessments:', error);
    }
}, [authorId]);

    const fetchChats = async (id) => {
        try {
            const response = await get('messages');
            let filteredAssessments = response.response;

            filteredAssessments = filteredAssessments.filter(assessment =>
                (assessment.sender && assessment.sender.organization === organizationId) ||
                (assessment.users.some(user => user.id === id) || (assessment.sender && assessment.sender.id === id))
            );

            setAssessments(filteredAssessments);
            setFilteredAssessments(filteredAssessments);
        } catch (error) {
            console.error('Error fetching Assessments:', error);
        }
    };
    const handleSort = (field) => {
        const newDirection = field === sortField && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(newDirection);
        
        const sortedAssessments = [...filteredAssessments].sort((a, b) => {
          let compareA, compareB;
          
          switch(field) {
            case 'issue_name':
              compareA = a.issue_name?.toLowerCase() || '';
              compareB = b.issue_name?.toLowerCase() || '';
              break;
            case 'sender':
              compareA = `${a.sender?.firstname || ''} ${a.sender?.lastname || ''}`.toLowerCase();
              compareB = `${b.sender?.firstname || ''} ${b.sender?.lastname || ''}`.toLowerCase();
              break;
            case 'updatedAt':
              compareA = new Date(a.updatedAt);
              compareB = new Date(b.updatedAt);
              break;
            default:
              return 0;
          }
          
          if (compareA < compareB) return sortDirection === 'asc' ? -1 : 1;
          if (compareA > compareB) return sortDirection === 'asc' ? 1 : -1;
          return 0;
        });
        
        setFilteredAssessments(sortedAssessments);
      };
    const formatCreatedAt = (dateString) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) throw new Error("Invalid date");

            if (isToday(date)) return format(date, 'HH:mm');
            if (isThisWeek(date)) return format(date, 'EEEE, MMM d');
            return format(date, 'EEE, MMM d');
        } catch (error) {
            console.error("Error parsing date:", error);
            return "Invalid date";
        }
    };

    const handleChange = (e) => {
        setSearchQuery(e.target.value);
        filterAssessments(e.target.value);
    };

    const filterAssessments = (query) => {
        const lowerCaseQuery = query.toLowerCase();
        const filteredChats = assessments.filter(chat => {
            const fullName = `${chat.sender?.firstname || ''} ${chat.sender?.lastname || ''}`.trim().toLowerCase();
            return (
                (chat.issue_name && chat.issue_name.toLowerCase().includes(lowerCaseQuery)) ||
                fullName.includes(lowerCaseQuery)
            );
        });
        setFilteredAssessments(filteredChats);
        setCurrentPage(1);
    };

    const indexOfLastChat = currentPage * assessmentsPerPage;
    const indexOfFirstChat = indexOfLastChat - assessmentsPerPage;
    const currentChats = filteredAssessments.slice(indexOfFirstChat, indexOfLastChat);

    async function handleDelete(id) {
        try {
            await del(`messages/${id}`);
            fetchIssues();
        } catch (error) {
            console.error('Error deleting Assessments:', error);
        }
    }

    const getPageNumbers = () => {
        const totalPages = Math.ceil(filteredAssessments.length / assessmentsPerPage);
        const pageNumbers = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
        } else {
            const startPage = Math.max(1, currentPage - 2);
            const endPage = Math.min(totalPages, currentPage + 2);

            if (startPage > 1) pageNumbers.push(1, '...');
            for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
            if (endPage < totalPages) pageNumbers.push('...', totalPages);
        }
        return pageNumbers;
    };

    const handlePrevious = () => currentPage > 1 && setCurrentPage(currentPage - 1);

    const handleNext = () => currentPage < Math.ceil(filteredAssessments.length / assessmentsPerPage) && setCurrentPage(currentPage + 1);

    const handleRowsPerPageChange = (e) => {
        setAssessmentsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    return (
        <DashboardContent pageTitle="Messages">
            <Row className='text-right my-5'>
                <Col md={4} className="form-group">
                    <Form.Control
                        type="text"
                        value={searchQuery}
                        onChange={handleChange}
                        placeholder="Search ..."
                        className="form-control"
                    />
                </Col>
                <Col md={{ span: 3, offset: 5 }}>
                    <Button type="button" onClick={() => window.location = '/createmessage'} className="fw-btn-fill btn-gradient-yellow">Send a New Message</Button>
                </Col>
            </Row>
            <Row>
                <Col md={{ span: 1, offset: 11 }}  className='form-group'>
                    <Form.Label>Rows</Form.Label>
                    <Form.Control as="select" value={assessmentsPerPage} onChange={handleRowsPerPageChange} className="mb-3 w-auto">
                        {[5, 10, 20, 50, 100].map(count => <option key={count} value={count}>{count}</option>)}
                    </Form.Control>
                </Col>
            </Row>
            <Table striped bordered hover responsive>
            <thead>
  <tr>
    <th onClick={() => handleSort('issue_name')} style={{cursor: 'pointer'}}>
      Issue Name {sortField === 'issue_name' && (sortDirection === 'asc' ? '↑' : '↓')}
    </th>
    <th onClick={() => handleSort('sender')} style={{cursor: 'pointer'}}>
      Sender {sortField === 'sender' && (sortDirection === 'asc' ? '↑' : '↓')}
    </th>
    <th onClick={() => handleSort('updatedAt')} style={{cursor: 'pointer'}}>
      Updated At {sortField === 'updatedAt' && (sortDirection === 'asc' ? '↑' : '↓')}
    </th>
    <th>Actions</th>
  </tr>
</thead>
                <tbody>
                    {currentChats.length > 0 ? currentChats.map((chat, index) => (
                        <tr key={index}>
                            <td>{chat.issue_name}</td>
                            <td>{`${chat.sender?.firstname || ''} ${chat.sender?.lastname || ''}`}</td>
                            <td>{formatCreatedAt(chat.updatedAt)}</td>
                            <td>
                                <Button onClick={() => window.location = '/viewchat?id=' + chat.id} className="mr-2 secondary-btn">View</Button>
                                <Button onClick={() => handleDelete(chat.id)} variant="danger">Delete</Button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="4" className="text-center">No Chats found.</td>
                        </tr>
                    )}
                </tbody>
            </Table>
            <nav className='d-flex justify-content-end my-5 align-items-center'>
                <Button onClick={handlePrevious} disabled={currentPage === 1} className="btn plain-btn">Previous</Button>
                <ul className="pagination">
                    {getPageNumbers().map((pageNumber, index) => (
                        <li key={index} className={`page-item ${currentPage === pageNumber ? 'active' : ''}`}>
                            {pageNumber === '...' ? <span className="page-link">...</span> : (
                                <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
                            )}
                        </li>
                    ))}
                </ul>
                <Button onClick={handleNext} disabled={currentPage === Math.ceil(filteredAssessments.length / assessmentsPerPage)} className="btn plain-btn">Next</Button>
            </nav>
        </DashboardContent>
    );
}

export default Messages;
