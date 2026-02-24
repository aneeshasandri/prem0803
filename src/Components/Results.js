// import { Button, Col, Form, Row, Table } from "react-bootstrap";
// import DashboardContent from "./DashboardContent";
// import { useEffect, useState } from "react";
// import { del, get, put } from "./rest";
// import EditResultModal from "./EditResultModal";
// import ViewResultModal from "./ViewResultModal";
// import Evaluate from "./Evaluate";
// import { useLocation } from "react-router-dom";
// import { format } from 'date-fns';

// function Results() {
//   const [results, setResults] = useState([]);
//   const [filteredResults, setFilteredResults] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [resultsPerPage, setResultsPerPage] = useState(5);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
//   const organizationid = localStorage.getItem("organizationid");
//   const roletype = localStorage.getItem("roletype");
//   const roleid = localStorage.getItem("roleid");
//   const authorid = localStorage.getItem("authorid");
//   const location = useLocation();
//   const [courseTitles, setCourseTitles] = useState({}); // State to hold course titles
// // Sorting state
// const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
//   const [showViewModal, setShowViewModal] = useState(location.state?.showModal || false);
//   useEffect(() => {
//     const searchParams = new URLSearchParams(location.search);
//     const showModal = searchParams.get('showModal');
//     const orgAdminId = searchParams.get('orgAdminId');

//     // If the query param exists, fetch the corresponding OrgAdmin and show the modal
//     if (showModal === 'true') {
//       fetchOrgAdmin(orgAdminId);
//     }
//   }, [location.search]);

//   const fetchOrgAdmin = async (orgAdminId) => {
//     try {
//       const response = await get(`assessmentreports/${orgAdminId}`);
//       // let report = response.response.filter(report => report.assessment && report.assessment?.createdBy === authorid);
//       setCurrentOrgAdmin(response.response);
//       setShowViewModal(true);
//     } catch (error) {
//       console.error('Error fetching OrgAdmin:', error);
//     }
//   };
//   useEffect(() => {
//     fetchResults();
//     fetchCourseTitles(); 
//   }, []);
//   const fetchCourseTitles = async () => {
//     try {
//       const response = await get('assessmentquiz'); // Adjust this endpoint to fetch all courses
//       const titles = {};
//       response.response.forEach(course => {
//         titles[course.id] = course.course_title; // Assuming `id` is the assessmentId
//       });
//       setCourseTitles(titles);
//     } catch (error) {
//       console.error('Error fetching course titles:', error);
//     }
//   };
//   // Sorting handler
//   const getValue = (obj, path) => {
//     return path.split('.').reduce((value, part) => value && value[part], obj);
//   };
  
//   const requestSort = (key) => {
//     let direction = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//         direction = 'desc';
//     }
//     setSortConfig({ key, direction });

//     const sortedResults = [...filteredResults].sort((a, b) => {
//         const getValue = (obj, path) => path.split('.').reduce((value, part) => value && value[part], obj);

//         // Custom sorting logic for the passFail column
//         if (key === "passFail") {
//             const getPassFailValue = (row) => {
//                 if (row.correctPercentage === null) {
//                     return row.submissionStatus === "saved" ? "Not Submitted" : "Evaluating";
//                 }
//                 return row.assessment && row.assessment?.averagePassPercentage <= row.correctPercentage ? "Pass" : "Fail";
//             };

//             const sortingOrder = {
//                 "Not Submitted": 1,
//                 "Pass": 2,
//                 "Fail": 3,
//                 "Evaluating": 4,
//             };

//             const aSortValue = sortingOrder[getPassFailValue(a)];
//             const bSortValue = sortingOrder[getPassFailValue(b)];

//             if (aSortValue < bSortValue) {
//                 return direction === 'asc' ? -1 : 1;
//             }
//             if (aSortValue > bSortValue) {
//                 return direction === 'asc' ? 1 : -1;
//             }
//             return 0;
//         }
//         // Inside requestSort function, add this case
//         if (key === 'updatedAt') {
//           const sortedResults = [...filteredResults].sort((a, b) => {
//               const aTime = new Date(a.updatedAt).getTime();
//               const bTime = new Date(b.updatedAt).getTime();
//               return direction === 'asc' ? aTime - bTime : bTime - aTime;
//           });
//           console.log("Sorted Results by updatedAt: ", sortedResults); // Debug log
//           setFilteredResults(sortedResults);
//           setSortConfig({ key, direction });
//       } 
      
      
//         // Custom sorting logic for courseTitle
//         if (key === "assessment?.course?.course_title") {
//           debugger
//           const aValue = getValue(a, 'assessment.course.course_title');
//           const bValue = getValue(b, 'assessment.course.course_title');
//           const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
//           const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

//           if (aSortValue < bSortValue) {
//               return direction === 'asc' ? -1 : 1;
//           }
//           if (aSortValue > bSortValue) {
//               return direction === 'asc' ? 1 : -1;
//           }
//           return 0; // If equal
//       }

//         // Custom sorting logic for assessmentTitle
//         if (key === "assessment?.title") {
//             const aValue = getValue(a, 'assessment.title');
//             const bValue = getValue(b, 'assessment.title');
//             const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
//             const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

//             if (aSortValue < bSortValue) {
//                 return direction === 'asc' ? -1 : 1;
//             }
//             if (aSortValue > bSortValue) {
//                 return direction === 'asc' ? 1 : -1;
//             }
//             return 0;
//         }
//             // Custom sorting logic for assessmentType
//     if (key === "assessment?.type") {
//       const aValue = getValue(a, 'assessment.type');
//       const bValue = getValue(b, 'assessment.type');

//       // Debugging output to verify values of 'type'
//       console.log("Sorting by type:", aValue, bValue);

//       // Ensure comparison is done properly when type is not a string
//       const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
//       const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

