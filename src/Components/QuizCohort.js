import React, { useState, useEffect } from "react";
import { del, get, post } from "./rest";
import DashboardContent from "./DashboardContent";
import { Button, Card, Col, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import MultiSelectField from "./MultiSelectField";

function QuizCohort() {
  const [id, setId] = useState(null);
  const location = useLocation();

  const [quizCalendar, setQuizCalendar] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [selectedCalendarSlot, setSelectedCalendarSlot] = useState("");
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState("");
  const [quizEnrollments, setQuizEnrollments] = useState([]);
  const [calendarSlots, setCalendarSlots] = useState([]);
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");
  const userRole = localStorage.getItem("roletype");

  // Check if user has permission to manage cohorts
  const canManageCohort = userRole === "organizationadmin" || userRole === "Teacher";

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchQuizEnrollments();
    if (id) {
      fetchStudentsId(id);
      setSelectedStudents(id);
    } else {
      if (canManageCohort) {
        fetchStudents();
      }
    }
  }, [location.search]);

  // Fetch quiz calendar data (similar to course calendar)
  useEffect(() => {
    if (!canManageCohort) return;

    get("quizcalendar")
      .then((response) => {
        console.log("Quiz Calendar Response:", response.response);
        let options = [];
        
        if (userRole === 'organizationadmin') {
          options = response.response
            .filter(cal => {
              console.log("Calendar item:", cal);
              return cal.organization && 
                cal.organization === organizationid && 
                cal.status === true;
            })
            .map(cal => {
              const startDate = cal.start_date;
              const endDate = cal.end_date;
              const dateLabel = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
              const quizId = cal.assessmentQuiz?.id || cal.assessmentQuiz?._id || cal.assessmentQuiz;
              const quizTitle = cal.assessmentQuiz?.title || cal.quizTitle || 'Untitled Quiz';
              
              console.log("Mapped quiz:", { quizId, quizTitle, dateLabel });
              
              return {
                value: quizId,
                label: `${quizTitle} (${dateLabel})`,
                calendarId: cal._id || cal.id
              };
            });
        } else if (userRole === 'Teacher') {
          options = response.response
            .filter(cal => 
              cal.organization && 
              cal.organization === organizationid && 
              cal.status === true &&
              (cal.updatedBy?.id === authorid || (!cal.updatedBy && cal.createdBy?.id === authorid))
            )
            .map(cal => {
              const startDate = cal.start_date;
              const endDate = cal.end_date;
              const dateLabel = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
              const quizId = cal.assessmentQuiz?.id || cal.assessmentQuiz?._id || cal.assessmentQuiz;
              const quizTitle = cal.assessmentQuiz?.title || cal.quizTitle || 'Untitled Quiz';
              
              return {
                value: quizId,
                label: `${quizTitle} (${dateLabel})`,
                calendarId: cal._id || cal.id
              };
            });
        }
        
        console.log("Final quiz options:", options);
        setQuizCalendar(options);
      })
      .catch((error) =>
        console.error("Error fetching quiz calendar:", error)
      );
  }, [canManageCohort]);

  const fetchStudents = async () => {
    if (!canManageCohort) return;

    try {
      // Fetch all users
      const response = await get("users");
      const studentsData = response.response.filter(emp => 
        emp.role && emp.role.roletype === "Student" && 
        emp.organization && 
        emp.organization?.id === organizationid
      );
  
      // Fetch enrollments for the selected quiz
      const responseEnrollments = await get("userquizenrollment");
      const enrolledStudentIds = responseEnrollments.response
        .filter(enrollment => {
          const isQuizMatch = enrollment.quiz && enrollment.quiz.id === selectedQuiz;
          const isOrgMatch = enrollment.organization && enrollment.organization?.id === organizationid;
          return isQuizMatch && isOrgMatch;
        })
        .map(enrollment => enrollment.user?.id);
  
      console.log('Enrolled student IDs:', enrolledStudentIds);
      console.log('Students before filtering:', studentsData);
  
      // Filter out enrolled students
      const options = studentsData
        .filter(stu => {
          const isNotEnrolled = !enrolledStudentIds.includes(stu.id);
          console.log(`Student ${stu.id}: ${isNotEnrolled ? 'Not Enrolled' : 'Already Enrolled'}`);
          return isNotEnrolled;
        })
        .map(stu => ({
          value: stu.id,
          label: `${stu.firstname} ${stu.lastname} (${stu.email})`
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
  
      console.log('Final student options:', options);
      setStudents(options);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };
  
  // Handle quiz selection and fetch calendar slots
  const handleQuizSelect = (event) => {
    if (!canManageCohort) return;
    
    setSelectedQuiz(event);
    setSelectedCalendarSlot("");
    fetchCalendarSlots(event);
    fetchStudents();
  };
  
  const fetchStudentsId = async (idfromparam) => {
    try {
      const response = await get("users");
      const responseusers = await get("userquizenrollment");
  
      const studentsFromUsers = response.response.filter(
        (emp) => emp.role.roletype === "Student"
      );
      const studentsFromEnrollments = responseusers.response;
  
      const allStudents = [...studentsFromUsers, ...studentsFromEnrollments];
  
      const options = allStudents
        .filter(
          (stu) =>
            stu.organization &&
            stu.organization?.id === organizationid &&
            stu.id === idfromparam
        )
        .map((stu) => ({
          value: stu.id,
          label: stu.firstname + " " + stu.lastname,
          isSelected: stu.id === idfromparam,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
  
      setStudents(options);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };
  
  const fetchQuizEnrollments = async () => {
    try {
      const response = await get("userquizenrollment");
      
      if (userRole === 'organizationadmin') {
        setQuizEnrollments(response.response.filter(enroll => 
          enroll.organization && enroll.organization?.id === organizationid
        ));
      } else if (userRole === 'Teacher') {
        setQuizEnrollments(response.response.filter(enroll =>
          enroll.organization && enroll.organization?.id === organizationid &&
          (enroll.updatedBy?.id === authorid || (!enroll.updatedBy && enroll.createdBy?.id === authorid))
        ));
      } else {
        // For students, only show their own enrollments
        setQuizEnrollments(response.response.filter(enroll =>
          enroll.organization && enroll.organization?.id === organizationid &&
          enroll.user?.id === authorid
        ));
      }
    } catch (error) {
      console.error("Error fetching quiz enrollments:", error);
    }
  };

  // Fetch calendar slots for the selected quiz (similar to time slots in course)
  const fetchCalendarSlots = async (quizSelected) => {
    if (!canManageCohort) return;

    try {
      const response = await get("quizcalendar");
      
      const options = response.response
        .filter(slot => 
          (slot.assessmentQuiz?.id === quizSelected || slot.assessmentQuiz?._id === quizSelected) &&
          slot.status === true
        )
        .map(slot => ({
          value: slot._id,
          label: `${slot.start_date} - ${slot.end_date}`
        }));
  
      setCalendarSlots(options);
    } catch (error) {
      console.error("Error fetching calendar slots:", error);
    }
  };

  const handleCalendarSlotSelect = (selectedSlotValue) => {
    if (!canManageCohort) return;
    setSelectedCalendarSlot(selectedSlotValue);
  };

  const handleDeleteStudent = async (enrollmentId) => {
    if (!canManageCohort) {
      toast.error("You don't have permission to perform this action");
      return;
    }

    try {
      const response = await del(`userquizenrollment/${enrollmentId}`);
      
      if (response.statusCode === 200) {
        toast.success('Removed successfully', {
          onClose: () => {                
            window.location.reload();
          } 
        });
        fetchQuizEnrollments();
      } else {
        throw new Error("Failed to remove student");
      }
    } catch (error) {
      console.error("Error removing student:", error);
      toast.error("Error removing student");
    }
  };
  
  const handleStudentSelect = (selectedOptions) => {
    if (!canManageCohort) return;
    setSelectedStudents(selectedOptions.map(option => option.value));
  };

  const handleCohortSubmit = async () => {
    if (!canManageCohort) {
      toast.error("You don't have permission to perform this action");
      return;
    }

    try {
      if (!selectedQuiz) {
        toast.error("Please select a quiz");
        return;
      }

      if (!selectedStudents || selectedStudents.length === 0) {
        toast.error("Please select at least one student");
        return;
      }

      for (let studentId of selectedStudents) {
        const enrolledStudent = await get(`/users/${studentId}`);
        const studentData = enrolledStudent.response;

        const enrollmentData = {
          name: studentData.firstname,
          user: studentId,
          quiz: selectedQuiz,
          organization: studentData.organization?.id,
          quizCalendar: selectedCalendarSlot || null,
          createdBy: authorid
        };

        const postResponse = await post('/userquizenrollment', enrollmentData);
        if (postResponse.statusCode !== 201) {
          toast.error(`Failed to add student ${studentData.firstname} to quiz`);
        }
      }
  
      toast.success('All students added successfully', {
        onClose: () => window.location.reload(),
      });
      
      fetchQuizEnrollments();
      
    } catch (error) {
      console.error('Error handling cohort submission:', error);
      toast.error('Error handling cohort submission');
    }
  };
  
  // If user is a student, don't render anything
  if (!canManageCohort) {
    return null;
  }

  return (
    <DashboardContent pageTitle="Quiz Cohort">
      <div className="card dashboard-card-ten mb-5">
        <div className="card-body">
          <div className="heading-layout1">
            <div className="item-title">
              <h3>Assign Students To Quizzes</h3>
            </div>
          </div>
          <Row>
            <Col md={4}>
              <div className="form-group">
                <label>Select Quiz:</label>
                <SelectField
                  id="quiz"
                  options={quizCalendar}
                  placeholder="Select Quiz"
                  onChange={handleQuizSelect}
                  value={selectedQuiz}
                />
              </div>
            </Col>
            
            <Col md={4}>
              <div className="form-group">
                <label>Select Student:</label>
                <MultiSelectField
                  id="student"
                  options={students}
                  placeholder="Select Student"
                  onChange={handleStudentSelect}
                  value={selectedStudents}
                  selected={id}
                />
              </div>
            </Col>
          </Row>

          <Row>
            <Col md={4}>
              <div className="form-group">
                {selectedQuiz && calendarSlots.length > 0 && (
                  <div>
                    <label>Select Calendar Slot (Optional):</label>
                    <SelectField
                      id="calendarSlot"
                      options={calendarSlots}
                      placeholder="Select Calendar Slot"
                      onChange={handleCalendarSlotSelect}
                      value={selectedCalendarSlot}
                    />
                  </div>
                )}
              </div>
            </Col>
          </Row>
          
          <button 
            onClick={handleCohortSubmit} 
            className="my-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
          >
            Assign Student
          </button>
        </div>
      </div>
      
      {quizEnrollments
        .filter(enrollment => enrollment.user?.id === id)
        .map((enrollmentDetails, i, array) => (
          <div key={i}>
            <Card>
              <Card.Body>
                Quiz: {enrollmentDetails.quiz?.title}
                <br />
                Student: {enrollmentDetails.user?.firstname} {enrollmentDetails.user?.lastname}
                <br />
                Assigned Date: {new Date(enrollmentDetails.createdAt).toLocaleDateString()}
                {enrollmentDetails.quizCalendar && (
                  <>
                    <br />
                    Calendar Slot: {enrollmentDetails.quizCalendar}
                  </>
                )}
                <Row>
                  <Col>
                    <Button 
                      onClick={() => handleDeleteStudent(enrollmentDetails.id)} 
                      className='mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                    >
                      Delete
                    </Button>              
                  </Col>
                </Row>
              </Card.Body>
            </Card>
            {i < array.length - 1 && ','}
          </div>
        ))}             
       
      <ToastContainer />
    </DashboardContent>
  );
}

export default QuizCohort;