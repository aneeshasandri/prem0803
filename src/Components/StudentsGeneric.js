// import React, { useState, useEffect } from "react";
// import DashboardContent from "./DashboardContent";
// import "bootstrap/dist/css/bootstrap.min.css";
// import { Button, Col, Form, Row, Table } from "react-bootstrap";
// import { del, get } from "./rest";

// function StudentsGeneric() {
//   const [students, setStudents] = useState([]);
//   const [filteredStudents, setFilteredStudents] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [studentsPerPage, setStudentsPerPage] = useState(5);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [courseFilter, setCourseFilter] = useState("");
//   const [sortConfig, setSortConfig] = useState({
//     key: 'createdAt',
//     direction: 'descending',
//   });
  
//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   const fetchStudents = async () => {
//     const organizationid = localStorage.getItem("organizationid");
//     const authorid = localStorage.getItem("authorid");
//     const role = localStorage.getItem("roletype")?.toLowerCase();

//     try {
//       const enrollmentResponse = await get("usercourseenrollment");
//       const usersResponse = await get("users");
//       const coursesResponse = await get("courses");

//       let filteredEnrollments = [];
//       let allStudents = [];

//       // Filter students by organization
//       const orgStudents = usersResponse.response.filter(
//         (user) =>
//           user?.organization?.id === organizationid &&
//           user?.role?.roletype === "Student"
//       );

//       if (role === "organizationadmin") {
//         // OA sees all students in their organization with course info
//         allStudents = orgStudents.map(student => {
//           // Find all enrollments for this student
//           const studentEnrollments = enrollmentResponse.response.filter(
//             enrollment => 
//               enrollment?.user?.id === student.id &&
//               enrollment?.organization?.id === organizationid
//           );

//           // If student has enrollments, create separate entries for each course
//           if (studentEnrollments.length > 0) {
//             return studentEnrollments.map(enrollment => ({
//               id: student.id,
//               firstname: student.firstname,
//               lastname: student.lastname,
//               email: student.email,
//               phoneNumber: student.phoneNumber,
//               city: student.city,
//               state: student.state,
//               createdAt: enrollment.createdAt,
//               updatedAt: enrollment.updatedAt,
//               courseTitle: enrollment.course?.course_title || 'N/A',
//               courseId: enrollment.course?.id,
//               instructorName: enrollment.course?.updatedBy 
//                 ? `${enrollment.course.updatedBy.firstname} ${enrollment.course.updatedBy.lastname}`
//                 : enrollment.course?.createdBy
//                 ? `${enrollment.course.createdBy.firstname} ${enrollment.course.createdBy.lastname}`
//                 : 'N/A',
//               enrollmentId: enrollment.id,
//               courseCalendarTimeSlots: enrollment.courseCalendarTimeSlots,
//               enrollmentType: 'enrolled'
//             }));
//           } else {
//             // Student not enrolled in any course
//             return [{
//               id: student.id,
//               firstname: student.firstname,
//               lastname: student.lastname,
//               email: student.email,
//               phoneNumber: student.phoneNumber,
//               city: student.city,
//               state: student.state,
//               createdAt: student.createdAt,
//               updatedAt: student.updatedAt,
//               courseTitle: 'Not Enrolled',
//               courseId: null,
//               instructorName: 'N/A',
//               enrollmentId: null,
//               courseCalendarTimeSlots: null,
//               enrollmentType: 'not-enrolled'
//             }];
//           }
//         }).flat();

//       } else {
//         // Teacher sees only students enrolled in their courses
//         // First, find all courses taught by this teacher
//         const teacherCourses = coursesResponse.response.filter(
//           course =>
//             (course.updatedBy?.id === authorid || 
//              (!course.updatedBy && course.createdBy?.id === authorid)) &&
//             course.organization === organizationid
//         );

//         const teacherCourseIds = teacherCourses.map(course => course.id);

//         // Find all enrollments in teacher's courses
//         filteredEnrollments = enrollmentResponse.response.filter(
//           enrollment =>
//             teacherCourseIds.includes(enrollment.course?.id) &&
//             enrollment?.organization?.id === organizationid
//         );