//       if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
//       if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
//       return 0;
//     }

//         // Custom sorting logic for difficultyLevel
//         if (key === "assessment?.difficultyLevel") {
//             const aValue = getValue(a, 'assessment.difficultyLevel');
//             const bValue = getValue(b, 'assessment.difficultyLevel');
//             const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
//             const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

//             if (aSortValue < bSortValue) {
//                 return direction === 'asc' ? -1 : 1;
//             }
//             if (aSortValue > bSortValue) {
//                 return direction === 'asc' ? 1 : -1;
//             }
//             return 0;
//         }

//         // Default sorting logic for other columns
//         const aValue = getValue(a, key);
//         const bValue = getValue(b, key);
        
//         const evaluateSortingValue = (value) => {
//             if (value == null || value === "Evaluating" || value === "N/A") {
//                 return Number.MAX_SAFE_INTEGER; // Assign a high weight to push these to the end
//             }
//             return typeof value === 'number' ? value : value.toString().toLowerCase();
//         };

//         const aSortValue = evaluateSortingValue(aValue);
//         const bSortValue = evaluateSortingValue(bValue);

//         if (aSortValue < bSortValue) {
//             return direction === 'asc' ? -1 : 1;
//         }
//         if (aSortValue > bSortValue) {
//             return direction === 'asc' ? 1 : -1;
//         }
//         return 0; // If equal
//     });

//     setFilteredResults(sortedResults);
// };
  
//   const fetchResults = async () => {
//     const organizationid = localStorage.getItem("organizationid");
//     const roletype = localStorage.getItem("roletype");
//     const roleid = localStorage.getItem("roleid");
//     const authorid = localStorage.getItem("authorid");
  
//     try {
//       const response = await get('assessmentreports');
//       const orgAdmins = response.response.filter(result => {
//         const isStudent = roletype.toLowerCase() === 'student';
//         const isOrgAdmin = roletype.toLowerCase() === 'organizationadmin';

//         return (
//           (isStudent && result.organization?.id === organizationid && result.user?.id === authorid) ||
//           (!isStudent && result.organization?.id === organizationid && 
//             (result.assessment?.updatedBy === authorid || (!result.assessment?.updatedBy && result.assessment?.createdBy === authorid))) ||            
//           (isOrgAdmin && result.organization?.id === organizationid)
//         );
//       });
  
//       // Sort by the 'updatedAt' field by default
//       const sortedResults = orgAdmins.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
//       const preparedResults = prepareResults(sortedResults);
  
//       // Set results and filteredResults state
//       setResults(preparedResults);
//       setFilteredResults(preparedResults);
  
//     } catch (error) {
//       console.error('Error fetching Results:', error);
//     }
//   };
  
//   const handleChange = (e) => {
//     const query = e.target.value;
//     console.log("Search Query: ", query); // Debug log
//     setSearchQuery(query);
//     filterResults(query);
// };
//   const prepareResults = (results) => {
//     return results.map(result => {
//       const correctPercentageText = result.correctPercentage !== null
//         ? result.correctPercentage + "%"
//         : (roletype.toLocaleLowerCase() === 'student'
//           ? 'Evaluating'
//           : result.submissionStatus === "saved"
//             ? 'Not Submitted'
//             : 'Evaluate');
            
//       const passFailText = result.correctPercentage === null
//         ? (roletype.toLocaleLowerCase() === 'student' && result.submissionStatus === "saved"
//           ? 'Not Submitted'
//           : 'Evaluating')
//         : result.assessment?.averagePassPercentage <= result.correctPercentage
//           ? "Pass"
//           : "Fail";
  
//       return {
//         ...result,
//         correctPercentageText,
//         passFailText
//       };
//     });
//   };
  
//   useEffect(() => {
//     const fetchAndPrepareResults = async () => {
//       const roletype = localStorage.getItem("roletype");
//       const authorid = localStorage.getItem("authorid");
//       const organizationid = localStorage.getItem("organizationid"); // Ensure this is defined
  
//       try {
//         // Step 1: Fetch assessment reports
//         const response = await get('assessmentreports');
//         const orgAdmins = response.response.filter(result => {
//           const isStudent = roletype.toLocaleLowerCase() === 'student';
//           const isOrgAdmin = roletype.toLocaleLowerCase() === 'organizationadmin';

//           return (
//             (isStudent && result.organization?.id === organizationid && result.user?.id === authorid) ||
//             (!isStudent && result.organization?.id === organizationid && 
//               (result.assessment?.updatedBy === authorid || (!result.assessment?.updatedBy && result.assessment?.createdBy === authorid))) ||              
//             (isOrgAdmin && result.organization?.id === organizationid) // include organization admins
//           );
//         });
 
//         // Step 2: Fetch assessment quizzes
//         const responsequiz = await get('assessmentquiz/');
//         const assessments = responsequiz?.response;

//         // Step 4: Enhance orgAdmins with createdBy information
//         for (const orgAdmin of orgAdmins) {
//           const assessmentId = orgAdmin.assessment?.id;
//           if (assessmentId) {
//             // Find the assessment matching the assessmentId
//             const item = assessments.find(item => item.id === assessmentId);
//             if (item) {
//               const instructorName = item.updatedBy 
//           ? `${item.updatedBy?.firstname} ${item.updatedBy?.lastname}` 
//           : item.createdBy 
//             ? `${item.createdBy?.firstname} ${item.createdBy?.lastname}`
//             : "N/A";
//         orgAdmin.createdInstructor = `${instructorName} (${item.updatedBy?.email || item.createdBy?.email || 'N/A'})`;

//             }
            
//           }
//         }
        
//   debugger
//         // Step 5: Sort and prepare results
//         const sortedResults = orgAdmins.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
//         const preparedResults = prepareResults(sortedResults);
  
