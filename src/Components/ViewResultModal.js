import React from 'react';
import { Modal, Button, Table, Spinner } from 'react-bootstrap';
import DOMPurify from 'dompurify';

function ViewResultModal({ show, handleClose, OrgAdmin }) {
  const [sortConfig, setSortConfig] = React.useState({ key: 'questionTitle', direction: 'asc' });

const sortAnswers = (answers) => {
  return answers.sort((a, b) => {
    const aValue = a[sortConfig.key]?.toLowerCase() || '';
    const bValue = b[sortConfig.key]?.toLowerCase() || '';
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });
};

const toggleSort = (key) => {
  setSortConfig((prevState) => ({
    key,
    direction: prevState.direction === 'asc' ? 'desc' : 'asc',
  }));
};

  if (!OrgAdmin) return null;

  const { answers } = OrgAdmin;
  const formatAndSanitize = (value) => {
    let formattedValue = '';

    if (Array.isArray(value)) {
      // If the value is an array, join with spaces
      formattedValue = value.join(', ');
    } else if (typeof value === 'string') {
      // If the value is a string, format it
      formattedValue = value;
    }

    return DOMPurify.sanitize(formattedValue);
  };
  const renderAnswers = () => {
    const sortedAnswers = sortAnswers(answers);

    return Object.keys(sortedAnswers).map((key) => {
      if (Array.isArray(answers[key])) {
        debugger
        // If answers[key] is an array, render each answer in the array
        return answers[key].map((ans, index) => (
          <tr key={`${key}_${index}`}>
            <td dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ans.questionTitle) }}></td>
            <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.selectedOption) }}></td>
            <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.correctAnswer) }}></td>
          
            <td>{ans.isCorrect === null ? 'Need to Evaluate' : (ans.isCorrect ? 'Correct' : 'Wrong')}</td>
            <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.explanation) }}></td>
          </tr>
        ));
      } else {
        // If answers[key] is an object, render the single answer
        const ans = answers[key];
        return (
          <tr key={key}>
            <td dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ans.questionTitle) }}></td>
            <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.selectedOption) }}></td>
            <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.correctAnswer) }}></td>
            <td style={{ backgroundColor: ans.isCorrect ? '#d4edda' : '#f8d7da' }}>
              {ans.isCorrect === null ? 'Need to Evaluate' : ans.isCorrect ? 'Correct' : 'Wrong'}
            </td>
          <td dangerouslySetInnerHTML={{ __html: formatAndSanitize(ans.explanation) }}></td>
          </tr>
        );
      }
    });
  };
  if (!answers || Object.keys(answers).length === 0) {
    return <p>No results available for this user.</p>;
  }
  if (!OrgAdmin) {
    return (
      <Modal show={show} onHide={handleClose} size="lg">
        <Modal.Body>
          <div className="text-center">
            <Spinner animation="border" role="status">
              <span className="sr-only">Loading...</span>
            </Spinner>
          </div>
        </Modal.Body>
      </Modal>
    );
  }
    
  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header className="d-flex justify-content-between">
        <Modal.Title>View Result</Modal.Title>
        <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
            <i className='fa fa-close'></i>
          </Button>
      </Modal.Header>
      <Modal.Body>
      <div className="table-responsive" style={{ maxWidth: '100%', overflowX: 'auto' }}>
      <Table className="table display data-table" striped hover responsive>
          <thead>
            <tr>
            <th onClick={() => toggleSort('questionTitle')}>
              Question {sortConfig.key === 'questionTitle' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </th>
              <th>Selected Answer</th>
              <th>Correct Answer</th>
              <th>
                Status
              </th>
              <th>Explanation</th>
            </tr>
          </thead>
          <tbody>
            {renderAnswers()}
          </tbody>
        </Table>
        </div>
        
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" className='secondary-btn' onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ViewResultModal;