//         // Map enrollments to student data
//         allStudents = filteredEnrollments.map(enrollment => ({
//           id: enrollment.user?.id,
//           firstname: enrollment.user?.firstname,
//           lastname: enrollment.user?.lastname,
//           email: enrollment.user?.email,
//           phoneNumber: enrollment.user?.phoneNumber,
//           city: enrollment.user?.city,
//           state: enrollment.user?.state,
//           createdAt: enrollment.createdAt,
//           updatedAt: enrollment.updatedAt,
//           courseTitle: enrollment.course?.course_title || 'N/A',
//           courseId: enrollment.course?.id,
//           instructorName: enrollment.course?.updatedBy 
//             ? `${enrollment.course.updatedBy.firstname} ${enrollment.course.updatedBy.lastname}`
//             : enrollment.course?.createdBy
//             ? `${enrollment.course.createdBy.firstname} ${enrollment.course.createdBy.lastname}`
//             : 'N/A',
//           enrollmentId: enrollment.id,
//           courseCalendarTimeSlots: enrollment.courseCalendarTimeSlots,
//           enrollmentType: 'enrolled'
//         }));
//       }

//       setStudents(allStudents);
//       setFilteredStudents(allStudents);
//     } catch (error) {
//       console.error("Error fetching Students:", error);
//     }
//   };

//   const handleChange = (e) => {
//     const query = e.target.value;
//     setSearchQuery(query);
//     filterStudents(query, courseFilter);
//   };

//   const handleCourseFilterChange = (e) => {
//     const course = e.target.value;
//     setCourseFilter(course);
//     filterStudents(searchQuery, course);
//   };

//   const filterStudents = (query, course) => {
//     const lowerCaseQuery = query.toLowerCase();
    
//     const filtered = students.filter((student) => {
//       const fullName = `${student.firstname || ""} ${student.lastname || ""}`
//         .trim()
//         .toLowerCase();
//       const email = student.email?.toLowerCase() || "";
//       const city = student.city?.toLowerCase() || "";
//       const state = student.state?.toLowerCase() || "";
//       const phoneNumber = student.phoneNumber?.toLowerCase() || "";
//       const courseTitle = student.courseTitle?.toLowerCase() || "";
//       const instructorName = student.instructorName?.toLowerCase() || "";

//       const matchesSearchQuery =
//         fullName.includes(lowerCaseQuery) ||
//         email.includes(lowerCaseQuery) ||
//         city.includes(lowerCaseQuery) ||
//         state.includes(lowerCaseQuery) ||
//         phoneNumber.includes(lowerCaseQuery) ||
//         courseTitle.includes(lowerCaseQuery) ||
//         instructorName.includes(lowerCaseQuery) ||
//         (lowerCaseQuery === "online" && student.courseCalendarTimeSlots === null) ||
//         (lowerCaseQuery === "offline" && student.courseCalendarTimeSlots !== null);

//       const matchesCourseFilter = course
//         ? courseTitle.includes(course.toLowerCase())
//         : true;

//       return matchesSearchQuery && matchesCourseFilter;
//     });

//     setFilteredStudents(filtered);
//     setCurrentPage(1);
//   };

//   const requestSort = (key) => {
//     let direction = 'ascending';
//     if (sortConfig.key === key && sortConfig.direction === 'ascending') {
//       direction = 'descending';
//     }
//     setSortConfig({ key, direction });
//   };

//   const sortedData = [...filteredStudents].sort((a, b) => {
//     let aValue = a[sortConfig.key];
//     let bValue = b[sortConfig.key];

//     // Handle null/undefined values
//     if (!aValue) aValue = '';
//     if (!bValue) bValue = '';

//     // Convert to lowercase for string comparison
//     if (typeof aValue === 'string') aValue = aValue.toLowerCase();
//     if (typeof bValue === 'string') bValue = bValue.toLowerCase();

//     if (aValue < bValue) {
//       return sortConfig.direction === 'ascending' ? -1 : 1;
//     }
//     if (aValue > bValue) {
//       return sortConfig.direction === 'ascending' ? 1 : -1;
//     }
//     return 0;
//   });

//   const indexOfLastEmp = currentPage * studentsPerPage;
//   const indexOfFirstEmp = indexOfLastEmp - studentsPerPage;
//   const currentEmps = sortedData.slice(indexOfFirstEmp, indexOfLastEmp);

//   async function handleDelete(id) {
//     if (window.confirm("Are you sure you want to delete this student?")) {
//       try {
//         await del(`users/${id}`);
//         fetchStudents();
//       } catch (error) {
//         console.error("Error deleting student:", error);
//         alert("Failed to delete student. Please try again.");
//       }
//     }
//   }

