import React, { useState, useEffect } from "react";
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from "react-bootstrap";
import { del, get } from "./rest";

function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [stud, setStud] = useState([]);
  const [filteredStud, setFilteredStud] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [courseCalendarTimeSlots, setCourseCalendarTimeSlots] = useState([]);
  const [sortColumn, setSortColumn] = useState('');
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' or 'desc'
  
  useEffect(() => {
    fetchStudents();
    fetchTimeSlots();
  }, []);

  const fetchStudents = async () => {
    const organizationid = localStorage.getItem("organizationid");
    var authorid = localStorage.getItem("authorid");
    const role = localStorage.getItem("roletype");
    let students = "";
    let studentsData = "";
    try {
      const response = await get("usercourseenrollment");
      if (role === "organizationadmin") {
        studentsData = response.response.filter(
          (emp) => emp?.organization && emp?.organization?.id === organizationid
        );
        // const responseD = await get("users");
        // students = responseD.response.filter(
        //   (emp) =>
        //     emp?.organization &&
        //     emp?.organization?.id === organizationid &&
        //     emp?.role &&
        //     emp?.role.roletype === "Student"
        // );
      } else {
        studentsData = response.response.filter(
          (emp) =>
            emp?.organization?.id === organizationid &&
          (emp?.course?.updatedBy?.id === authorid || (!emp?.course?.updatedBy && emp?.course?.createdBy?.id === authorid))
        );
        debugger
        const responseD = await get("users");
        students = responseD.response.filter(
          (emp) =>
            emp?.organization?.id === organizationid &&
            emp?.role?.roletype === "Student" &&
            (emp?.updatedBy?.id === authorid || (!emp?.updatedBy && emp?.createdBy?.id === authorid))
        );
      }
      setStudents(studentsData);
      setFilteredStudents(studentsData);
      setStud(students);
      setFilteredStud(students);
    } catch (error) {
      console.error("Error fetching Students:", error);
    }
  };

  const fetchTimeSlots = async () => {
    try {
      const response = await get("coursecalendartimeslot");
      setCourseCalendarTimeSlots(response.response);
    } catch (error) {
      console.error("Error fetching time slots:", error);
    }
  };
  const handleSort = (column) => {
    const direction = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortColumn(column);
    setSortDirection(direction);
  
    const sortedData = [...mergedData].sort((a, b) => {
      const valA = getNestedValue(a, column);
      const valB = getNestedValue(b, column);
  
    // Handle the Mode column separately
    if (column === 'courseCalendarTimeSlots') {
      const modeA = valA === null ? 'Online' : 'Offline';
      const modeB = valB === null ? 'Online' : 'Offline';
      return direction === 'asc' ? modeA.localeCompare(modeB) : modeB.localeCompare(modeA);
    }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  
    setFilteredStudents(sortedData);
  };
  
  // Helper function to handle nested properties
  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((value, key) => {
      return value ? value[key] : '';
    }, obj);
  };
  
  
  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterStudents(e.target.value, courseFilter);
    filterStud(e.target.value);
  };

  const filterStudents = (query, course) => {
    const lowerCaseQuery = query.toLowerCase();
    const filteredEmps = students.filter((emp) => {
      const fullName = `${emp?.user?.firstname || ''} ${emp?.user?.lastname || ''}`.trim().toLowerCase();
      const instructorFullName = `${emp?.course?.updatedBy?.firstname || emp?.course?.createdBy?.firstname || ''} ${emp?.course?.updatedBy?.lastname || emp?.course?.createdBy?.lastname || ''}`.trim().toLowerCase();
      const email = emp?.user?.email?.toLowerCase() || '';
      const phoneNumber = emp?.user?.phoneNumber?.toLowerCase() || '';
      const courseTitle = emp?.course?.course_title?.toLowerCase() || '';
      const mode = emp?.courseCalendarTimeSlots === null ? "online" : "offline";
  
      const matchesSearchQuery =
        fullName.includes(lowerCaseQuery) ||
        instructorFullName.includes(lowerCaseQuery) ||
        email.includes(lowerCaseQuery) ||
        phoneNumber.includes(lowerCaseQuery) ||
        courseTitle.includes(lowerCaseQuery) ||
        mode.includes(lowerCaseQuery); // Match for Online/Offline
  
      const matchesCourseFilter = course
        ? emp?.course?.course_title.toLowerCase().includes(course?.toLowerCase())
        : true;
  
      return matchesSearchQuery && matchesCourseFilter;
    });
    setFilteredStudents(filteredEmps);
    setCurrentPage(1);
  };
  
  const filterStud = (query) => {
    const lowerCaseQuery = query.toLowerCase();
    const filteredEmps = (Array.isArray(stud) ? stud : []).filter((emp) => {
      const fullName = `${emp?.firstname || ''} ${emp?.lastname || ''}`.trim().toLowerCase();
      const mode = emp?.courseCalendarTimeSlots === null ? "online" : "offline";
  
      const matchesSearchQuery =
        fullName.includes(lowerCaseQuery) ||
        (emp?.email && emp?.email.toLowerCase().includes(lowerCaseQuery)) ||
        (emp?.phoneNumber && emp?.phoneNumber.toLowerCase().includes(lowerCaseQuery)) ||
        mode.includes(lowerCaseQuery); // Match for Online/Offline
  
      return matchesSearchQuery;
    });
    setFilteredStud(filteredEmps);
    setCurrentPage(1);
  };
  
  const mergedData = [...filteredStudents, ...filteredStud];
  mergedData.sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return dateB - dateA;
  });

  const indexOfLastEmp = currentPage * studentsPerPage;
  const indexOfFirstEmp = indexOfLastEmp - studentsPerPage;
  // const currentEmps = mergedData.slice(indexOfFirstEmp, indexOfLastEmp);
  const currentEmps = [...filteredStudents]
  .sort((a, b) => {
    const valA = getNestedValue(a, sortColumn);
    const valB = getNestedValue(b, sortColumn);
    
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  })
  .slice(indexOfFirstEmp, indexOfLastEmp);


  async function handleDelete(Id) {
    try {
      await del(`users/${Id}`);
      fetchStudents();
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  }

  const getPageNumbers = () => {
    const totalPages = Math.ceil(mergedData.length / studentsPerPage);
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
    if (currentPage < Math.ceil(mergedData.length / studentsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };
  const renderDate =(createdDate) => {
    const date = new Date(createdDate)
    return date.toISOString().split('T')[0];
  }
  const handleRowsPerPageChange = (e) => {
    setStudentsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };
   async function unassign (id) {
    try {
      await del(`usercourseenrollment/${id}`);
      fetchStudents();
    } catch (error) {
      console.error("Error Unassigning student:", error);
    }
  }
  return (
    <DashboardContent pageTitle="Course Students">
      <div>
        <Row className="text-right my-5">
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
          <Col md={4} className="form-group"></Col>
          <Col md={{ span: 3, offset: 1 }}>
            <Button
              type="button"
              onClick={() => (window.location = "/createStudent")}
              className="fw-btn-fill btn-gradient-yellow"
            >
              Create Student
            </Button>
          </Col>
        </Row>
        <Row>
        <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={studentsPerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>
        <div
          className="table-responsive"
          style={{ maxWidth: "100%", overflowX: "auto" }}
        >
          <Table className="table display data-table table-responsive-sm table-sm" striped hover responsive>
          <thead>
  <tr>
    <th onClick={() => handleSort('course.course_title')}>
      Course {sortColumn === 'course.course_title' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('course.updatedBy.firstname')}>
      Instructor {sortColumn === 'course.updatedBy.firstname' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('user.firstname')}>
      Name {sortColumn === 'user.firstname' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('user.email')}>
      E-mail {sortColumn === 'user.email' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('user.phoneNumber')}>
      Phone {sortColumn === 'user.phoneNumber' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('createdAt')}>
      Assigned On {sortColumn === 'createdAt' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th onClick={() => handleSort('courseCalendarTimeSlots')}>
      Mode {sortColumn === 'courseCalendarTimeSlots' && (sortDirection === 'asc' ? '▲' : '▼')}
    </th>
    <th>Actions</th>
  </tr>
</thead>

            <tbody id="requestedStudents">
              {currentEmps.map((emp, index) => (
                <tr key={index}>
                  <td>{emp?.course?.course_title || "-"}</td>
                  <td>
                  <td>
    {emp?.course?.updatedBy ? (
        <>
            {`${emp?.course?.updatedBy?.firstname || ''} ${emp?.course?.updatedBy?.lastname || ''}`}
            {emp?.course?.updatedBy?.email ? ` (${emp?.course?.updatedBy?.email})` : ""}
        </>
    ) : emp?.course?.createdBy ? (
        <>
            {`${emp?.course?.createdBy?.firstname || ''} ${emp?.course?.createdBy?.lastname || ''}`}
            {emp?.course?.createdBy?.email ? ` (${emp?.course?.createdBy?.email})` : ""}
        </>
    ) : (
        "-"
    )}
</td>
                  </td>
                  {/* <td>{emp?.user?.username || emp?.username} ({emp?.courseCalendarTimeSlots === null ? "Online" : "Offline"})</td> */}
                  <td>{emp?.user?.firstname || emp?.firstname} {emp?.user?.lastname || emp?.lastname}</td>
                  <td>{emp?.user?.email || emp?.email}</td>
                  <td>{emp?.user?.phoneNumber || emp?.phoneNumber}</td>
                  <td>{renderDate(emp?.createdAt)}</td>
                  <td>{emp?.courseCalendarTimeSlots === null ? "Online" : "Offline"}</td>
                  <td><Button className="secondary-btn" onClick={()=>unassign(emp?.id)}>Unassign</Button></td>
                  {/* <td>
                  <i
                    onClick={() =>
                      (window.location = "/coursecohort?id=" + (emp?.user ? emp?.user.id : emp?.id))
                    }
                    className="fa-solid fa-users-rectangle"
                    style={{ paddingRight: "10px" }}
                  ></i>

                  </td> */}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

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
                className={`page-item ${
                  currentPage === pageNumber ? "active" : ""
                } ${pageNumber === "..." ? "disabled" : ""}`}
              >
                {pageNumber === "..." ? (
                  <span className="page-link">...</span>
                ) : (
                  <button
                    onClick={() => setCurrentPage(pageNumber)}
                    className="page-link"
                  >
                    {pageNumber}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button
            className={`btn plain-btn ${
              currentPage === Math.ceil(mergedData.length / studentsPerPage)
                ? "disabled"
                : ""
            }`}
            onClick={handleNext}
            disabled={
              currentPage === Math.ceil(mergedData.length / studentsPerPage)
            }
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Students;