//         setResults(preparedResults);
//         console.log("Prepared Results: ", preparedResults); // Debug log
//         setFilteredResults(preparedResults);
  
//       } catch (error) {
//         console.error('Error fetching Results:', error);
//       }
//     };
  
//     fetchAndPrepareResults();
//   }, []); // You can add dependencies here if needed
  
//   const filterResults = (query) => {
//     const queryLowerCase = query.toLowerCase();
//     const filteredOrgAdmins = results.filter(OrgAdmin => {
//         const courseTitle = typeof OrgAdmin?.assessment?.course?.course_title === 'string' ? OrgAdmin?.assessment?.course?.course_title.toLowerCase() : '';
//         const assessmentTitle = typeof OrgAdmin?.assessment?.title === 'string' ? OrgAdmin?.assessment?.title.toLowerCase() : '';
//         const correctPercentageText = typeof OrgAdmin?.correctPercentageText === 'string' ? OrgAdmin.correctPercentageText.toLowerCase() : '';
//         const passFailText = typeof OrgAdmin?.passFailText === 'string' ? OrgAdmin.passFailText.toLowerCase() : '';
//         const difficultyLevel = typeof OrgAdmin?.assessment?.difficultyLevel === 'string' ? OrgAdmin.assessment.difficultyLevel.toLowerCase() : '';
//         const fullName = `${OrgAdmin?.user?.firstname || ''} ${OrgAdmin?.user?.lastname || ''} ${OrgAdmin?.user?.email || ''}`.trim().toLowerCase();
//         const instructorName = typeof OrgAdmin?.createdInstructor === 'string' ? OrgAdmin.createdInstructor.toLowerCase() : '';
//         const formattedTime = format(new Date(OrgAdmin.updatedAt), 'MMM d, yyyy h:mm a').toLowerCase();


//         return (
//             courseTitle.includes(queryLowerCase)||
//             assessmentTitle.includes(queryLowerCase) ||
//             correctPercentageText.includes(queryLowerCase) ||
//             passFailText.includes(queryLowerCase) ||
//             difficultyLevel.includes(queryLowerCase) ||
//             fullName.includes(queryLowerCase) ||
//             instructorName.includes(queryLowerCase) ||
//             formattedTime.includes(queryLowerCase) 
//         );
//     });
//     console.log("Filtered Results: ", filteredOrgAdmins); // Debug log
//     setFilteredResults(filteredOrgAdmins);
//     setCurrentPage(1);
// };

//   const indexOfLastOrgAdmin = currentPage * resultsPerPage;
//   const indexOfFirstOrgAdmin = indexOfLastOrgAdmin - resultsPerPage;
//   const currentOrgAdmins = filteredResults.slice(indexOfFirstOrgAdmin, indexOfLastOrgAdmin);

//   async function handleDelete(Id) {
//     try {
//       await del(`assessmentreports/${Id}`);
//       fetchResults();
//     } catch (error) {
//       console.error('Error deleting industries:', error);
//     }
//   }


//   const handleEvaluate = (OrgAdmin) => {
//     setCurrentOrgAdmin(OrgAdmin);
//     setShowEditModal(true);
//     setShowViewModal(false);
//   };

//   const handleView = (OrgAdmin) => {
//     setCurrentOrgAdmin(OrgAdmin);
//     setShowViewModal(true);
//     setShowEditModal(false);
//   };

//   const retake = (OrgAdmin) => {
//     debugger
//     if(OrgAdmin?.slotId === null || OrgAdmin?.slotId === undefined){      
//       window.location.href = './quiz?id=' + OrgAdmin?.assessment?.id + "&retake=retake";
//     } else {
      
//       window.location.href = "/assessment?id=" + OrgAdmin?.assessment?.id + "&quiz=" + OrgAdmin?.slotId + "&retake=retake";
//     }
    
//     // setCurrentOrgAdmin(OrgAdmin);
//     // setShowViewModal(true);
//   };

//   const handleCloseEditModal = () => {
//     setShowEditModal(false);
//   };

//   const handleCloseViewModal = () => {
//     setShowViewModal(false);
//   };

//   const updateOrgAdmin = async (id, updatedData) => {
//     try {
//       const updatedFormData = {
//         ...updatedData,
//         updatedBy : localStorage.getItem("authorid")
//       };
//       await put(`assessmentreports/${id}`, updatedFormData);
//       fetchResults();
//       window.location.href = "/results";
//     } catch (error) {
//       console.error('Error updating OrgAdmin:', error);
//     }
//   };

//   const getPageNumbers = () => {
//     const totalPages = Math.ceil(filteredResults.length / resultsPerPage);
//     const pageNumbers = [];
//     const maxVisiblePages = 5;

//     if (totalPages <= maxVisiblePages) {
//       for (let i = 1; i <= totalPages; i++) {
//         pageNumbers.push(i);
//       }
//     } else {
//       const startPage = Math.max(1, currentPage - 2);
//       const endPage = Math.min(totalPages, currentPage + 2);

//       if (startPage > 1) pageNumbers.push(1, '...');
//       for (let i = startPage; i <= endPage; i++) {
//         pageNumbers.push(i);
//       }
//       if (endPage < totalPages) pageNumbers.push('...', totalPages);
//     }
//     return pageNumbers;
//   };

//   const handlePrevious = () => {
//     if (currentPage > 1) {
//       setCurrentPage(currentPage - 1);
//     }
//   };

//   const handleNext = () => {
//     if (currentPage < Math.ceil(filteredResults.length / resultsPerPage)) {
//       setCurrentPage(currentPage + 1);
//     }
//   };
  