//   const getPageNumbers = () => {
//     const totalPages = Math.ceil(sortedData.length / studentsPerPage);
//     const pageNumbers = [];
//     const maxVisiblePages = 5;

//     if (totalPages <= maxVisiblePages) {
//       for (let i = 1; i <= totalPages; i++) {
//         pageNumbers.push(i);
//       }
//     } else {
//       const startPage = Math.max(1, currentPage - 2);
//       const endPage = Math.min(totalPages, currentPage + 2);

//       if (startPage > 1) pageNumbers.push(1, "...");
//       for (let i = startPage; i <= endPage; i++) {
//         pageNumbers.push(i);
//       }
//       if (endPage < totalPages) pageNumbers.push("...", totalPages);
//     }
//     return pageNumbers;
//   };

//   const handlePrevious = () => {
//     if (currentPage > 1) {
//       setCurrentPage(currentPage - 1);
//     }
//   };

//   const handleNext = () => {
//     if (currentPage < Math.ceil(sortedData.length / studentsPerPage)) {
//       setCurrentPage(currentPage + 1);
//     }
//   };

//   const renderDate = (createdDate) => {
//     if (!createdDate) return 'N/A';
//     const date = new Date(createdDate);
//     return date.toISOString().split("T")[0];
//   };

//   const handleRowsPerPageChange = (e) => {
//     setStudentsPerPage(Number(e.target.value));
//     setCurrentPage(1);
//   };

//   // Get unique courses for filter dropdown
//   const uniqueCourses = [...new Set(students.map(s => s.courseTitle))].filter(c => c && c !== 'Not Enrolled');

//   return (
//     <DashboardContent pageTitle="List of Students">
//       <div>
//         <Row className="text-right my-5">
//           <Col md={4} className="form-group">
//             <Form.Control
//               type="text"
//               name="name"
//               value={searchQuery}
//               placeholder="Search by name, email, phone, city, state, course, or instructor..."
//               className="form-control"
//               onChange={handleChange}
//             />
//           </Col>
//           <Col md={4} className="form-group">
//             <Form.Control
//               as="select"
//               value={courseFilter}
//               onChange={handleCourseFilterChange}
//               className="form-control"
//             >
//               <option value="">All Courses</option>
//               {uniqueCourses.map((course, index) => (
//                 <option key={index} value={course}>
//                   {course}
//                 </option>
//               ))}
//             </Form.Control>
//           </Col>
//           <Col md={{ span: 3, offset: 1 }}>
//             <Button
//               type="button"
//               onClick={() => (window.location = "/createStudent")}
//               className="fw-btn-fill btn-gradient-yellow"
//             >
//               Create Student
//             </Button>
//           </Col>
//         </Row>
//         <Row>
//           <Col md={{ span: 1, offset: 11 }} className="form-group mb-4">
//             <Form.Label>Rows</Form.Label>
//             <Form.Control
//               as="select"
//               value={studentsPerPage}
//               onChange={handleRowsPerPageChange}
//             >
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//               <option value={100}>100</option>
//             </Form.Control>
//           </Col>
//         </Row>
//         <div
//           className="table-responsive"
//           style={{ maxWidth: "100%", overflowX: "auto" }}
//         >
//           <Table
//             className="table display data-table table-responsive-sm table-sm"
//             striped
//             hover
//             responsive
//           >
//             <thead>
//               <tr>
//                 <th
//                   onClick={() => requestSort('firstname')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'firstname' ? sortConfig.direction : ''}
//                 >
//                   Name
//                   {sortConfig.key === 'firstname' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('email')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'email' ? sortConfig.direction : ''}
//                 >
//                   E-mail
//                   {sortConfig.key === 'email' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('phoneNumber')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'phoneNumber' ? sortConfig.direction : ''}
//                 >
//                   Phone
//                   {sortConfig.key === 'phoneNumber' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('courseTitle')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'courseTitle' ? sortConfig.direction : ''}
//                 >
//                   Course
//                   {sortConfig.key === 'courseTitle' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('instructorName')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'instructorName' ? sortConfig.direction : ''}
//                 >
//                   Instructor
//                   {sortConfig.key === 'instructorName' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('city')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'city' ? sortConfig.direction : ''}
//                 >
//                   City
//                   {sortConfig.key === 'city' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('state')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'state' ? sortConfig.direction : ''}
//                 >
//                   State
//                   {sortConfig.key === 'state' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th
//                   onClick={() => requestSort('createdAt')}
//                   style={{ cursor: 'pointer' }}
//                   className={sortConfig.key === 'createdAt' ? sortConfig.direction : ''}
//                 >
//                   Enrolled On
//                   {sortConfig.key === 'createdAt' ? (
//                     sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
//                   ) : null}
//                 </th>
//                 <th>Actions</th>
//               </tr>
//             </thead>
//             <tbody id="requestedStudents">
//               {currentEmps.length > 0 ? (
//                 currentEmps.map((student, index) => (
//                   <tr key={`${student.id}-${student.enrollmentId || index}`}>
//                     <td>{student.firstname} {student.lastname}</td>
//                     <td>{student.email}</td>
//                     <td>{student.phoneNumber || 'N/A'}</td>
//                     <td>
//                       {student.courseTitle}
//                       {student.courseCalendarTimeSlots ? (
//                         <span className="badge bg-success ms-2">Offline</span>
//                       ) : student.courseTitle !== 'Not Enrolled' ? (
//                         <span className="badge bg-primary ms-2">Online</span>
//                       ) : null}
//                     </td>
//                     <td>{student.instructorName}</td>
//                     <td>{student.city || 'N/A'}</td>
//                     <td>{student.state || 'N/A'}</td>
//                     <td>{renderDate(student.createdAt)}</td>
//                     <td>
//                       <i
//                         onClick={() =>
//                           (window.location = "/coursecohort?id=" + student.id)
//                         }
//                         className="fa-solid fa-users-rectangle"
//                         style={{ paddingRight: "10px", cursor: "pointer" }}
//                         title="View Cohorts"
//                       ></i>
//                       <i
//     onClick={() =>
//       (window.location = "/quizcohort?id=" + student.id)
//     }
//     className="fa-solid fa-clipboard-question"
//     style={{ paddingRight: "10px", cursor: "pointer" }}
//     title="View Quiz Cohorts"
//   ></i>
//                       <i
//                         onClick={() =>
//                           (window.location = "/editstudent?id=" + student.id)
//                         }
//                         className="fa fa-edit"
//                         style={{ paddingRight: "10px", cursor: "pointer" }}
//                         title="Edit Student"
//                       ></i>
//                       <i
//                         onClick={() => handleDelete(student.id)}
//                         className="fa-regular fa-trash-can"
//                         style={{ cursor: "pointer" }}
//                         title="Delete Student"
//                       ></i>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="9" className="text-center">
//                     No students found
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </Table>
//         </div>

