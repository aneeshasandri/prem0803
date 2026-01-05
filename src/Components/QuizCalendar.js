import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import DashboardContent from './DashboardContent';
import { Button, Card, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { del, get, post } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import moment from 'moment';
import MultiSelectField from './MultiSelectField';
import QuillEditor from './QuillEditor';

const QuizCalendar = () => {
  const [events, setEvents] = useState([]);
  const [content, setContent] = useState(null);
  const [showContent, setShowContent] = useState(false);
  
  const [assessmentData, setAssessmentData] = useState({
    start_date: '',
    end_date: '',
    assessmentQuiz: '',
    students: [],
    message: '',
    slots: []
  });

  const [optionsAssessments, setOptionsAssessment] = useState([]);
  const [optionsStudents, setOptionsStudents] = useState([]);
  
  useEffect(() => {
    fetchQuizCalendar();
    fetchAssessmentOptions();
    fetchStudentOptions();
  }, []);
  
  const fetchQuizCalendar = async () => {
    try {
      const response = await get('quizcalendar');
      const timeslotsResponse = await get('/quizcalendartimeslot');
      const timeslots = timeslotsResponse.response;
      const organizationid = localStorage.getItem("organizationid");

      const formattedEvents = response.response
        .filter(org => org.organization && org.organization?.id === organizationid)
        .map(item => ({
          id: item._id,
          title: `${item.assessmentQuiz.title}`,
          start: new Date(item.start_date),
          end: new Date(item.end_date),
          isPast: new Date(item.end_date) < new Date(),
          slots: timeslots
            .filter(slot => slot.quiz_calendar && slot.quiz_calendar?.id === item._id)
            .map(slot => ({
              id: slot._id,
              subscribed_students: slot.subscribed_students.map(student => ({
                value: student.id,
                label: student.firstname + ' ' + student.lastname + ' (' + student.email + ')'
              }))
            }))
        }));

      // Sort events by start date (most recent first)
      formattedEvents.sort((a, b) => b.start - a.start);

      setEvents(formattedEvents);
    } catch (error) {
      console.error('Error fetching Quiz Calendar:', error);
    }
  };

  const organizationid = localStorage.getItem("organizationid");

  const fetchAssessmentOptions = async () => {
    try {
      const response = await get('assessmentQuiz');
      
      const options = response.response
        .filter(assessment => assessment.organization && assessment.organization === organizationid)
        .map(assessment => ({
          value: assessment.id,
          label: assessment.title
        }));
      setOptionsAssessment(options);
    } catch (error) {
      console.error('Error fetching Assessments options:', error);
    }
  };

  const fetchStudentOptions = async () => {
    try {
      const response = await get('users');
      const options = response.response
        .filter(student => student.role.roletype === "Student" && student.organization && student.organization?.id === organizationid)
        .map(student => ({
          value: student.id,
          label: student.firstname + ' ' + student.lastname + ' (' + student.email + ')'
        }));
      setOptionsStudents(options);
    } catch (error) {
      console.error('Error fetching Students options:', error);
    }
  };

  const handleChangeAssessments = (selectedOptionAssessments) => {
    setAssessmentData(prevState => ({
      ...prevState,
      assessmentQuiz: selectedOptionAssessments
    }));
  };

  const handleChangeStudents = (selectedOptionStudents) => {
    setAssessmentData(prevState => ({
      ...prevState,
      students: selectedOptionStudents
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const organizationid = localStorage.getItem("organizationid");
      const authorid = localStorage.getItem("authorid");

      const slots = assessmentData.students.length > 0 ? [
        {
          subscribed_students: assessmentData.students.map(student => student.value)
        }
      ] : [];

      const quizCalendarData = {
        start_date: assessmentData.start_date,
        end_date: assessmentData.end_date,
        assessmentQuiz: assessmentData.assessmentQuiz,
        organization: organizationid,
        created_user: authorid,
        slots: slots,
        createdBy: authorid
      };

      const quizCalendarResponse = await post('quizcalendar', quizCalendarData);
      const quiz_calendar = quizCalendarResponse.response.quizCalendar._id;
      
      if (slots.length > 0) {
        const slotsData = slots.map(slot => ({
          ...slot,
          quiz_calendar: quiz_calendar,
          created_user: authorid,
          createdBy: authorid
        }));
    
        try {
          const slotsResponseData = await post('QuizCalendartimeslot/bulk-insert', slotsData);
          const quizslotIds = slotsResponseData.response.ids;
  
          for (let i = 0; i < assessmentData.students.length; i++) {
            const student = assessmentData.students[i];
            const studentId = student.value;
            const quizslotid = quizslotIds[i % quizslotIds.length];
  
            const notificationData = {
              createduser: authorid,
              user: studentId,
              organization: organizationid,
              link: `/assessment?id=${assessmentData.assessmentQuiz}&quiz=${quizslotid}`,
              message: assessmentData.message,
              type: "quizcalendar",
              createdBy: authorid, 
            };
  
            await post('notifications', notificationData);
          }
        } catch (error) {
          console.error('Error processing slots bulk insert:', error);
        }
      }
  
      toast.success('Submitted successfully and sent notifications to Students.', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        onClose: () => {
          window.location.reload();
        }
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Error submitting quiz calendar', {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleDateChange = (field, date) => {
    setAssessmentData({ ...assessmentData, [field]: date });
  };

  const onClickDay = (date) => {
    const eventsOnClickedDate = events.filter(event =>
      moment(date).isBetween(moment(event.start).startOf('day'), moment(event.end).endOf('day'), null, '[]')
    );
    
    const content = eventsOnClickedDate.map(event => {
      const formattedStart = moment(event.start).format('MMMM Do YYYY');
      const formattedEnd = moment(event.end).format('MMMM Do YYYY');
      const displayDate = formattedStart === formattedEnd ? formattedStart : `${formattedStart} - ${formattedEnd}`;

      return (
        <Card key={event.id} className="mt-3" style={{ borderLeft: event.isPast ? '4px solid #6c757d' : '4px solid #ffc107' }}>
          <Card.Body>
            <Card.Title>
              <h5>
                Assessment: {event.title}
                {event.isPast && <span className="badge bg-secondary ms-2">Past</span>}
              </h5>
            </Card.Title>
            <Card.Text>
              <p>Date(s): {displayDate}</p>
            </Card.Text>
            {event.slots.map((slot, index) => (
              <Card.Text key={`${event.id}-${index}`}>
                <p><strong>Students:</strong></p>
                <ul>
                  {slot.subscribed_students.map(student => (
                    <li key={student.value}>{student.label}</li>
                  ))}
                </ul>
              </Card.Text>
            ))}
            <Row>
              <Col>
                <Button 
                  onClick={() => handleDeleteCalendar(event.id)} 
                  className='mt-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                >
                  Delete Assessment From Calendar
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      );
    });

    setShowContent(true);
    setContent(content);
  };

  const hideContent = () => {
    setShowContent(false);
  };

  async function handleDeleteCalendar(id) {
    try {
      await del(`quizcalendar/${id}`);
      toast.success('Quiz deleted successfully', {
        position: "top-right",
        autoClose: 3000,
      });
      fetchQuizCalendar();
    } catch (error) {
      console.error('Error deleting quiz:', error);
      toast.error('Error deleting quiz', {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }

  const handleEditorChange = (name, content) => {
    setAssessmentData((prevState) => ({
      ...prevState,
      [name]: content,
    }));
  };

  return (
    <DashboardContent pageTitle="Quiz Calendar">
      <div className="card dashboard-card-ten">
        <div className="card-body">
          <Form onSubmit={handleSubmit} className="my-5">
            <Row>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                <Form.Label>Start Date:</Form.Label>
                <Form.Control 
                  type="date" 
                  name="start_date" 
                  className="form-control" 
                  value={assessmentData.start_date} 
                  onChange={(e) => handleDateChange('start_date', e.target.value)} 
                  required
                />
              </Col>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                <Form.Label>End Date:</Form.Label>
                <Form.Control 
                  type="date" 
                  name="end_date" 
                  className="form-control" 
                  value={assessmentData.end_date} 
                  onChange={(e) => handleDateChange('end_date', e.target.value)} 
                  min={assessmentData.start_date} 
                  required
                />
              </Col>
            </Row>
            <Row>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                <Form.Label>Assessments:</Form.Label>
                <SelectField 
                  options={optionsAssessments} 
                  placeholder="Select Assessments" 
                  onChange={handleChangeAssessments} 
                  isSearchable 
                  required
                />
              </Col>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                <Form.Label>Students:</Form.Label>
                <MultiSelectField
                  options={optionsStudents}
                  value={assessmentData.students}
                  placeholder="Select Students"
                  onChange={handleChangeStudents}
                  isMulti
                  required
                />
              </Col>
            </Row>
            <Row>
              <Col md={8} xl={8} lg={8} xs={12} className="form-group">
                <Form.Label>Message or Note Students:</Form.Label>
                <QuillEditor 
                  name="message"
                  value={assessmentData.message}
                  onChange={(content) => handleEditorChange("message", content)} 
                  required
                />
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Button 
                      type="submit" 
                      className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                    >
                      Submit
                    </Button>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Form>

          <Calendar
            tileContent={({ date, view }) => {
              if (view === 'month') {
                const eventsOnDate = events.filter(event => {
                  const isInRange = moment(date).isBetween(event.start, event.end, null, '[]');
                  const isStartDate = moment(date).isSame(event.start, 'day');
                  const isEndDate = moment(date).isSame(event.end, 'day');
                  return isInRange || isStartDate || isEndDate;
                });

                const uniqueAssessments = [...new Set(eventsOnDate.map(event => event.title))];

                return uniqueAssessments.length > 0 && (
                  <div className="course-container">
                    {uniqueAssessments.map((assessment, index) => {
                      const isPast = eventsOnDate.find(e => e.title === assessment)?.isPast;
                      return (
                        <div 
                          key={index} 
                          className="course-box"
                          style={{
                            opacity: isPast ? 0.6 : 1,
                            backgroundColor: isPast ? '#6c757d' : '#ffc107'
                          }}
                        >
                          <span className="assessment-name">{assessment}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              }
            }}
            onClickDay={onClickDay}
            onClickOutside={hideContent}
            onActiveStartDateChange={hideContent}
            onViewChange={hideContent}
          />
          
          {showContent && <div className="my-5">{content}</div>}

          {/* All Quizzes in Calendar - Table View */}
          <div className="my-5">
            <h3>All Quizzes in Calendar</h3>
            {events.length === 0 ? (
              <p>No quizzes added to the calendar yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table display data-table text-nowrap">
                  <thead>
                    <tr>
                      <th>Quiz Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Students</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(event => (
                      <tr key={event.id} style={{ opacity: event.isPast ? 0.7 : 1 }}>
                        <td>{event.title}</td>
                        <td>{moment(event.start).format('MMMM Do YYYY')}</td>
                        <td>{moment(event.end).format('MMMM Do YYYY')}</td>
                        <td>
                          {event.slots.map((slot, index) => (
                            <div key={index}>
                              {slot.subscribed_students.length > 0 ? (
                                <ul style={{ paddingLeft: '20px', margin: 0 }}>
                                  {slot.subscribed_students.map(student => (
                                    <li key={student.value}>{student.label}</li>
                                  ))}
                                </ul>
                              ) : (
                                <span>No students</span>
                              )}
                            </div>
                          ))}
                        </td>
                        <td>
                          {event.isPast ? (
                            <span className="badge bg-secondary">Past</span>
                          ) : (
                            <span className="badge bg-success">Active</span>
                          )}
                        </td>
                        <td>
                          <Button 
                            onClick={() => handleDeleteCalendar(event.id)} 
                            className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                            size="sm"
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      <ToastContainer />
    </DashboardContent>
  );
};

export default QuizCalendar;