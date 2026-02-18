
import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Card, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import { del, get, put } from './rest';
import { toast, ToastContainer } from 'react-toastify';
import DOMPurify from 'dompurify';
import { Link } from 'react-router-dom';
import CreateQuiz from './CreateQuiz';
import moment from 'moment';

function Assessments() {
  const [assessments, setAssessments] = useState([]);
  const [filteredAssessments, setFilteredAssessments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [assessmentsPerPage, setAssessmentsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [show, setShow] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  
  // Edit functionality states
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [editedQuestion, setEditedQuestion] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");
  const role = localStorage.getItem("roletype")?.toLowerCase();

  // Utility function to filter active quizzes based on calendar dates
  const filterActiveQuizzes = (quizzes, calendarData) => {
    const today = moment().startOf('day');
    
    return quizzes.filter(quiz => {
      // Find calendar entries for this quiz
      const quizCalendars = calendarData.filter(cal => 
        cal.assessmentQuiz?.id === quiz.id || cal.assessmentQuiz?._id === quiz.id
      );
      
      // If no calendar entry exists, show the quiz (not scheduled yet)
      if (quizCalendars.length === 0) {
        return true;
      }
      
      // Check if any calendar entry is active
      return quizCalendars.some(cal => {
        const startDate = moment(cal.start_date).startOf('day');
        const endDate = moment(cal.end_date).endOf('day');
        return today.isSameOrAfter(startDate) && today.isSameOrBefore(endDate);
      });
    });
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  
    const sortedData = [...filteredAssessments].sort((a, b) => {
      if (key === 'course.course_title||type') {
        const valueA = a?.course?.course_title || a?.type || '';
        const valueB = b?.course?.course_title || b?.type || '';
        
        const lowerA = valueA.toString().toLowerCase();
        const lowerB = valueB.toString().toLowerCase();
  
        if (lowerA < lowerB) return direction === 'asc' ? -1 : 1;
        if (lowerA > lowerB) return direction === 'asc' ? 1 : -1;
        return 0;
      }
  
      const valueA = a[key] || '';
      const valueB = b[key] || '';
  
      const lowerA = valueA.toString().toLowerCase();
      const lowerB = valueB.toString().toLowerCase();
  
      if (lowerA < lowerB) return direction === 'asc' ? -1 : 1;
      if (lowerA > lowerB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  
    setFilteredAssessments(sortedData);
  };
  
  useEffect(() => {  
    fetchAssessments();
  }, []);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await get(`assessment`);
        const filteredAssessments = response.response.filter(
          ass => ass?.assessmentQuiz?.id === quizId
        );
        setQuizQuestions(filteredAssessments);
      } catch (error) {
        console.error("Error fetching questions:", error);
        toast.error("Failed to fetch questions");
      }
    };

    if (show) {
      fetchQuestions();
    }
  }, [show, quizId]);

  const fetchAssessments = async () => {
    try {
      // Fetch both assessments and calendar data
      const assessmentsResponse = await get('assessmentquiz');
      const calendarResponse = await get('quizcalendar');
      
      let qundata = [];
      
      if (role === 'superadmin') {
        qundata = assessmentsResponse.response.filter(
          qun => qun.role?.roletype === 'superadmin'
        ); 
      } else if (role === 'organizationadmin') {
        // OA can see both: quizzes in their organization AND quizzes without organization (Super Admin quizzes)
        qundata = assessmentsResponse.response.filter(
          qun => (qun.organization && qun.organization === organizationid) || !qun.organization
        );
      } else {
        qundata = assessmentsResponse.response.filter(
          qun => qun.organization && 
          qun.organization === organizationid && 
          (qun.updatedBy?.id === authorid || (!qun.updatedBy && qun.createdBy?.id === authorid))
        );
      }
      
      // Filter to show only active quizzes based on calendar dates
      const activeQuizzes = filterActiveQuizzes(qundata, calendarResponse.response);
      
      // Sort by creation date
      activeQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      const finalQuizzes = role === "student"
  ? activeQuizzes.filter(q => q.isPublished === true)
  : activeQuizzes;

setAssessments(finalQuizzes); 
setFilteredAssessments(finalQuizzes);
      
      console.log("Total quizzes:", qundata.length);
      console.log("Active quizzes:", activeQuizzes.length);
    } catch (error) {
      console.error('Error fetching Assessments:', error);
      toast.error('Failed to fetch assessments');
    }
  };

  const handleChange = (e) => {
    setSearchQuery(e.target.value);
    filterAssessments(e.target.value);
  };

  const filterAssessments = (query) => {
    const filteredQuizs = assessments.filter(quiz => 
      (quiz?.title && quiz?.title.toLowerCase().includes(query.toLowerCase())) ||
      (quiz?.type && quiz?.type.toLowerCase().includes(query.toLowerCase())) ||
      (quiz?.course && quiz?.course.course_title.toLowerCase().includes(query.toLowerCase())) 
    );
    
    setFilteredAssessments(filteredQuizs);
    setCurrentPage(1);
  };
  
  const indexOfLastquiz = currentPage * assessmentsPerPage;
  const indexOfFirstquiz = indexOfLastquiz - assessmentsPerPage;
  const currentquizs = filteredAssessments.slice(indexOfFirstquiz, indexOfLastquiz);
  
  async function handleDelete(Id) {
    if (!window.confirm('Are you sure you want to delete this quiz?')) {
      return;
    }

    try {
      await del(`assessmentquiz/${Id}`);
      fetchAssessments();
      toast.success("Quiz deleted successfully");
    } catch (error) {
      console.error('Error deleting Assessments:', error);
      toast.error("Failed to delete quiz");
    }
  }
  const handleTogglePublish = async (question) => {
  try {
    const updatedStatus = {
      isPublished: !question.isPublished,
      isDraft: question.isPublished,
      status: !question.isPublished,
    };
    await put(`assessment/${question._id}`, updatedStatus);
    setQuizQuestions(prev =>
      prev.map(q =>
        q._id === question._id ? { ...q, ...updatedStatus } : q
      )
    );
    toast.success(`Question ${!question.isPublished ? 'published' : 'moved to draft'} successfully`);
  } catch (error) {
    toast.error("Failed to update question status");
  }
};
  
  const getPageNumbers = () => {
    const totalPages = Math.ceil(filteredAssessments.length / assessmentsPerPage);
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
    if (currentPage < Math.ceil(filteredAssessments.length / assessmentsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleView = (id) => {
    setQuizId(id);
    setShow(true);
  };

  const handleClose = () => {
    setShow(false);
    setQuizQuestions([]);
    setEditingQuestionId(null);
    setEditedQuestion({});
  };

  const handleEditQuestion = (question) => {
    setEditingQuestionId(question._id);
    setEditedQuestion({
      question: question.question,
      answer1: question.answer1 || '',
      answer2: question.answer2 || '',
      answer3: question.answer3 || '',
      answer4: question.answer4 || '',
      answer5: question.answer5 || '',
      correctAnswer: question.correctAnswer || '',
      type: question.type
    });
  };

  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setEditedQuestion({});
  };

  const handleEditInputChange = (field, value) => {
    setEditedQuestion(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveQuestion = async (questionId) => {
    setIsSaving(true);
    try {
      await put(`assessment/${questionId}`, editedQuestion);
      
      setQuizQuestions(prevQuestions =>
        prevQuestions.map(q =>
          q._id === questionId ? { ...q, ...editedQuestion } : q
        )
      );
      
      setEditingQuestionId(null);
      setEditedQuestion({});
      toast.success("Question updated successfully");
    } catch (error) {
      console.error("Error updating question:", error);
      toast.error("Failed to update question");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm("Are you sure you want to delete this question?")) {
      try {
        await del(`assessment/${questionId}`);
        setQuizQuestions(prevQuestions =>
          prevQuestions.filter(q => q._id !== questionId)
        );
        toast.success("Question deleted successfully");
      } catch (error) {
        console.error("Error deleting question:", error);
        toast.error("Failed to delete question");
      }
    }
  };

  const renderQuestion = (question) => {
    const isEditing = editingQuestionId === question._id;

    return (
      <Card key={question?._id} className="p-3 mb-4">
        <Row>
          <Col md={12}>
            {isEditing ? (
              <div>
                <Form.Group className="mb-3">
                  <Form.Label><strong>Question:</strong></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={editedQuestion.question}
                    onChange={(e) => handleEditInputChange('question', e.target.value)}
                  />
                </Form.Group>

                {question?.type !== 'fillintheblanks' && (
                  <>
                    <Form.Group className="mb-2">
                      <Form.Label>Answer 1:</Form.Label>
                      <Form.Control
                        type="text"
                        value={editedQuestion.answer1}
                        onChange={(e) => handleEditInputChange('answer1', e.target.value)}
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label>Answer 2:</Form.Label>
                      <Form.Control
                        type="text"
                        value={editedQuestion.answer2}
                        onChange={(e) => handleEditInputChange('answer2', e.target.value)}
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label>Answer 3:</Form.Label>
                      <Form.Control
                        type="text"
                        value={editedQuestion.answer3}
                        onChange={(e) => handleEditInputChange('answer3', e.target.value)}
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label>Answer 4:</Form.Label>
                      <Form.Control
                        type="text"
                        value={editedQuestion.answer4}
                        onChange={(e) => handleEditInputChange('answer4', e.target.value)}
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label>Answer 5:</Form.Label>
                      <Form.Control
                        type="text"
                        value={editedQuestion.answer5}
                        onChange={(e) => handleEditInputChange('answer5', e.target.value)}
                      />
                    </Form.Group>
                  </>
                )}

                <div className="mt-3">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleSaveQuestion(question._id)}
                    disabled={isSaving}
                    className="me-2"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-2">
                  <strong>Question:</strong>
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(question?.question) }}></div>
                </div>
                
                {question?.type !== 'fillintheblanks' && (
                  <div className="d-flex flex-wrap">
                    {question?.answer1 && <div className="me-3 mb-2" dangerouslySetInnerHTML={{ __html: `<strong>a)</strong> ${DOMPurify.sanitize(question?.answer1)}` }}></div>}
                    {question?.answer2 && <div className="me-3 mb-2" dangerouslySetInnerHTML={{ __html: `<strong>b)</strong> ${DOMPurify.sanitize(question?.answer2)}` }}></div>}
                    {question?.answer3 && <div className="me-3 mb-2" dangerouslySetInnerHTML={{ __html: `<strong>c)</strong> ${DOMPurify.sanitize(question?.answer3)}` }}></div>}
                    {question?.answer4 && <div className="me-3 mb-2" dangerouslySetInnerHTML={{ __html: `<strong>d)</strong> ${DOMPurify.sanitize(question?.answer4)}` }}></div>}
                    {question?.answer5 && <div className="me-3 mb-2" dangerouslySetInnerHTML={{ __html: `<strong>e)</strong> ${DOMPurify.sanitize(question?.answer5)}` }}></div>}
                  </div>
                )}

                <div className="mt-3">
  {/* Status badge + toggle */}
  <span className={`badge me-2 ${question?.isPublished ? 'bg-success' : 'bg-warning text-dark'}`}>
    {question?.isPublished ? 'Published' : 'Draft'}
  </span>
  <Button
    variant={question?.isPublished ? "warning" : "success"}
    size="sm"
    className="me-2"
    onClick={() => handleTogglePublish(question)}
  >
    {question?.isPublished ? 'Move to Draft' : 'Publish'}
  </Button>

  <Button
    variant="primary"
    size="sm"
    onClick={() => handleEditQuestion(question)}
    className="me-2"
  >
    <i className="fa fa-edit me-1"></i> Edit
  </Button>
  <Button
    variant="danger"
    size="sm"
    onClick={() => handleDeleteQuestion(question._id)}
  >
    <i className="fa fa-trash me-1"></i> Delete
  </Button>
</div>
              </div>
            )}
          </Col>
        </Row>
      </Card>
    );
  };

  const handleShowQuizModal = () => {
    setShowQuizModal(true);
  };

  const handleCloseQuizModal = () => {
    setShowQuizModal(false);
  };

  const handleRowsPerPageChange = (e) => {
    setAssessmentsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <DashboardContent pageTitle="Quiz">
      <div>
        <Row className="mt-5">
          <Col md={4} className="form-group">
            <Form.Control 
              type="text" 
              name="name" 
              value={searchQuery} 
              onChange={handleChange} 
              placeholder="Search ..." 
              className="form-control" 
            />
          </Col>
          <Col md={{span: 3, offset: 5}} className='d-flex justify-content-end'>
            <Button 
              onClick={handleShowQuizModal} 
              className="btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
            >
              Create Quiz
            </Button>

            {showQuizModal && (
              <CreateQuiz onClose={handleCloseQuizModal} />
            )}
          </Col>
        </Row>

        <Row>
          <Col md={{span: 1, offset: 11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={assessmentsPerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>

        <div className="table-responsive mt-5" style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Table className="table display data-table" striped hover responsive>
            <thead>
              <tr>
                <th onClick={() => handleSort('course.course_title||type')} style={{ cursor: 'pointer' }}>
                  Course/Random
                  {(sortConfig.key === 'course.course_title||type') && (
                    <span>{sortConfig.direction === 'asc' ? ' ▲' : ' ▼'}</span>
                  )}
                </th>
                <th onClick={() => handleSort('title')} style={{ cursor: 'pointer' }}>
                  Title
                  {sortConfig.key === 'title' && (
                    <span>{sortConfig.direction === 'asc' ? ' ▲' : ' ▼'}</span>
                  )}
                </th>
                <th onClick={() => handleSort('type')} style={{ cursor: 'pointer' }}>
                  Type
                  {sortConfig.key === 'type' && (
                    <span>{sortConfig.direction === 'asc' ? ' ▲' : ' ▼'}</span>
                  )}
                </th>
                <th>Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="requestedAssessments">
              {currentquizs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No active quizzes found</td>
                </tr>
              ) : (
                currentquizs.map((quiz, index) => (
                  <tr key={index}>
                    <td>
                      {quiz?.course && quiz?.course.course_title 
                        ? quiz?.course.course_title 
                        : `${quiz?.type} ${quiz.type.toLowerCase() === "random" ? quiz?.assessmentQuizTitle ? "(" + quiz?.assessmentQuizTitle + ")" : "" : ''}`}
                    </td>
                    <td dangerouslySetInnerHTML={{ __html: quiz?.title }}></td>
                    <td>{quiz?.type || 'N/A'}</td>
                    <td>
                      {quiz?.type !== "Practice" && (
                        <Link to={`/quizview?quizid=${quiz?.id}`}>open quiz link</Link>
                      )}
                    </td>
                    <td>
                      {quiz?.type === "Practice" ? (
                        <i 
                          onClick={() => window.location = '/editpracticeassessments?id=' + quiz?.id} 
                          className='fa fa-edit' 
                          style={{ paddingRight: '10px', cursor: 'pointer' }}
                        />
                      ) : (
                        <i 
                          onClick={() => window.location = '/editassessments?id=' + quiz?.id} 
                          className='fa fa-edit' 
                          style={{ paddingRight: '10px', cursor: 'pointer' }}
                        />
                      )}
                      
                      <i 
                        onClick={() => handleDelete(quiz?.id)} 
                        className="fa-regular fa-trash-can" 
                        style={{ paddingRight: '10px', cursor: 'pointer' }}
                      />
                      
                      {quiz?.type === "Standard" && (
                        <i 
                          onClick={() => handleView(quiz?.id)} 
                          className="fa-regular fa-eye" 
                          style={{ cursor: 'pointer' }}
                        />
                      )}
                    </td>
                  </tr>
                ))
              )}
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
                  <button onClick={() => setCurrentPage(pageNumber)} className="page-link">
                    {pageNumber}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button
            className={`btn plain-btn ${currentPage === Math.ceil(filteredAssessments.length / assessmentsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredAssessments.length / assessmentsPerPage)}
          >
            Next
          </Button>
        </nav>

        {/* Modal for viewing and editing questions */}
        <Modal show={show} onHide={handleClose} size="lg">
          <Modal.Header className="d-flex justify-content-between">
            <Modal.Title>Quiz Questions</Modal.Title>
            <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
              <i className='fa fa-close'></i>
            </Button>
          </Modal.Header>
          <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {quizQuestions.length > 0 ? (
              quizQuestions.map((question) => renderQuestion(question))
            ) : (
              <p>No questions available for this quiz.</p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
      <ToastContainer />
    </DashboardContent>
  );
}

export default Assessments;