//         <nav className="d-flex justify-content-end my-5 align-items-center">
//           <Button
//             className={`btn plain-btn ${currentPage === 1 ? "disabled" : ""}`}
//             onClick={handlePrevious}
//             disabled={currentPage === 1}
//           >
//             Previous
//           </Button>
//           <ul className="pagination">
//             {getPageNumbers().map((pageNumber, index) => (
//               <li
//                 key={index}
//                 className={`page-item ${
//                   currentPage === pageNumber ? "active" : ""
//                 } ${pageNumber === "..." ? "disabled" : ""}`}
//               >
//                 {pageNumber === "..." ? (
//                   <span className="page-link">...</span>
//                 ) : (
//                   <button
//                     onClick={() => setCurrentPage(pageNumber)}
//                     className="page-link"
//                   >
//                     {pageNumber}
//                   </button>
//                 )}
//               </li>
//             ))}
//           </ul>
//           <Button
//             className={`btn plain-btn ${
//               currentPage === Math.ceil(sortedData.length / studentsPerPage)
//                 ? "disabled"
//                 : ""
//             }`}
//             onClick={handleNext}
//             disabled={
//               currentPage === Math.ceil(sortedData.length / studentsPerPage)
//             }
//           >
//             Next
//           </Button>
//         </nav>
//       </div>
//     </DashboardContent>
//   );
// }

// export default StudentsGeneric;

import React, { useState, useEffect } from "react";
import DashboardContent from "./DashboardContent";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Col, Form, Row, Table } from "react-bootstrap";
import { del, get } from "./rest";