//   const renderCourse = async (assessmentId) => {
//     const assessmentresponse = await get('assessmentquiz/' + assessmentId);
//     debugger
//     return assessmentresponse.response.course.course_title || "";
//   }
//   const handleRowsPerPageChange = (e) => {
//     setResultsPerPage(Number(e.target.value));
//     setCurrentPage(1);
//   };
//   return (
//     <DashboardContent pageTitle="Results">
//       <Row>
//         <Col md={4} className="form-group my-5">
//           <Form.Control type="text" name="name" value={searchQuery} placeholder="Search ..." className="form-control" onChange={handleChange} />
//         </Col>
      
//         <Col md={{span:1, offset:7}} className="form-group mb-4">
//             <Form.Label>Rows</Form.Label>
//             <Form.Control as="select" value={resultsPerPage} onChange={handleRowsPerPageChange}>
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//               <option value={100}>100</option>
//             </Form.Control>
//           </Col>
//         </Row>
//       <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
//         <Table className="table display data-table" striped hover responsive>
//         <thead>
//   <tr>
//   <th onClick={() => requestSort('assessment?.course?.course_title')} style={{ cursor: 'pointer' }}>
//     Course {sortConfig.key === 'assessment?.course?.course_title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
// </th>
//     <th
//       onClick={() => requestSort('assessment?.title')}
//       style={{ cursor: 'pointer' }}
//     >
//       Assessment {sortConfig.key === 'assessment?.title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>
//     {roletype.toLocaleLowerCase() !== 'student' && <th
//       onClick={() => requestSort('user.firstname')}
//       style={{ cursor: 'pointer' }}
//     >
//       Student {sortConfig.key === 'user.firstname' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>}
//     <th
//       onClick={() => requestSort('createdInstructor')}
//       style={{ cursor: 'pointer' }}
//     >
//       Instructor {sortConfig.key === 'createdInstructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>
//     <th onClick={() => requestSort('assessment?.type')} style={{ cursor: 'pointer' }}>
//       Type {sortConfig.key === 'type' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//       </th>
//     <th
//       onClick={() => requestSort('correctPercentage')}
//       style={{ cursor: 'pointer' }}
//     >
//       Percentage {sortConfig.key === 'correctPercentage' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>
//     <th
//       onClick={() => requestSort('passFail')}
//       style={{ cursor: 'pointer' }}
//     >
//       Pass/Fail {sortConfig.key === 'passFail' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>
//     <th
//       onClick={() => requestSort('assessment?.difficultyLevel')}
//       style={{ cursor: 'pointer' }}
//     >
//       Difficulty Level {sortConfig.key === 'assessment?.difficultyLevel' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//     </th>
//     <th onClick={() => requestSort('updatedAt')} style={{ cursor: 'pointer' }}>
//         Time {sortConfig.key === 'updatedAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
//       </th>

//     <th>Actions</th>
//   </tr>
// </thead>

//           <tbody id="requestedusers">
//           {currentOrgAdmins.map((OrgAdmin, index) => {
//               const assid = OrgAdmin?.answers[0]?.assessmentId; // Declare assid here

//               return (
//                 <tr key={index}>
//                   {/* <td>{courseTitles[assid] || "Loading..."}</td> Use courseTitles from state */}
//                   <td>{OrgAdmin?.assessment ? OrgAdmin?.assessment && OrgAdmin?.assessment?.course && OrgAdmin?.assessment?.course?.course_title : ""}</td>
//                   <td>{OrgAdmin?.assessment ? OrgAdmin?.assessment && OrgAdmin?.assessment?.title : ""}</td>
//                   {roletype.toLocaleLowerCase() !== 'student' && <td>{OrgAdmin?.user && OrgAdmin?.user?.firstname} {OrgAdmin?.user && OrgAdmin?.user?.lastname} ({OrgAdmin?.user && OrgAdmin?.user?.email})</td>}
//                   <td>{OrgAdmin?.createdInstructor}</td>
//                   <td>{OrgAdmin?.assessment?.type}</td>
//                 <td>
//                   {OrgAdmin?.correctPercentage !== null 
//                     ? OrgAdmin?.correctPercentage + "%" 
//                     : (roletype.toLocaleLowerCase() === 'student' 
//                         ? <span style={{color:'red'}}>Evaluating</span>
//                         : OrgAdmin?.submissionStatus === "saved" 
//                           ? 'Not Submitted' 
//                           : <>
//                               <span>Evaluate </span>
//                               <i onClick={() => handleEvaluate(OrgAdmin)} className='fa fa-edit' style={{ paddingRight: '10px' }}></i>
//                             </>
//                       )}
//                 </td>
//                 <td>
//                   {OrgAdmin?.correctPercentage === null 
//                     ? (roletype.toLocaleLowerCase() === 'student' && OrgAdmin?.submissionStatus === "saved" && (OrgAdmin?.assessment?.type === "practice")  ? 'N/A' : <span style={{color:'red'}}>Evaluating</span>)
//                     : OrgAdmin?.assessment && OrgAdmin?.assessment?.averagePassPercentage <= OrgAdmin?.correctPercentage 
//                       ? "Pass" 
//                       : (OrgAdmin?.assessment?.type === "practice") ? "N/A":"Fail"
//                   }
//                 </td>
//                 <td>{OrgAdmin?.assessment ? OrgAdmin?.assessment && OrgAdmin?.assessment?.difficultyLevel : ''}</td>
//                 <td>{format(new Date(OrgAdmin?.updatedAt), 'MMM d, yyyy h:mm a')}</td>
//                 <td>
//                   {OrgAdmin?.submissionStatus === "submitted" && <i onClick={() => handleView(OrgAdmin)} className='fa fa-eye' style={{ paddingRight: '10px' }}></i>}
//                   {roletype.toLocaleLowerCase() === 'student' && OrgAdmin?.submissionStatus === "submitted" && (OrgAdmin?.assessment?.type !== "practice") && <i onClick={() => retake(OrgAdmin)} className='fa fa-rotate-right' style={{ paddingRight: '10px' }}></i>}
//                   <i onClick={() => handleDelete(OrgAdmin?.id)} className="fa-regular fa-trash-can"></i>
//                 </td>
//               </tr>
//             )
// })}
//           </tbody>
//         </Table>
//       </div>
//       <nav className='d-flex justify-content-end my-5 align-items-center'>
//         <Button
//           className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`}
//           onClick={handlePrevious}
//           disabled={currentPage === 1}
//         >
//           Previous
//         </Button>
//         <ul className="pagination">
//           {getPageNumbers().map((pageNumber, index) => (
//             <li
//               key={index}
//               className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}
//             >
//               {pageNumber === '...' ? (
//                 <span className="page-link">...</span>
//               ) : (
//                 <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
//               )}
//             </li>
//           ))}
//         </ul>
//         <Button
//           className={`btn plain-btn ${currentPage === Math.ceil(filteredResults.length / resultsPerPage) ? 'disabled' : ''}`}
//           onClick={handleNext}
//           disabled={currentPage === Math.ceil(filteredResults.length / resultsPerPage)}
//         >
//           Next
//         </Button>
//       </nav>
//       <Evaluate
//         show={showEditModal}
//         handleClose={handleCloseEditModal}
//         OrgAdmin={currentOrgAdmin}
//         updateOrgAdmin={updateOrgAdmin}
//       />
//       <ViewResultModal
//         show={showViewModal}
//         handleClose={handleCloseViewModal}
//         OrgAdmin={currentOrgAdmin}
//       />
//     </DashboardContent>
//   );
// }

