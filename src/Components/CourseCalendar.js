
import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import DashboardContent from './DashboardContent';
import { Button, Card, Col, Form, Row } from 'react-bootstrap';
import SelectField from './SelectField';
import { del, get, post } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import moment from 'moment';

const CourseCalendar = () => {
  const [events, setEvents] = useState([]);
  const [content, setContent] = useState(null);
  const [showContent, setShowContent] = useState(false);
  const userRole = localStorage.getItem("roletype")?.toLowerCase();
  const isStudent = userRole === 'student';
  
  useEffect(() => {
    fetchCourseCalendar();
  }, []);
  
  const fetchCourseCalendar = async () => {
    try {
      const response = await get('coursecalendar');
      let formattedEvents = [];
      const role = localStorage.getItem("roletype")?.toLowerCase();
      const organizationid = localStorage.getItem("organizationid");
      const authorid = localStorage.getItem("authorid");

      if (role === 'superadmin') {
        formattedEvents = response.response.map(item => {
          return {
            id: item._id,
            title: `${item.course.course_title}`,
            start: new Date(item.start_date),
            end: new Date(item.end_date),
            price: item.price,
            isPast: new Date(item.end_date) < new Date(),
            canEdit: true,
            slots: item.slots.map(slot => ({
              startTime: slot.startTime, 
              endTime: slot.endTime,     
            }))
          };
        });
      } else if (role === 'organizationadmin') {
        formattedEvents = response.response
          .filter(item => {
            const belongsToOrg = item.organization && item.organization?.id === organizationid;
            const noOrganization = !item.organization;
            return belongsToOrg || noOrganization;
          })
          .map(item => {
            const canEdit = !item.organization || (item.organization?.id === organizationid);
            
            return {
              id: item._id,
              title: `${item.course.course_title}`,
              start: new Date(item.start_date),
              end: new Date(item.end_date),
              price: item.price,
              isPast: new Date(item.end_date) < new Date(),
              canEdit: canEdit,
              slots: item.slots.map(slot => ({
                startTime: slot.startTime, 
                endTime: slot.endTime,     
              }))
            };
          });
      } else {
        formattedEvents = response.response
          .filter(item => {
            const belongsToOrg = item.organization && item.organization?.id === organizationid;
            const assignedToMe = !item.organization && 
              item.course.updatedBy?.id === authorid;
            
            return belongsToOrg || assignedToMe;
          })
          .map(item => {
            const isCreator = item.created_user === authorid;
            const isCreatedBy = item.createdBy?.id === authorid || item.createdBy === authorid;
            const isUpdatedBy = item.updatedBy?.id === authorid || item.updatedBy === authorid;
            
            const canEdit = isCreator || isCreatedBy || isUpdatedBy;
            
            return {
              id: item._id,
              title: `${item.course.course_title}`,
              start: new Date(item.start_date),
              end: new Date(item.end_date),
              price: item.price,
              isPast: new Date(item.end_date) < new Date(),
              canEdit: canEdit,
              slots: item.slots.map(slot => ({
                startTime: slot.startTime, 
                endTime: slot.endTime,     
              }))
            };
          });
      }
      
      formattedEvents.sort((a, b) => b.start - a.start);
      
      setEvents(formattedEvents);
    } catch (error) {
      console.error('Error fetching Course Calendar:', error);
    }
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
                Course: {event.title}
                {event.isPast && <span className="badge bg-secondary ms-2">Past</span>}
              </h5>
            </Card.Title>
            {event.slots.map((slot, index) => (
              <Card.Text key={`${event.id}-${slot.startTime}-${index}`}>
                <p>Date(s): {displayDate}</p>
                <p>Time Slot: {slot.startTime} - {slot.endTime}</p>
                {event.price && <p>Price: {event.price}</p>}
              </Card.Text>
            ))}
            {event.canEdit && (
              <Row>
                <Col>
                  <Button 
                    onClick={() => window.location='/editcoursecalendar?id=' + event.id} 
                    className='mt-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                  >
                    Edit
                  </Button>
                </Col>
                <Col>
                  <Button 
                    onClick={() => handleDeleteCalendar(event.id)} 
                    className='mt-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                  >
                    Delete Course From Calendar
                  </Button>
                </Col>
              </Row>
            )}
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
      await del(`coursecalendar/${id}`);
      toast.success('Course deleted successfully', {
        position: "top-right",
        autoClose: 3000,
      });
      fetchCourseCalendar();
    } catch (error) {
      console.error('Error deleting calendar entry:', error);
      toast.error('Error deleting course', {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }

  const [courseData, setCourseData] = useState({
    start_date: '',
    end_date: '',
    course: '',
    price: '',
    slots: [],
  });
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);

  useEffect(() => {
    fetchCourseOptions();
  }, []);
  
  const fetchCourseOptions = async () => {
    try {
      const response = await get('courses');
      const organizationid = localStorage.getItem("organizationid");
      const authorid = localStorage.getItem("authorid");
      const role = localStorage.getItem("roletype")?.toLowerCase();

      let options = [];

      if (role === 'superadmin') {
        options = response.response
          .filter(course => course?.status === true)
          .map(course => ({
            value: course.id,
            label: course.course_title
          }));
      } else if (role === 'organizationadmin') {   
        options = response.response
          .filter(course => {
            const belongsToOrg = course.organization === organizationid && course?.status === true;
            const noOrganization = !course.organization && course?.status === true;
            return belongsToOrg || noOrganization;
          })
          .map(course => ({
            value: course.id,
            label: course.course_title
          }));
      } else {
        options = response.response
          .filter(course => {
            const belongsToOrg = course.organization === organizationid && course?.status === true;
            const assignedToMe = !course.organization && 
              course?.status === true && 
              (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid));
            
            return belongsToOrg || assignedToMe;
          })
          .map(course => ({
            value: course.id,
            label: course.course_title
          }));
      }
      
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  
  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses);
    setCourseData(prevState => ({
      ...prevState,
      course: selectedOptionCourses
    }));
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData({ ...courseData, [name]: value });
  };

  const handleAddSlot = () => {
    const newSlot = {
      startTime: '09:00', 
      endTime: '10:00',   
    };
    setCourseData({ ...courseData, slots: [...courseData.slots, newSlot] });
  };

  const handleSlotChange = (index, e) => {
    const { name, value } = e.target;
    const updatedSlots = [...courseData.slots];
    updatedSlots[index] = { ...updatedSlots[index], [name]: value };
    setCourseData({ ...courseData, slots: updatedSlots });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const organizationid = localStorage.getItem("organizationid");
      const authorid = localStorage.getItem("authorid");
      const role = localStorage.getItem("roletype")?.toLowerCase();
      
      const submitData = {
        ...courseData,
        created_user: authorid
      };
      
      if (role !== 'superadmin') {
        submitData.organization = organizationid;
      }
      
      const calendarResponse = await post('coursecalendar', submitData);
      const course_calendar = calendarResponse.response.courseCalendar._id; 
  
      await Promise.all(courseData.slots.map(slot => {
        const slotData = {          
          start_time: slot.startTime,
          end_time: slot.endTime,
          course_calendar: course_calendar,
          created_user: authorid, 
          createdBy: authorid, 
        };
        return post('coursecalendartimeslot/bulk-insert', slotData);
      }));
  
      toast.success('Course added to calendar successfully', {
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
      toast.error('Error adding course to calendar', {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleDateChange = (field, date) => {
    setCourseData({ ...courseData, [field]: date });
  };

  return (
    <DashboardContent pageTitle="Course Calendar">
      <div className="card dashboard-card-ten">
        <div className="card-body">
          {!isStudent && (
  <Form onSubmit={handleSubmit} className="my-5">
    <Row>
      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
        <Form.Label>Start Date:</Form.Label>
        <Form.Control 
          type="date" 
          name="start_date" 
          className="form-control" 
          value={courseData.start_date} 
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
          value={courseData.end_date} 
          onChange={(e) => handleDateChange('end_date', e.target.value)} 
          min={courseData.start_date} 
          required
        />
      </Col>
    </Row>
    <Row>
      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
        <Form.Label>Course:</Form.Label>
        <SelectField 
          options={optionsCourses} 
          placeholder="Select Course" 
          onChange={handleChangeCourses} 
          required
        />
      </Col>
      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
        <Form.Label>Price:</Form.Label>
        <Form.Control 
          type="text" 
          name="price" 
          className="form-control" 
          value={courseData.price} 
          onChange={handleInputChange} 
          required
        />
      </Col>
    </Row>
    {courseData.slots.map((slot, index) => (
      <Row key={index}>
        <h5 className='mt-4'>Time Slot {index + 1}:</h5>
        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
          <Form.Label>Start Time:</Form.Label>
          <Form.Control 
            type="time" 
            name="startTime" 
            className="form-control" 
            value={slot.startTime} 
            onChange={(e) => handleSlotChange(index, e)} 
            required
          />            
        </Col>
        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
          <Form.Label>End Time:</Form.Label>
          <Form.Control 
            type="time" 
            name="endTime" 
            className="form-control" 
            value={slot.endTime} 
            onChange={(e) => handleSlotChange(index, e)} 
            required
          />            
        </Col>
      </Row>
    ))}
    <Row>
      <Col md={6}>
        <Row>
          <Col md={4} xl={4} lg={4} xs={12} className="form-group">
            <Button 
              type="button" 
              className="mt-5 plain-btn" 
              onClick={handleAddSlot}
            >
              Add Time Slot
            </Button>
          </Col>
        </Row>
        <Row>
          <Col md={4} xl={4} lg={4} xs={12} className="form-group">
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
)}
        
          <Calendar
            tileContent={({ date, view }) => {
              if (view === 'month') {
                const eventsOnDate = events.filter(event => {
                  const isInRange = moment(date).isBetween(event.start, event.end, null, '[]');
                  const isStartDate = moment(date).isSame(event.start, 'day');
                  const isEndDate = moment(date).isSame(event.end, 'day');
                  return isInRange || isStartDate || isEndDate;
                });

                const uniqueCourses = [...new Set(eventsOnDate.map(event => event.title))];

                return uniqueCourses.length > 0 && (
                  <div className="course-container">
                    {uniqueCourses.map((course, index) => {
                      const isPast = eventsOnDate.find(e => e.title === course)?.isPast;
                      return (
                        <div 
                          key={index} 
                          className="course-box"
                          style={{
                            opacity: isPast ? 0.6 : 1,
                            backgroundColor: isPast ? '#6c757d' : '#ffc107'
                          }}
                        >
                          <span className="course-name">{course}</span>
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
          
          <div className="my-5">
            <h3>All Courses in Calendar</h3>
            {events.length === 0 ? (
              <p>No courses added to the calendar yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table display data-table text-nowrap">
                  <thead>
                    <tr>
                      <th>Course Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Time Slots</th>
                      <th>Price</th>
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
                              {slot.startTime} - {slot.endTime}
                            </div>
                          ))}
                        </td>
                        <td>{event.price || 'N/A'}</td>
                        <td>
                          {event.isPast ? (
                            <span className="badge bg-secondary">Past</span>
                          ) : (
                            <span className="badge bg-success">Active</span>
                          )}
                        </td>
                        <td>
                          {event.canEdit ? (
                            <>
                              <Button 
                                onClick={() => window.location='/editcoursecalendar?id=' + event.id} 
                                className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark me-2'
                                size="sm"
                              >
                                Edit
                              </Button>
                              <Button 
                                onClick={() => handleDeleteCalendar(event.id)} 
                                className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                                size="sm"
                              >
                                Delete
                              </Button>
                            </>
                          ) : (
                            <span className="text-muted">View Only</span>
                          )}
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

export default CourseCalendar;