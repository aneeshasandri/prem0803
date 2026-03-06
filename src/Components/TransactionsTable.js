import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { get } from "./rest";
import { Col, Form, Row, Button, Table } from "react-bootstrap";

const TransactionsTable = () => {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionsPerPage, setTransactionsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" }); // Sorting configuration
  const organizationid = localStorage.getItem("organizationid");

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await get("/transactions");
      const filteredTransactions = response.response.filter(
        (transaction) => transaction.user && transaction.user.organization === organizationid
      );
      filteredTransactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTransactions(filteredTransactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSort = (key) => {
    const direction = sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key, direction });
  
    const sortedTransactions = [...transactions].sort((a, b) => {
      let aValue = "";
      let bValue = "";
  
      if (key === "userName") {
        aValue = `${a.user.firstname} ${a.user.lastname}`.toLowerCase();
        bValue = `${b.user.firstname} ${b.user.lastname}`.toLowerCase();
      } else if (key === "email") {
        aValue = a.user.email.toLowerCase();
        bValue = b.user.email.toLowerCase();
      } else if (key === "amount") {
        aValue = a.amount;
        bValue = b.amount;
      } else if (key === "createdAt") {
        aValue = new Date(a.createdAt);
        bValue = new Date(b.createdAt);
      } else if (key === "course") {
        aValue = a.course?.course_title?.toLowerCase() || "";
        bValue = b.course?.course_title?.toLowerCase() || "";
      } else {
        aValue = a[key]?.toString().toLowerCase() || "";
        bValue = b[key]?.toString().toLowerCase() || "";
      }
  
      if (direction === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setTransactions(sortedTransactions);
    setCurrentPage(1); // Reset to the first page after sorting
  };
  

  const filteredTransactions = transactions.filter((transaction) => {
    const userName = `${transaction.user.firstname} ${transaction.user.lastname}`.toLowerCase();
    const email = transaction.user.email.toLowerCase();
    const transactionId = transaction.transactionId.toLowerCase();
    const amount = transaction.amount ? transaction.amount.toString() : "";
    const createdAt = new Date(transaction.createdAt).toLocaleDateString();

    return (
      userName.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase()) ||
      transactionId.includes(searchTerm.toLowerCase()) ||
      amount.includes(searchTerm) ||
      createdAt.includes(searchTerm)
    );
  });

  const indexOfLastTransaction = currentPage * transactionsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(
    indexOfFirstTransaction,
    indexOfLastTransaction
  );

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, currentPage + 2);

      if (startPage > 1) pageNumbers.push(1, "...");
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }
      if (endPage < totalPages) pageNumbers.push("...", totalPages);
    }
    return pageNumbers;
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < Math.ceil(filteredTransactions.length / transactionsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <DashboardContent pageTitle="Transactions">
      <div>
        <Row>
          <Col md={4} className="form-group my-4">
            <input
              type="text"
              placeholder="Search by User Name, Email, Transaction ID, Amount, or Date"
              value={searchTerm}
              onChange={handleSearchChange}
              className="form-control mb-3"
            />
          </Col>
        </Row>
        <Row>
          <Col md={{ span: 1, offset: 11 }} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control
              as="select"
              value={transactionsPerPage}
              onChange={(e) => setTransactionsPerPage(Number(e.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>
        <Table className="table display data-table table-responsive-sm table-sm" striped hover responsive>
        <thead>
  <tr>
    <th onClick={() => handleSort("transactionId")}>Transaction ID</th>
    <th onClick={() => handleSort("userName")}>User Name</th>
    <th onClick={() => handleSort("email")}>Email</th>
    <th onClick={() => handleSort("course")}>Course</th> {/* Added sorting */}
    <th onClick={() => handleSort("amount")}>Amount</th>
    <th>Payment Type</th>
    <th>Status</th>
    <th onClick={() => handleSort("createdAt")}>Created At</th>
  </tr>
</thead>

          <tbody>
            {currentTransactions.length > 0 ? (
              currentTransactions.map((transaction) => (
                <tr key={transaction._id}>
                  <td>{transaction.transactionId}</td>
                  <td>{`${transaction.user.firstname} ${transaction.user.lastname}`}</td>
                  <td>{transaction.user.email}</td>
                  <td>{transaction.course.course_title}</td>
                  <td>{transaction.amount}</td>
                  <td>{transaction.paymentType == "Offline" ? "Offline" : "Online"}</td>
                  <td>
    {transaction.paymentType === "Offline"
        ? (transaction.status === false ? "Rejected" : "Pending Verification")
        : "Successful"}
</td>
                  <td>{new Date(transaction.createdAt).toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No transactions found for this organization</td>
              </tr>
            )}
          </tbody>
        </Table>
        <nav className="d-flex justify-content-end my-5 align-items-center">
          <Button
            className={`btn plain-btn ${currentPage === 1 ? "disabled" : ""}`}
            onClick={handlePrevious}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <ul className="pagination">
            {getPageNumbers().map((pageNumber, index) => (
              <li
                key={index}
                className={`page-item ${currentPage === pageNumber ? "active" : ""} ${
                  pageNumber === "..." ? "disabled" : ""
                }`}
              >
                {pageNumber === "..." ? (
                  <span className="page-link">...</span>
                ) : (
                  <button onClick={() => setCurrentPage(pageNumber)} className="page-link">
                    {pageNumber}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button
            className={`btn plain-btn ${
              currentPage === Math.ceil(filteredTransactions.length / transactionsPerPage) ? "disabled" : ""
            }`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredTransactions.length / transactionsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
};

export default TransactionsTable;
