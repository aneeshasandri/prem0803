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
      const response = await get(`assessmentreports/${orgAdminId}`);
      setCurrentOrgAdmin(response.response);
      setShowViewModal(true);
    } catch (error) {
      console.error('Error fetching OrgAdmin:', error);
    }
  };

  useEffect(() => {
    fetchAndPrepareResults();
  }, []);

  // ✅ UPDATED: marks-based percentage calculation
  const calculatePercentageFromAnswers = (answers) => {
    if (!answers || answers.length === 0) return null;

    const totalMarks = answers.reduce((sum, ans) => sum + (Number(ans.questionMarks) || 0), 0);

    // If no questionMarks defined on any answer, fall back to old count-based logic
    if (totalMarks === 0) {
      const totalQuestions = answers.length;
      const correctAnswers = answers.filter(answer => answer.isCorrect === true).length;
      return totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    }

    const scoredMarks = answers.reduce((sum, ans) => {
      if (ans.questionType === 'fillInTheBlanks') {
        // fillInTheBlanks → use marksAwarded entered by teacher
        return sum + (Number(ans.marksAwarded) || 0);
      } else {
        // MCQ / chooseTheCorrectAnswer → full marks if correct, 0 if wrong
        return sum + (ans.isCorrect === true ? (Number(ans.questionMarks) || 0) : 0);
      }
    }, 0);

    return Math.round((scoredMarks / totalMarks) * 100);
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
        const sortingOrder = { "Not Submitted": 1, "Pass": 2, "Fail": 3, "Evaluating": 4 };
        const aSortValue = sortingOrder[getPassFailValue(a)];
        const bSortValue = sortingOrder[getPassFailValue(b)];
        if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
        if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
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
        if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
        if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
        return 0;
      }

      if (key === "assessment?.title") {
        const aValue = getValue(a, 'assessment.title');
        const bValue = getValue(b, 'assessment.title');
        const aSortValue = aValue ? aValue.toString().toLowerCase() : '';
        const bSortValue = bValue ? bValue.toString().toLowerCase() : '';
        if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
        if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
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
        if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
        if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
        return 0;
      }

      const aValue = getValue(a, key);
      const bValue = getValue(b, key);
      const evaluateSortingValue = (value) => {
        if (value == null || value === "Evaluating" || value === "N/A") return Number.MAX_SAFE_INTEGER;
        return typeof value === 'number' ? value : value.toString().toLowerCase();
      };
      const aSortValue = evaluateSortingValue(aValue);
      const bSortValue = evaluateSortingValue(bValue);
      if (aSortValue < bSortValue) return direction === 'asc' ? -1 : 1;
      if (aSortValue > bSortValue) return direction === 'asc' ? 1 : -1;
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
    return results.map((result) => {
      const hasUnevaluatedAnswers = result.answers?.some(
        answer => answer.isCorrect === null || answer.isCorrect === undefined
      );

      let calculatedPercentage = result.correctPercentage;

      if (hasUnevaluatedAnswers) {
        calculatedPercentage = null;
      } else if (calculatedPercentage === null && result.answers && result.answers.length > 0) {
        // ✅ Now uses marks-based calculation
        calculatedPercentage = calculatePercentageFromAnswers(result.answers);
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

    try {
      const response = await get('assessmentreports');

      const orgAdmins = response.response.filter(result => {
        const isStudent = roletype.toLowerCase() === 'student';
        const isOrgAdmin = roletype.toLowerCase() === 'organizationadmin';
        const isTeacher = roletype.toLowerCase() === 'teacher';

        if (isStudent) {
          return result.organization?.id === organizationid && result.user?.id === authorid;
        }

        if (isTeacher || isOrgAdmin) {
          return result.organization?.id === organizationid;
        }

        return result.organization?.id === organizationid &&
          (result.assessment?.updatedBy === authorid ||
            (!result.assessment?.updatedBy && result.assessment?.createdBy === authorid));
      });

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
      }

      const sortedResults = orgAdmins.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      const preparedResults = prepareResults(sortedResults);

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
      await del(`assessmentreports/${Id}`);
      fetchAndPrepareResults();
    } catch (error) {
      console.error('Error deleting result:', error);
    }
  }

  const handleEvaluate = (OrgAdmin) => {
    setCurrentOrgAdmin(OrgAdmin);
    setShowEditModal(true);
    setShowViewModal(false);
  };

  const handleView = (OrgAdmin) => {
    setCurrentOrgAdmin(OrgAdmin);
    setShowViewModal(true);
    setShowEditModal(false);
  };

  const retake = (OrgAdmin) => {
    if (OrgAdmin?.slotId === null || OrgAdmin?.slotId === undefined) {
      window.location.href = './quiz?id=' + OrgAdmin?.assessment?.id + "&retake=retake";
    } else {
      window.location.href = "/assessment?id=" + OrgAdmin?.assessment?.id + "&quiz=" + OrgAdmin?.slotId + "&retake=retake";
    }
  };

  const handleCloseEditModal = () => setShowEditModal(false);
  const handleCloseViewModal = () => setShowViewModal(false);

  const updateOrgAdmin = async (id, updatedData) => {
    try {
      let finalData = { ...updatedData };
      // ✅ UPDATED: use marks-based percentage — Evaluate.jsx already calculates
      // and passes correctPercentage in updatedData, so no recalculation needed here
      const updatedFormData = {
        ...finalData,
        updatedBy: localStorage.getItem("authorid")
      };
      await put(`assessmentreports/${id}`, updatedFormData);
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

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < Math.ceil(filteredResults.length / resultsPerPage)) setCurrentPage(currentPage + 1);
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
              currentOrgAdmins.map((OrgAdmin, index) => (
                <tr key={index}>
                  <td>{OrgAdmin?.assessment?.course?.course_title || ""}</td>
                  <td>{OrgAdmin?.assessment?.title || ""}</td>
                  {roletype.toLowerCase() !== 'student' && (
                    <td>{OrgAdmin?.user?.firstname} {OrgAdmin?.user?.lastname} ({OrgAdmin?.user?.email})</td>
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
                    {roletype.toLowerCase() === 'student' && OrgAdmin?.submissionStatus === "submitted" && OrgAdmin?.assessment?.type !== "practice" && (
                      <i onClick={() => retake(OrgAdmin)} className='fa fa-rotate-right' style={{ paddingRight: '10px', cursor: 'pointer' }} title="Retake Quiz"></i>
                    )}
                    {(roletype.toLowerCase() === 'organizationadmin' || roletype.toLowerCase() === 'teacher') && OrgAdmin?.submissionStatus === "submitted" && (
                      <i onClick={() => handleEvaluate(OrgAdmin)} className='fa fa-edit' style={{ paddingRight: '10px', cursor: 'pointer', color: 'blue' }} title="Edit/Evaluate"></i>
                    )}
                    <i onClick={() => handleDelete(OrgAdmin?.id)} className="fa-regular fa-trash-can" style={{ cursor: 'pointer' }} title="Delete"></i>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      <nav className='d-flex justify-content-end my-5 align-items-center'>
        <Button className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`} onClick={handlePrevious} disabled={currentPage === 1}>
          Previous
        </Button>
        <ul className="pagination">
          {getPageNumbers().map((pageNumber, index) => (
            <li key={index} className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}>
              {pageNumber === '...' ? (
                <span className="page-link">...</span>
              ) : (
                <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
              )}
            </li>
          ))}
        </ul>
        <Button className={`btn plain-btn ${currentPage === Math.ceil(filteredResults.length / resultsPerPage) ? 'disabled' : ''}`} onClick={handleNext} disabled={currentPage === Math.ceil(filteredResults.length / resultsPerPage)}>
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