// export default Results;

import { Button, Col, Form, Row, Table } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { useEffect, useState } from "react";
import { del, get, put } from "./rest";
import EditResultModal from "./EditResultModal";
import ViewResultModal from "./ViewResultModal";
import Evaluate from "./Evaluate";
import { useLocation } from "react-router-dom";
import { format } from 'date-fns';

function Results() {
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage, setResultsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentOrgAdmin, setCurrentOrgAdmin] = useState(null);
  const organizationid = localStorage.getItem("organizationid");
  const roletype = localStorage.getItem("roletype");
  const roleid = localStorage.getItem("roleid");
  const authorid = localStorage.getItem("authorid");
  const location = useLocation();
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
  const [showViewModal, setShowViewModal] = useState(location.state?.showModal || false);

 
  console.log("=== RESULTS COMPONENT LOADED - FIXED VERSION ===");
  console.log("Role Type:", roletype);
  console.log("Organization ID:", organizationid);
  console.log("Author ID:", authorid);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const showModal = searchParams.get('showModal');
    const orgAdminId = searchParams.get('orgAdminId');

    if (showModal === 'true') {
      fetchOrgAdmin(orgAdminId);
    }
  }, [location.search]);

  const fetchOrgAdmin = async (orgAdminId) => {
    try {
      console.log("Fetching single OrgAdmin:", orgAdminId);
      const response = await get(`assessmentreports/${orgAdminId}`);
      console.log("Fetched OrgAdmin:", response.response);
      setCurrentOrgAdmin(response.response);
      setShowViewModal(true);
    } catch (error) {
      console.error('Error fetching OrgAdmin:', error);
    }
  };

  useEffect(() => {
    fetchAndPrepareResults();
  }, []);

  // Calculate percentage from answers - FIXED VERSION
  const calculatePercentageFromAnswers = (answers) => {
    console.log("=== Calculating Percentage ===");
    console.log("Answers received:", answers);
    
    if (!answers || answers.length === 0) {
      console.log("No answers found, returning null");
      return null;
    }
    
    const totalQuestions = answers.length;
    
    // Check for isCorrect field (boolean)
    const correctAnswers = answers.filter(answer => {
      console.log("Answer isCorrect:", answer.isCorrect, "Type:", typeof answer.isCorrect);
      return answer.isCorrect === true;
    }).length;
    
    const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    
    console.log("Total Questions:", totalQuestions);
    console.log("Correct Answers:", correctAnswers);
    console.log("Calculated Percentage:", percentage);
    
    return percentage;
  };

  const getValue = (obj, path) => {
    return path.split('.').reduce((value, part) => value && value[part], obj);
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });

    const sortedResults = [...filteredResults].sort((a, b) => {
      if (key === "passFail") {
        const getPassFailValue = (row) => {
          if (row.correctPercentage === null) {
            return row.submissionStatus === "saved" ? "Not Submitted" : "Evaluating";
          }
          return row.assessment && row.assessment?.averagePassPercentage <= row.correctPercentage ? "Pass" : "Fail";
        };

        const sortingOrder = {
          "Not Submitted": 1,
          "Pass": 2,
          "Fail": 3,
          "Evaluating": 4,
        };

        const aSortValue = sortingOrder[getPassFailValue(a)];
        const bSortValue = sortingOrder[getPassFailValue(b)];

        if (aSortValue < bSortValue) {
          return direction === 'asc' ? -1 : 1;
        }
        if (aSortValue > bSortValue) {
          return direction === 'asc' ? 1 : -1;
        }
        return 0;
      }

      if (key === 'updatedAt') {
        const aTime = new Date(a.updatedAt).getTime();
        const bTime = new Date(b.updatedAt).getTime();
        return direction === 'asc' ? aTime - bTime : bTime - aTime;
      }

      if (key === "assessment?.course?.course_title") {
        const aValue = getValue(a, 'assessment.course.course_title');
        const bValue = getValue(b, 'assessment.course.course_title');
        const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
        const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

        if (aSortValue < bSortValue) {
          return direction === 'asc' ? -1 : 1;
        }
        if (aSortValue > bSortValue) {
          return direction === 'asc' ? 1 : -1;
        }
        return 0;
      }

      if (key === "assessment?.title") {
        const aValue = getValue(a, 'assessment.title');
        const bValue = getValue(b, 'assessment.title');
        const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
        const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

        if (aSortValue < bSortValue) {
          return direction === 'asc' ? -1 : 1;
        }
        if (aSortValue > bSortValue) {
          return direction === 'asc' ? 1 : -1;
        }
        return 0;
      }

      if (key === "assessment?.type") {
        const aValue = getValue(a, 'assessment.type');
        const bValue = getValue(b, 'assessment.type');
        const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
        const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

        if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
        if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
        return 0;
      }

      if (key === "assessment?.difficultyLevel") {
        const aValue = getValue(a, 'assessment.difficultyLevel');
        const bValue = getValue(b, 'assessment.difficultyLevel');
        const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
        const bSortValue = bValue ? bValue.toString().toLowerCase() : '';

        if (aSortValue < bSortValue) {
          return direction === 'asc' ? -1 : 1;
        }
        if (aSortValue > bSortValue) {
          return direction === 'asc' ? 1 : -1;
        }
        return 0;
      }

      const aValue = getValue(a, key);
      const bValue = getValue(b, key);

      const evaluateSortingValue = (value) => {
        if (value == null || value === "Evaluating" || value === "N/A") {
          return Number.MAX_SAFE_INTEGER;
        }
        return typeof value === 'number' ? value : value.toString().toLowerCase();
      };

      const aSortValue = evaluateSortingValue(aValue);
      const bSortValue = evaluateSortingValue(bValue);

      if (aSortValue < bSortValue) {
        return direction === 'asc' ? -1 : 1;
      }
      if (aSortValue > bSortValue) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    setFilteredResults(sortedResults);
  };

  const handleChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterResults(query);
  };

  const prepareResults = (results) => {
    console.log("=== PREPARING RESULTS ===");
    return results.map((result, index) => {
      console.log(`\n--- Processing Result ${index} ---`);
      console.log("Result ID:", result.id);
      console.log("Submission Status:", result.submissionStatus);
      console.log("Existing correctPercentage:", result.correctPercentage);
      console.log("Answers:", result.answers);

      // Check if any answer is still unevaluated (isCorrect === null or undefined)
      const hasUnevaluatedAnswers = result.answers?.some(
        answer => answer.isCorrect === null || answer.isCorrect === undefined
      );

      let calculatedPercentage = result.correctPercentage;

      // If any answer is unevaluated, treat entire result as not yet evaluated
      if (hasUnevaluatedAnswers) {
        console.log("Has unevaluated answers, treating correctPercentage as null");
        calculatedPercentage = null;
      } else if (calculatedPercentage === null && result.answers && result.answers.length > 0) {
        console.log("Calculating percentage from answers...");
        calculatedPercentage = calculatePercentageFromAnswers(result.answers);
        console.log("Newly calculated percentage:", calculatedPercentage);
      }

      const correctPercentageText = calculatedPercentage !== null
        ? calculatedPercentage + "%"
        : (roletype.toLowerCase() === 'student'
          ? 'Evaluating'
          : result.submissionStatus === "saved"
            ? 'Not Submitted'
            : 'Evaluate');

      const passFailText = calculatedPercentage === null
        ? (roletype.toLowerCase() === 'student' && result.submissionStatus === "saved"
          ? 'Not Submitted'
          : 'Evaluating')
        : result.assessment?.averagePassPercentage <= calculatedPercentage
          ? "Pass"
          : "Fail";

      console.log("Final correctPercentage:", calculatedPercentage);
      console.log("Percentage Text:", correctPercentageText);
      console.log("Pass/Fail Text:", passFailText);

      return {
        ...result,
        correctPercentage: calculatedPercentage,
        correctPercentageText,
        passFailText
      };
    });
  };

  const fetchAndPrepareResults = async () => {
    const roletype = localStorage.getItem("roletype");
    const authorid = localStorage.getItem("authorid");
    const organizationid = localStorage.getItem("organizationid");

    console.log("\n=== FETCHING RESULTS ===");
    console.log("Role:", roletype);
    console.log("Author ID:", authorid);
    console.log("Org ID:", organizationid);

    try {
      const response = await get('assessmentreports');
      console.log("\n=== RAW ASSESSMENT REPORTS ===");
      console.log("Total reports:", response.response?.length);
      console.log("First report sample:", response.response?.[0]);

      const orgAdmins = response.response.filter(result => {
        const isStudent = roletype.toLowerCase() === 'student';
        const isOrgAdmin = roletype.toLowerCase() === 'organizationadmin';
        const isTeacher = roletype.toLowerCase() === 'teacher';

        return (
          (isStudent && result.organization?.id === organizationid && result.user?.id === authorid) ||
          (!isStudent && result.organization?.id === organizationid &&
            (result.assessment?.updatedBy === authorid || (!result.assessment?.updatedBy && result.assessment?.createdBy === authorid))) ||
          (isOrgAdmin && result.organization?.id === organizationid) ||
          (isTeacher && result.organization?.id === organizationid)
        );
      });

      console.log("Filtered reports:", orgAdmins.length);

      const responsequiz = await get('assessmentquiz/');
      const assessments = responsequiz?.response;

      for (const orgAdmin of orgAdmins) {
        const assessmentId = orgAdmin.assessment?.id;
        if (assessmentId) {
          const item = assessments.find(item => item.id === assessmentId);
          if (item) {
            const instructorName = item.updatedBy
              ? `${item.updatedBy?.firstname} ${item.updatedBy?.lastname}`
              : item.createdBy
                ? `${item.createdBy?.firstname} ${item.createdBy?.lastname}`
                : "N/A";
            orgAdmin.createdInstructor = `${instructorName} (${item.updatedBy?.email || item.createdBy?.email || 'N/A'})`;
          }
        }

        if (orgAdmin.answers && orgAdmin.answers.length > 0) {
          console.log("\n=== CHECKING ANSWERS ===");
          console.log("Report ID:", orgAdmin.id);
          console.log("Total answers:", orgAdmin.answers.length);
          console.log("Sample answer structure:", orgAdmin.answers[0]);
          console.log("All isCorrect values:", orgAdmin.answers.map(a => a.isCorrect));
        }
      }

      const sortedResults = orgAdmins.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      const preparedResults = prepareResults(sortedResults);

      console.log("\n=== FINAL PREPARED RESULTS ===");
      console.log("Total prepared results:", preparedResults.length);
      console.log("Sample prepared result:", preparedResults[0]);
      
      setResults(preparedResults);
      setFilteredResults(preparedResults);

    } catch (error) {
      console.error('Error fetching Results:', error);
    }
  };

  const filterResults = (query) => {
    const queryLowerCase = query.toLowerCase();
    const filteredOrgAdmins = results.filter(OrgAdmin => {
      const courseTitle = typeof OrgAdmin?.assessment?.course?.course_title === 'string' ? OrgAdmin?.assessment?.course?.course_title.toLowerCase() : '';
      const assessmentTitle = typeof OrgAdmin?.assessment?.title === 'string' ? OrgAdmin?.assessment?.title.toLowerCase() : '';
      const correctPercentageText = typeof OrgAdmin?.correctPercentageText === 'string' ? OrgAdmin.correctPercentageText.toLowerCase() : '';
      const passFailText = typeof OrgAdmin?.passFailText === 'string' ? OrgAdmin.passFailText.toLowerCase() : '';
      const difficultyLevel = typeof OrgAdmin?.assessment?.difficultyLevel === 'string' ? OrgAdmin.assessment.difficultyLevel.toLowerCase() : '';
      const fullName = `${OrgAdmin?.user?.firstname || ''} ${OrgAdmin?.user?.lastname || ''} ${OrgAdmin?.user?.email || ''}`.trim().toLowerCase();
      const instructorName = typeof OrgAdmin?.createdInstructor === 'string' ? OrgAdmin.createdInstructor.toLowerCase() : '';
      const formattedTime = format(new Date(OrgAdmin.updatedAt), 'MMM d, yyyy h:mm a').toLowerCase();

      return (
        courseTitle.includes(queryLowerCase) ||
        assessmentTitle.includes(queryLowerCase) ||
        correctPercentageText.includes(queryLowerCase) ||
        passFailText.includes(queryLowerCase) ||
        difficultyLevel.includes(queryLowerCase) ||
        fullName.includes(queryLowerCase) ||
        instructorName.includes(queryLowerCase) ||
        formattedTime.includes(queryLowerCase)
      );
    });
    setFilteredResults(filteredOrgAdmins);
    setCurrentPage(1);
  };

  const indexOfLastOrgAdmin = currentPage * resultsPerPage;
  const indexOfFirstOrgAdmin = indexOfLastOrgAdmin - resultsPerPage;
  const currentOrgAdmins = filteredResults.slice(indexOfFirstOrgAdmin, indexOfLastOrgAdmin);

  async function handleDelete(Id) {
    try {
      console.log("Deleting report:", Id);
      await del(`assessmentreports/${Id}`);
      fetchAndPrepareResults();
    } catch (error) {
      console.error('Error deleting result:', error);
    }
  }

  const handleEvaluate = (OrgAdmin) => {
    console.log("=== EVALUATE CLICKED ===");
    console.log("OrgAdmin data:", OrgAdmin);
    setCurrentOrgAdmin(OrgAdmin);
    setShowEditModal(true);
    setShowViewModal(false);
  };

  const handleView = (OrgAdmin) => {
    console.log("=== VIEW CLICKED ===");
    console.log("OrgAdmin data:", OrgAdmin);
    setCurrentOrgAdmin(OrgAdmin);
    setShowViewModal(true);
    setShowEditModal(false);
  };

  const retake = (OrgAdmin) => {
    console.log("=== RETAKE CLICKED ===");
    console.log("OrgAdmin data:", OrgAdmin);
    if (OrgAdmin?.slotId === null || OrgAdmin?.slotId === undefined) {
      window.location.href = './quiz?id=' + OrgAdmin?.assessment?.id + "&retake=retake";
    } else {
      window.location.href = "/assessment?id=" + OrgAdmin?.assessment?.id + "&quiz=" + OrgAdmin?.slotId + "&retake=retake";
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
  };

  const updateOrgAdmin = async (id, updatedData) => {
    try {
      console.log("=== UPDATING ORG ADMIN ===");
      console.log("ID:", id);
      console.log("Updated Data:", updatedData);
      
      let finalData = { ...updatedData };
      
      if (updatedData.answers && updatedData.answers.length > 0) {
        const calculatedPercentage = calculatePercentageFromAnswers(updatedData.answers);
        finalData.correctPercentage = calculatedPercentage;
        console.log("Setting correctPercentage to:", calculatedPercentage);
      }

      const updatedFormData = {
        ...finalData,
        updatedBy: localStorage.getItem("authorid")
      };

      console.log("Final form data being sent:", updatedFormData);
      await put(`assessmentreports/${id}`, updatedFormData);
      
      console.log("Update successful, refreshing results...");
      fetchAndPrepareResults();
      handleCloseEditModal();
    } catch (error) {
      console.error('Error updating OrgAdmin:', error);
    }
  };

  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredResults.length / resultsPerPage);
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
    if (currentPage < Math.ceil(filteredResults.length / resultsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleRowsPerPageChange = (e) => {
    setResultsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <DashboardContent pageTitle="Results">
      <Row>
        <Col md={4} className="form-group my-5">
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
          <Form.Control as="select" value={resultsPerPage} onChange={handleRowsPerPageChange}>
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
              <th onClick={() => requestSort('assessment?.course?.course_title')} style={{ cursor: 'pointer' }}>
                Course {sortConfig.key === 'assessment?.course?.course_title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('assessment?.title')} style={{ cursor: 'pointer' }}>
                Assessment {sortConfig.key === 'assessment?.title' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              {roletype.toLowerCase() !== 'student' && (
                <th onClick={() => requestSort('user.firstname')} style={{ cursor: 'pointer' }}>
                  Student {sortConfig.key === 'user.firstname' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
              )}
              <th onClick={() => requestSort('createdInstructor')} style={{ cursor: 'pointer' }}>
                Instructor {sortConfig.key === 'createdInstructor' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('assessment?.type')} style={{ cursor: 'pointer' }}>
                Type {sortConfig.key === 'assessment?.type' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('correctPercentage')} style={{ cursor: 'pointer' }}>
                Percentage {sortConfig.key === 'correctPercentage' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('passFail')} style={{ cursor: 'pointer' }}>
                Pass/Fail {sortConfig.key === 'passFail' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('assessment?.difficultyLevel')} style={{ cursor: 'pointer' }}>
                Difficulty Level {sortConfig.key === 'assessment?.difficultyLevel' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => requestSort('updatedAt')} style={{ cursor: 'pointer' }}>
                Time {sortConfig.key === 'updatedAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody id="requestedusers">
            {currentOrgAdmins.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center">No results found</td>
              </tr>
            ) : (
              currentOrgAdmins.map((OrgAdmin, index) => {
                console.log(`\n=== RENDERING ROW ${index} ===`);
                console.log("Submission Status:", OrgAdmin?.submissionStatus);
                console.log("Correct Percentage:", OrgAdmin?.correctPercentage);
                console.log("Role Type:", roletype);
                console.log("Should show edit button:", (roletype.toLowerCase() === 'organizationadmin' || roletype.toLowerCase() === 'teacher'));
                
                return (
                  <tr key={index}>
                    <td>{OrgAdmin?.assessment?.course?.course_title || ""}</td>
                    <td>{OrgAdmin?.assessment?.title || ""}</td>
                    {roletype.toLowerCase() !== 'student' && (
                      <td>
                        {OrgAdmin?.user?.firstname} {OrgAdmin?.user?.lastname} ({OrgAdmin?.user?.email})
                      </td>
                    )}
                    <td>{OrgAdmin?.createdInstructor}</td>
                    <td>{OrgAdmin?.assessment?.type}</td>
                    <td>
                      {OrgAdmin?.correctPercentage !== null
                        ? OrgAdmin?.correctPercentage + "%"
                        : (roletype.toLowerCase() === 'student'
                          ? <span style={{ color: 'red' }}>Evaluating</span>
                          : OrgAdmin?.submissionStatus === "saved"
                            ? 'Not Submitted'
                            : <>
                              <span>Evaluate </span>
                              <i onClick={() => handleEvaluate(OrgAdmin)} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer' }}></i>
                            </>
                        )}
                    </td>
                    <td>
                      {OrgAdmin?.correctPercentage === null
                        ? (OrgAdmin?.submissionStatus === "saved"
                          ? 'Not Submitted'
                          : <span style={{ color: 'orange' }}>Evaluating</span>)
                        : OrgAdmin?.assessment?.averagePassPercentage <= OrgAdmin?.correctPercentage
                          ? "Pass"
                          : (OrgAdmin?.assessment?.type === "practice") ? "N/A" : "Fail"
                      }
                    </td>
                    <td>{OrgAdmin?.assessment?.difficultyLevel || ''}</td>
                    <td>{format(new Date(OrgAdmin?.updatedAt), 'MMM d, yyyy h:mm a')}</td>
                    <td>
                      {OrgAdmin?.submissionStatus === "submitted" && (
                        <i onClick={() => handleView(OrgAdmin)} className='fa fa-eye' style={{ paddingRight: '10px', cursor: 'pointer' }} title="View Results"></i>
                      )}
                      {roletype.toLowerCase() === 'student' && OrgAdmin?.submissionStatus === "submitted" && (OrgAdmin?.assessment?.type !== "practice") && (
                        <i onClick={() => retake(OrgAdmin)} className='fa fa-rotate-right' style={{ paddingRight: '10px', cursor: 'pointer' }} title="Retake Quiz"></i>
                      )}
                      {(roletype.toLowerCase() === 'organizationadmin' || roletype.toLowerCase() === 'teacher') && OrgAdmin?.submissionStatus === "submitted" && (
                        <i onClick={() => handleEvaluate(OrgAdmin)} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer', color: 'blue' }} title="Edit/Evaluate"></i>
                      )}
                      <i onClick={() => handleDelete(OrgAdmin?.id)} className="fa-regular fa-trash-can" style={{ cursor: 'pointer' }} title="Delete"></i>
                    </td>
                  </tr>
                );
              })
            )}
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
          className={`btn plain-btn ${currentPage === Math.ceil(filteredResults.length / resultsPerPage) ? 'disabled' : ''}`}
          onClick={handleNext}
          disabled={currentPage === Math.ceil(filteredResults.length / resultsPerPage)}
        >
          Next
        </Button>
      </nav>

      <Evaluate
        show={showEditModal}
        handleClose={handleCloseEditModal}
        OrgAdmin={currentOrgAdmin}
        updateOrgAdmin={updateOrgAdmin}
      />
      <ViewResultModal
        show={showViewModal}
        handleClose={handleCloseViewModal}
        OrgAdmin={currentOrgAdmin}
      />
    </DashboardContent>
  );
}

export default Results;
