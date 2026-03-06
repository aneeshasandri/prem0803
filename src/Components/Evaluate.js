import DOMPurify from 'dompurify';
import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { get } from './rest';

function Evaluate({ show, handleClose, OrgAdmin, updateOrgAdmin }) {
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (OrgAdmin) {
      initAnswers();
    }
  }, [OrgAdmin]);

  const initAnswers = async () => {
    setLoading(true);
    try {
      // Only fillInTheBlanks shown in modal for manual evaluation
      const fillInTheBlanksAnswers = (OrgAdmin.answers || []).filter(
        answer => answer.questionType === 'fillInTheBlanks'
      );

      // ✅ Fetch questionMarks from API for old questions that don't have it saved
      const needsFetch = (OrgAdmin.answers || []).some(
        a => !a.questionMarks && a.questionId
      );

      let questionMarksMap = {};

      if (needsFetch) {
        try {
          const assessmentId = OrgAdmin.assessment?.id;
          if (assessmentId) {
            const res = await get(`assessment?assessmentQuiz=${assessmentId}`);
            const questions = res?.response || [];
            questions.forEach(q => {
              if (q.id && q.questionMarks) {
                questionMarksMap[q.id] = q.questionMarks;
              }
            });
          }
        } catch (err) {
          console.error('Could not fetch question marks:', err);
        }
      }

      // Initialize only fillInTheBlanks for UI — but resolve questionMarks for all
      const initialized = fillInTheBlanksAnswers.map(answer => {
        const resolvedMarks = answer.questionMarks
          || questionMarksMap[answer.questionId]
          || null;
        return {
          ...answer,
          questionMarks: resolvedMarks,
          marksAwarded: (answer.marksAwarded !== undefined && answer.marksAwarded !== null)
            ? answer.marksAwarded
            : '',
          feedback: answer.feedback || '', 
        };
      });

      setAnswers(initialized);

      // ✅ Also store resolved questionMarksMap so handleSubmit can use it for ALL answers
      // (MCQ + chooseTheCorrectAnswer also need questionMarks for calculation)
      window.__evaluateQuestionMarksMap = questionMarksMap;

    } catch (err) {
      console.error('Error initializing answers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (index, field, value) => {
    const updatedAnswers = answers.map((answer, i) => {
      if (i === index) {
        if (field === 'isCorrect') {
          return {
            ...answer,
            isCorrect: value,
            marksAwarded: value === false ? 0 : '',
          };
        }
        if (field === 'marksAwarded') {
          if (value === '' || value === null) {
            return { ...answer, marksAwarded: '' };
          }
          const numVal = Number(value);
          const maxMarks = Number(answer.questionMarks) || 0;
          const awarded = maxMarks > 0 ? Math.min(numVal, maxMarks) : numVal;
          return { ...answer, marksAwarded: awarded };
        }
        if (field === 'feedback') {
        return { ...answer, feedback: value };
      }
      }
      return answer;
    });
    setAnswers(updatedAnswers);
  };

  /*
   * PERCENTAGE CALCULATION — ALL question types
   *
   * multipleChoice / chooseTheCorrectAnswer:
   *   → Backend already set isCorrect: true/false automatically
   *   → If isCorrect === true → full questionMarks awarded
   *   → If isCorrect === false → 0
   *
   * fillInTheBlanks:
   *   → Teacher manually sets isCorrect + marksAwarded
   *   → Use marksAwarded entered by teacher
   *
   * Formula:
   *   totalMarks  = sum of questionMarks for ALL answers
   *   scoredMarks = MCQ/Choose: questionMarks if correct | fillInBlanks: marksAwarded
   *   % = scoredMarks / totalMarks * 100
   *
   * Fallback (no questionMarks anywhere):
   *   count-based: correct / total * 100
   */
  const calculateCorrectPercentage = (allAnswers) => {
    const questionMarksMap = window.__evaluateQuestionMarksMap || {};

    // Resolve questionMarks for every answer (use saved or fetched from API)
    const resolvedAnswers = allAnswers.map(ans => ({
      ...ans,
      questionMarks: ans.questionMarks || questionMarksMap[ans.questionId] || null,
    }));

    const totalMarks = resolvedAnswers.reduce(
      (sum, ans) => sum + (Number(ans.questionMarks) || 0), 0
    );

    if (totalMarks > 0) {
      // ✅ MARKS-BASED: works for ALL question types
      const scoredMarks = resolvedAnswers.reduce((sum, ans) => {
        if (ans.questionType === 'fillInTheBlanks') {
          // Teacher entered marksAwarded manually
          return sum + (Number(ans.marksAwarded) || 0);
        } else {
          // multipleChoice / chooseTheCorrectAnswer
          // Backend already set isCorrect → give full questionMarks if correct
          return sum + (ans.isCorrect === true ? (Number(ans.questionMarks) || 0) : 0);
        }
      }, 0);

      return Math.round((scoredMarks / totalMarks) * 100);
    }

    // ✅ COUNT-BASED fallback (old questions with no questionMarks at all)
    const total = resolvedAnswers.length;
    const correct = resolvedAnswers.filter(a => a.isCorrect === true).length;
    return total > 0 ? Math.round((correct / total) * 100) : 0;
  };

  const handleSubmit = () => {
    const unevaluated = answers.filter(
      a => a.isCorrect === null || a.isCorrect === undefined
    );
    if (unevaluated.length > 0) {
      alert('Please mark all answers as Correct or Incorrect before saving.');
      return;
    }

    const missingMarks = answers.filter(
      a =>
        a.isCorrect === true &&
        Number(a.questionMarks) > 0 &&
        (a.marksAwarded === '' || a.marksAwarded === undefined || a.marksAwarded === null)
    );
    if (missingMarks.length > 0) {
      alert('Please enter Marks Awarded for all correct answers.');
      return;
    }

    const questionMarksMap = window.__evaluateQuestionMarksMap || {};

    
    const updatedAnswers = OrgAdmin.answers.map(answer => {
      
      const resolvedMarks = answer.questionMarks
        || questionMarksMap[answer.questionId]
        || null;

      const updatedFillAnswer = answers.find(a => a.questionId === answer.questionId);

      if (updatedFillAnswer) {
      
        return {
          ...answer,
          isCorrect: updatedFillAnswer.isCorrect,
          marksAwarded: updatedFillAnswer.marksAwarded,
          questionMarks: resolvedMarks, 
          feedback: updatedFillAnswer.feedback || '', 
        };
      } else {
       
        return {
          ...answer,
          questionMarks: resolvedMarks, 
        };
      }
    });

   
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
        <Modal.Title>Evaluate Fill in the Blanks</Modal.Title>
        <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
          <i className='fa fa-close'></i>
        </Button>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <p className="text-center my-4">Loading questions...</p>
        ) : (
          <Form>
            {answers.map((answer, index) => (
              <Form.Group controlId={`answer-${index}`} key={index}>

                <Form.Label className='d-flex mt-4 align-items-start'>
                  {index + 1}. &nbsp;
                  <span dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(answer.questionTitle) }} />
                  <span style={{ marginLeft: '10px', color: '#888', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    (Max Marks: {answer.questionMarks || 'N/A'})
                  </span>
                </Form.Label>

                <p>
                  Given Answer:{' '}
                  <span dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(answer.selectedOption) }} />
                </p>

                <div>
                  <label className="form-check-label">
                    <input
                      type="radio"
                      name={`answer-${index}`}
                      checked={answer.isCorrect === true}
                      onChange={() => handleAnswerChange(index, 'isCorrect', true)}
                      className="form-check-input me-4"
                    />
                    Correct
                  </label>
                  <label className="form-check-label ms-4">
                    <input
                      type="radio"
                      name={`answer-${index}`}
                      checked={answer.isCorrect === false}
                      onChange={() => handleAnswerChange(index, 'isCorrect', false)}
                      className="form-check-input me-4"
                    />
                    Incorrect
                  </label>
                </div>

                {answer.isCorrect === true && (
                  <div className="mt-2">
                    <Form.Label>
                      Marks Awarded{' '}
                      {answer.questionMarks
                        ? <span style={{ color: 'red', fontSize: '12px' }}>(Max: {answer.questionMarks})</span>
                        : <span style={{ color: '#888', fontSize: '12px' }}>(No max — enter marks manually)</span>
                      }
                    </Form.Label>
                    <Form.Control
                      type="number"
                      style={{ width: '160px' }}
                      min="0"
                      max={answer.questionMarks || undefined}
                      value={answer.marksAwarded}
                      placeholder={answer.questionMarks ? `0 - ${answer.questionMarks}` : 'Enter marks'}
                      onChange={(e) => handleAnswerChange(index, 'marksAwarded', e.target.value)}
                    />
                    {answer.questionMarks && Number(answer.marksAwarded) > Number(answer.questionMarks) && (
                      <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>
                        Cannot exceed {answer.questionMarks} marks!
                      </p>
                    )}
                  </div>
                )}

                {answer.isCorrect === false && (
                  <p style={{ color: '#888', fontSize: '13px', marginTop: '6px' }}>
                    Marks Awarded: 0 (auto)
                  </p>
                )}
                <div className="mt-2">
                  <Form.Label>Feedback <span style={{ color: '#888', fontSize: '12px' }}>(optional)</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={answer.feedback || ''}
                    placeholder="Enter feedback for student..."
                    onChange={(e) => handleAnswerChange(index, 'feedback', e.target.value)}
                  />
                </div>

              </Form.Group>
            ))}
          </Form>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} className='plain-btn py-3'>
          Close
        </Button>
        <Button onClick={handleSubmit} disabled={loading} className='secondary-btn'>
          Save Changes
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default Evaluate;