function StudentsGeneric() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: 'createdAt',
    direction: 'descending',
  });
  
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const organizationid = localStorage.getItem("organizationid");
    const authorid = localStorage.getItem("authorid");
    const role = localStorage.getItem("roletype")?.toLowerCase();

    try {
      const enrollmentResponse = await get("usercourseenrollment");
      const usersResponse = await get("users");
      const coursesResponse = await get("courses");

      let filteredEnrollments = [];
      let allStudents = [];

      // Filter students by organization
      const orgStudents = usersResponse.response.filter(
        (user) =>
          user?.organization?.id === organizationid &&
          user?.role?.roletype === "Student"
      );

      if (role === "organizationadmin") {
        // OA sees all students in their organization with course info
        allStudents = orgStudents.map(student => {
          // Find all enrollments for this student
          const studentEnrollments = enrollmentResponse.response.filter(
            enrollment => 
              enrollment?.user?.id === student.id &&
              enrollment?.organization?.id === organizationid
          );

          // If student has enrollments, create separate entries for each course
          if (studentEnrollments.length > 0) {
            return studentEnrollments.map(enrollment => ({
              id: student.id,
              firstname: student.firstname,
              lastname: student.lastname,
              email: student.email,
              phoneNumber: student.phoneNumber,
              city: student.city,
              state: student.state,
              createdAt: enrollment.createdAt,
              updatedAt: enrollment.updatedAt,
              courseTitle: enrollment.course?.course_title || 'N/A',
              courseId: enrollment.course?.id,
              instructorName: enrollment.course?.updatedBy 
                ? `${enrollment.course.updatedBy.firstname} ${enrollment.course.updatedBy.lastname}`
                : enrollment.course?.createdBy
                ? `${enrollment.course.createdBy.firstname} ${enrollment.course.createdBy.lastname}`
                : 'N/A',
              enrollmentId: enrollment.id,
              courseCalendarTimeSlots: enrollment.courseCalendarTimeSlots,
              enrollmentType: 'enrolled'
            }));
          } else {
            // Student not enrolled in any course
            return [{
              id: student.id,
              firstname: student.firstname,
              lastname: student.lastname,
              email: student.email,
              phoneNumber: student.phoneNumber,
              city: student.city,
              state: student.state,
              createdAt: student.createdAt,
              updatedAt: student.updatedAt,
              courseTitle: 'Not Enrolled',
              courseId: null,
              instructorName: 'N/A',
              enrollmentId: null,
              courseCalendarTimeSlots: null,
              enrollmentType: 'not-enrolled'
            }];
          }
        }).flat();

      } else {
        // Teacher sees ALL students in organization with enrollments they assigned
        allStudents = orgStudents.map(student => {
          // Find ALL enrollments for this student in the organization
          const allStudentEnrollments = enrollmentResponse.response.filter(
            enrollment => 
              enrollment?.user?.id === student.id &&
              enrollment?.organization?.id === organizationid
          );

          // Filter to only enrollments where teacher assigned OR where course was created by teacher
          const teacherRelatedEnrollments = allStudentEnrollments.filter(enrollment => {
            // Check if teacher created or assigned this enrollment
            const createdByMatch = enrollment?.createdBy === authorid || enrollment?.createdBy?.id === authorid;
            const assignedByMatch = enrollment?.assignedBy === authorid || enrollment?.assignedBy?.id === authorid;
            
            // Check if the course itself was created by teacher
            const courseCreatedByTeacher = enrollment?.course?.updatedBy?.id === authorid || 
                                          (!enrollment?.course?.updatedBy && enrollment?.course?.createdBy?.id === authorid);
            
            return createdByMatch || assignedByMatch || courseCreatedByTeacher;
          });

          const teacherAssignedEnrollments = teacherRelatedEnrollments;

          if (teacherAssignedEnrollments.length > 0) {
            // Student has courses assigned by this teacher - create entry for each
            return teacherAssignedEnrollments.map(enrollment => ({
              id: student.id,
              firstname: student.firstname,
              lastname: student.lastname,
              email: student.email,
              phoneNumber: student.phoneNumber,
              city: student.city,
              state: student.state,
              createdAt: enrollment.createdAt,
              updatedAt: enrollment.updatedAt,
              courseTitle: enrollment.course?.course_title || 'N/A',
              courseId: enrollment.course?.id,
              instructorName: enrollment.course?.updatedBy 
                ? `${enrollment.course.updatedBy.firstname} ${enrollment.course.updatedBy.lastname}`
                : enrollment.course?.createdBy
                ? `${enrollment.course.createdBy.firstname} ${enrollment.course.createdBy.lastname}`
                : 'N/A',
              enrollmentId: enrollment.id,
              courseCalendarTimeSlots: enrollment.courseCalendarTimeSlots,
              enrollmentType: 'enrolled'
            }));
          } else {
            // Student not assigned to any course by this teacher
            return [{
              id: student.id,
              firstname: student.firstname,
              lastname: student.lastname,
              email: student.email,
              phoneNumber: student.phoneNumber,
              city: student.city,
              state: student.state,
              createdAt: student.createdAt,
              updatedAt: student.updatedAt,
              courseTitle: 'Not Enrolled',
              courseId: null,
              instructorName: 'N/A',
              enrollmentId: null,
              courseCalendarTimeSlots: null,
              enrollmentType: 'not-enrolled'
            }];
          }
        }).flat();
      }

      setStudents(allStudents);
      setFilteredStudents(allStudents);
    } catch (error) {
      console.error("Error fetching Students:", error);
    }
  };

  const handleChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterStudents(query, courseFilter);
  };

  const handleCourseFilterChange = (e) => {
    const course = e.target.value;
    setCourseFilter(course);
    filterStudents(searchQuery, course);
  };

  const filterStudents = (query, course) => {
    const lowerCaseQuery = query.toLowerCase();
    
    const filtered = students.filter((student) => {
      const fullName = `${student.firstname || ""} ${student.lastname || ""}`
        .trim()
        .toLowerCase();
      const email = student.email?.toLowerCase() || "";
      const city = student.city?.toLowerCase() || "";
      const state = student.state?.toLowerCase() || "";
      const phoneNumber = student.phoneNumber?.toLowerCase() || "";
      const courseTitle = student.courseTitle?.toLowerCase() || "";
      const instructorName = student.instructorName?.toLowerCase() || "";

      const matchesSearchQuery =
        fullName.includes(lowerCaseQuery) ||
        email.includes(lowerCaseQuery) ||
        city.includes(lowerCaseQuery) ||
        state.includes(lowerCaseQuery) ||
        phoneNumber.includes(lowerCaseQuery) ||
        courseTitle.includes(lowerCaseQuery) ||
        instructorName.includes(lowerCaseQuery) ||
        (lowerCaseQuery === "online" && student.courseCalendarTimeSlots === null) ||
        (lowerCaseQuery === "offline" && student.courseCalendarTimeSlots !== null);

      const matchesCourseFilter = course
        ? courseTitle.includes(course.toLowerCase())
        : true;

      return matchesSearchQuery && matchesCourseFilter;
    });

    setFilteredStudents(filtered);
    setCurrentPage(1);
  };

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = [...filteredStudents].sort((a, b) => {
    let aValue = a[sortConfig.key];
    let bValue = b[sortConfig.key];

    // Handle null/undefined values
    if (!aValue) aValue = '';
    if (!bValue) bValue = '';

    // Convert to lowercase for string comparison
    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    if (aValue < bValue) {
      return sortConfig.direction === 'ascending' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'ascending' ? 1 : -1;
    }
    return 0;
  });

  const indexOfLastEmp = currentPage * studentsPerPage;
  const indexOfFirstEmp = indexOfLastEmp - studentsPerPage;
  const currentEmps = sortedData.slice(indexOfFirstEmp, indexOfLastEmp);

  async function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await del(`users/${id}`);
        fetchStudents();
      } catch (error) {
        console.error("Error deleting student:", error);
        alert("Failed to delete student. Please try again.");
      }
    }
  }

  const getPageNumbers = () => {
    const totalPages = Math.ceil(sortedData.length / studentsPerPage);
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
    if (currentPage < Math.ceil(sortedData.length / studentsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const renderDate = (createdDate) => {
    if (!createdDate) return 'N/A';
    const date = new Date(createdDate);
    return date.toISOString().split("T")[0];
  };

  const handleRowsPerPageChange = (e) => {
    setStudentsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // Get unique courses for filter dropdown
  const uniqueCourses = [...new Set(students.map(s => s.courseTitle))].filter(c => c && c !== 'Not Enrolled');

  return (
    <DashboardContent pageTitle="List of Students">
      <div>
        <Row className="text-right my-5">
          <Col md={4} className="form-group">
            <Form.Control
              type="text"
              name="name"
              value={searchQuery}
              placeholder="Search by name, email, phone, city, state, course, or instructor..."
              className="form-control"
              onChange={handleChange}
            />
          </Col>
          <Col md={4} className="form-group">
            <Form.Control
              as="select"
              value={courseFilter}
              onChange={handleCourseFilterChange}
              className="form-control"
            >
              <option value="">All Courses</option>
              {uniqueCourses.map((course, index) => (
                <option key={index} value={course}>
                  {course}
                </option>
              ))}
            </Form.Control>
          </Col>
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
          <Col md={{ span: 1, offset: 11 }} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control
              as="select"
              value={studentsPerPage}
              onChange={handleRowsPerPageChange}
            >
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
          <Table
            className="table display data-table table-responsive-sm table-sm"
            striped
            hover
            responsive
          >
            <thead>
              <tr>
                <th
                  onClick={() => requestSort('firstname')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'firstname' ? sortConfig.direction : ''}
                >
                  Name
                  {sortConfig.key === 'firstname' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('email')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'email' ? sortConfig.direction : ''}
                >
                  E-mail
                  {sortConfig.key === 'email' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('phoneNumber')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'phoneNumber' ? sortConfig.direction : ''}
                >
                  Phone
                  {sortConfig.key === 'phoneNumber' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('courseTitle')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'courseTitle' ? sortConfig.direction : ''}
                >
                  Course
                  {sortConfig.key === 'courseTitle' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('instructorName')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'instructorName' ? sortConfig.direction : ''}
                >
                  Instructor
                  {sortConfig.key === 'instructorName' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('city')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'city' ? sortConfig.direction : ''}
                >
                  City
                  {sortConfig.key === 'city' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('state')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'state' ? sortConfig.direction : ''}
                >
                  State
                  {sortConfig.key === 'state' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th
                  onClick={() => requestSort('createdAt')}
                  style={{ cursor: 'pointer' }}
                  className={sortConfig.key === 'createdAt' ? sortConfig.direction : ''}
                >
                  Enrolled On
                  {sortConfig.key === 'createdAt' ? (
                    sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'
                  ) : null}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="requestedStudents">
              {currentEmps.length > 0 ? (
                currentEmps.map((student, index) => (
                  <tr key={`${student.id}-${student.enrollmentId || index}`}>
                    <td>{student.firstname} {student.lastname}</td>
                    <td>{student.email}</td>
                    <td>{student.phoneNumber || 'N/A'}</td>
                    <td>
                      {student.courseTitle}
                      {student.courseCalendarTimeSlots ? (
                        <span className="badge bg-success ms-2">Offline</span>
                      ) : student.courseTitle !== 'Not Enrolled' ? (
                        <span className="badge bg-primary ms-2">Online</span>
                      ) : null}
                    </td>
                    <td>{student.instructorName}</td>
                    <td>{student.city || 'N/A'}</td>
                    <td>{student.state || 'N/A'}</td>
                    <td>{renderDate(student.createdAt)}</td>
                    <td>
                      <i
                        onClick={() =>
                          (window.location = "/coursecohort?id=" + student.id)
                        }
                        className="fa-solid fa-users-rectangle"
                        style={{ paddingRight: "10px", cursor: "pointer" }}
                        title="View Cohorts"
                      ></i>
                      <i
                        onClick={() =>
                          (window.location = "/quizcohort?id=" + student.id)
                        }
                        className="fa-solid fa-clipboard-question"
                        style={{ paddingRight: "10px", cursor: "pointer" }}
                        title="View Quiz Cohorts"
                      ></i>
                      <i
                        onClick={() =>
                          (window.location = "/editstudent?id=" + student.id)
                        }
                        className="fa fa-edit"
                        style={{ paddingRight: "10px", cursor: "pointer" }}
                        title="Edit Student"
                      ></i>
                      <i
                        onClick={() => handleDelete(student.id)}
                        className="fa-regular fa-trash-can"
                        style={{ cursor: "pointer" }}
                        title="Delete Student"
                      ></i>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center">
                    No students found
                  </td>
                </tr>
              )}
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
              currentPage === Math.ceil(sortedData.length / studentsPerPage)
                ? "disabled"
                : ""
            }`}
            onClick={handleNext}
            disabled={
              currentPage === Math.ceil(sortedData.length / studentsPerPage)
            }
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default StudentsGeneric;