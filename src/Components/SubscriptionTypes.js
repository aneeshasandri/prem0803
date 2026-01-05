import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import { del, get } from './rest';

function Subscriptions() {
    const [subscriptions, setSubscriptions] = useState([]);
    const [filteredSubscriptions, setFilteredSubscriptions] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [subscriptionsPerPage] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' }); // Sorting state
  
    useEffect(() => {
        fetchSubscriptions();
    }, []);
  
    const fetchSubscriptions = async () => {
        try {
            get('/subscription_types')
                .then(response => {
                    response.response.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setSubscriptions(response.response);
                    setFilteredSubscriptions(response.response);
                })
                .catch(error => console.error('Error fetching data:', error));
        } catch (error) {
            console.error('Error fetching Subscriptions:', error);
        }
    };
  
    const handleChange = (e) => {
        setSearchQuery(e.target.value);
        filterSubscriptions(e.target.value);
    };
  
    const filterSubscriptions = (query) => {
        const filteredsubtypes = subscriptions.filter(subtype =>
            subtype.subscriptiontype.toLowerCase().includes(query.toLowerCase()) ||
            subtype.price.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredSubscriptions(filteredsubtypes);
        setCurrentPage(1);
    };

    const handleSort = (key) => {
        const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
        setSortConfig({ key, direction });

        const sortedSubscriptions = [...filteredSubscriptions].sort((a, b) => {
            let aValue = a[key]?.toString().toLowerCase() || '';
            let bValue = b[key]?.toString().toLowerCase() || '';

            if (key === 'price') {
                aValue = parseFloat(a[key]) || 0;
                bValue = parseFloat(b[key]) || 0;
            }

            if (direction === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });

        setFilteredSubscriptions(sortedSubscriptions);
        setCurrentPage(1); // Reset to the first page after sorting
    };
  
    const indexOfLastsubtype = currentPage * subscriptionsPerPage;
    const indexOfFirstsubtype = indexOfLastsubtype - subscriptionsPerPage;
    const currentsubtypes = filteredSubscriptions.slice(indexOfFirstsubtype, indexOfLastsubtype);

    async function handleDelete(Id) {
        try {
            await del(`subscription/${Id}`);
            fetchSubscriptions();
        } catch (error) {
            console.error('Error deleting subscription:', error);
        }
    }

    return (
        <DashboardContent pageTitle="Subscription Types">
            <div>
                <Row className='text-right my-5'>
                    <Col md={{ span: 4, offset: 8 }}>
                        <Button type="button" onClick={() => window.location = '/createsubscriptiontype'} className="fw-btn-fill btn-gradient-yellow">Create Subscription Type</Button>
                    </Col>
                </Row>

                <Row>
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
                </Row>

                <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
                    <Table className="table display data-table" striped hover responsive>
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('subscriptiontype')}>
                                    Subscription Type {sortConfig.key === 'subscriptiontype' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                                </th>
                                <th onClick={() => handleSort('price')}>
                                    Price {sortConfig.key === 'price' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                                </th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="requestedSubscriptions">
                            {currentsubtypes.map((subtype, index) => (
                                <tr key={index}>
                                    <td>{subtype.subscriptiontype}</td>
                                    <td>{subtype.price}</td>
                                    <td>
                                        <i onClick={() => window.location = '/editsubscriptiontype?id=' + subtype.id} className='fa fa-edit' style={{ paddingRight: '10px' }}></i>
                                        <i onClick={() => handleDelete(subtype.id)} className="fa-regular fa-trash-can"></i>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                {/* Pagination */}
                <nav className='d-flex justify-content-end my-5 align-items-center'>
                    <Button
                        className="btn plain-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                    >
                        Previous
                    </Button>
                    <ul className="pagination">
                        {Array(Math.ceil(filteredSubscriptions.length / subscriptionsPerPage)).fill().map((_, i) => (
                            <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                                <button onClick={() => setCurrentPage(i + 1)} className="page-link">{i + 1}</button>
                            </li>
                        ))}
                    </ul>
                    <Button
                        className="btn plain-btn"
                        disabled={currentPage === Math.ceil(filteredSubscriptions.length / subscriptionsPerPage)}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                    >
                        Next
                    </Button>
                </nav>
            </div>
            <ToastContainer />
        </DashboardContent>
    );
}

export default Subscriptions;
