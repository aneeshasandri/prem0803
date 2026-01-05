import React, { useEffect, useState, useCallback } from 'react';
import DashboardContent from "./DashboardContent";
import { del, get } from './rest';
import { Table } from 'react-bootstrap';

function Enquiries() {
  const [data, setData] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const organizationid = localStorage.getItem("organizationid");

  const fetchenquiries = useCallback(() => {
    get('enquiries')
      .then(response => {
        if (response && response.response) {
          const filteredData = response.response.filter(item => item.organization === organizationid);
          setData({ ...response, response: filteredData });
        }
      })
      .catch(error => console.error('Error fetching data:', error));
  }, [organizationid]);

  useEffect(() => {
    fetchenquiries();
  }, [fetchenquiries]);

  // Sorting function
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort data based on the sort configuration
  const sortedData = data?.response?.sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  async function handleDelete(Id) {
    try {
      await del(`enquiries/${Id}`);
      fetchenquiries();
    } catch (error) {
      console.error('Error deleting Categories:', error);
    }
  }

  return (
    <DashboardContent pageTitle="Enquiries">
      <div className="table-responsive">
        {sortedData && sortedData.length > 0 ? (
          <Table className="table display data-table" striped hover responsive>
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>
                  Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
                </th>
                <th onClick={() => handleSort('email')}>
                  Email {sortConfig.key === 'email' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
                </th>
                <th onClick={() => handleSort('message')}>
                  Message {sortConfig.key === 'message' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
                </th>
                <th onClick={() => handleSort('phoneNumber')}>
                  Phone {sortConfig.key === 'phoneNumber' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.message}</td>
                  <td>{item.phoneNumber}</td>
                  <td>
                    <i onClick={() => handleDelete(item.id)} className="fa-regular fa-trash-can"></i>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p>No enquiries found.</p>
        )}
      </div>
    </DashboardContent>
  );
}

export default Enquiries;
