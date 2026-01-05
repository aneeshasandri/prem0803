import DOMPurify from 'dompurify';
import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

function Evaluate({ show, handleClose, OrgAdmin, updateOrgAdmin }) {
  const [answers, setAnswers] = useState([]);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (OrgAdmin) {
      const fillInTheBlanksAnswers = (OrgAdmin.answers || []).filter(
        answer => answer.questionType === 'fillInTheBlanks'
      );
      setAnswers(fillInTheBlanksAnswers);
    }
  }, [OrgAdmin]);

  const handleAnswerChange = (index, value) => {
    const updatedAnswers = answers.map((answer, i) => {
      if (i === index) {
        return { ...answer, isCorrect: value };
      }
      return answer;
    });
    setAnswers(updatedAnswers);
  };

  const calculateCorrectPercentage = (updatedAnswers) => {
    // Count correct answers for all answers (including updated ones)
    const totalAnswers = updatedAnswers.length;

    // Filter answers where isCorrect is true
    const totalCorrectAnswers = updatedAnswers.filter(answer => answer.isCorrect === true).length;

    // Calculate percentage
    return (totalCorrectAnswers / totalAnswers) * 100;
  };

  const handleSubmit = () => {
    // Merge the updated 'fillInTheBlanks' answers with the existing OrgAdmin answers
    const updatedAnswers = OrgAdmin.answers.map(answer => {
      const updatedAnswer = answers.find(a => a.questionId === answer.questionId);
      return updatedAnswer ? { ...answer, isCorrect: updatedAnswer.isCorrect } : answer;
    });

    // Calculate the correct percentage based on the updated answers
    const correctPercentage = calculateCorrectPercentage(updatedAnswers);

    const updatedData = {
      ...OrgAdmin,
      answers: updatedAnswers,
      correctPercentage,
    };

    updateOrgAdmin(OrgAdmin.id, updatedData);
    handleClose();
  };

  return (
    <Modal show={show} onHide={handleClose} className='evaluate'>
      <Modal.Header className="d-flex justify-content-between">
        <Modal.Title>Correct Fill in the Blanks Answers</Modal.Title>
        <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
            <i className='fa fa-close'></i>
          </Button>
      </Modal.Header>
      <Modal.Body>
        <Form>
          {answers.map((answer, index) => (
            <Form.Group controlId={`answer-${index}`} key={index}>
              <Form.Label className='d-flex mt-4'>
                {index + 1}. &nbsp;
                <span
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(answer.questionTitle),
                  }}
                ></span>
              </Form.Label>
              <div className=''>
                <p>Given Answer: <span
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(answer.selectedOption),
                  }}
                ></span> </p>

                <label className="form-check-label">
                  <input
                    type="radio"
                    name={`answer-${index}`}
                    checked={answer.isCorrect === true}
                    onChange={() => handleAnswerChange(index, true)}
                    className="form-check-input me-4"
                  />
                  Correct
                </label>

                <label className="form-check-label ms-4">
                  <input
                    type="radio"
                    name={`answer-${index}`}
                    checked={answer.isCorrect === false}
                    onChange={() => handleAnswerChange(index, false)}
                    className="form-check-input me-4"
                  />
                  Incorrect
                </label>
              </div>
            </Form.Group>
          ))}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} className='plain-btn py-3'>
          Close
        </Button>
        <Button onClick={handleSubmit} className='secondary-btn'>
          Save Changes
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default Evaluate;
