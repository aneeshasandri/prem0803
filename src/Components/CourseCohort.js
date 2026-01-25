import React, { useState, useEffect } from "react";
import { del, get, post, put } from "./rest";
import DashboardContent from "./DashboardContent";
import { Button, Card, Col, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import { useLocation, useParams } from "react-router-dom";
import MultiSelectField from "./MultiSelectField";

function CourseCohort() {
  const [id, setId] = useState(null);
  const location = useLocation();

  const [courseCalendar, setCourseCalendar] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedCourseCalendarId, setSelectedCourseCalendarId] = useState("");
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState("");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    
    if (id) {
      fetchStudentsId(id);
      setSelectedStudents(id);
      fetchEnrolledCourses(id);
    } else {
      fetchStudents();
    }
  }, [location.search]);

  // Fetch course calendar data with filtering for expired courses
  useEffect(() => {
    const fetchCoursesData = async () => {
      try {
        const calendarResponse = await get("coursecalendar");
        const coursesResponse = await get("course");
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Get active courses from calendar that aren't expired
        const activeCourses = calendarResponse.response
          .filter(cour => {
            if (!cour.organization || cour.organization?.id !== organizationid) {
              return false;
            }
            
            if (cour.status !== true) {
              return false;
            }
            
            // Check if course is not expired
            const endDate = new Date(cour.end_date);
            endDate.setHours(0, 0, 0, 0);
            
            return endDate >= today;
          })
          .map(cour => {
            const startDate = cour.start_date;
            const endDate = cour.end_date;
            const dateLabel = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
            return {
              value: cour.course.id,
              label: `${cour.course.course_title} (${dateLabel})`,
              courseCalendarId: cour.id,
              courseId: cour.course.id
            };
          });
        
        // Get course IDs that are already in the calendar
        const courseIdsInCalendar = calendarResponse.response
          .filter(cour => cour.organization?.id === organizationid)
          .map(cour => cour.course.id);
        
        // Get courses that are NOT in the calendar yet
        const coursesNotInCalendar = coursesResponse.response
          .filter(course => 
            !courseIdsInCalendar.includes(course.id) &&
            course.organization?.id === organizationid &&
            course.status === true
          )
          .map(course => ({
            value: course.id,
            label: `${course.course_title} (Not Scheduled)`,
            courseCalendarId: null,
            courseId: course.id
          }));
        
        // Combine both lists
        const allAvailableCourses = [...activeCourses, ...coursesNotInCalendar]
          .sort((a, b) => a.label.localeCompare(b.label));
        
        setCourseCalendar(allAvailableCourses);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };
    
    fetchCoursesData();
  }, [organizationid]);

  const fetchStudents = async () => {
    try {
      const response = await get("users");
      const studentsData = response.response.filter(emp => 
        emp.role && emp.role.roletype === "Student" && 
        emp.organization && 
        emp.organization?.id === organizationid
      );
  
      const responseEnrollments = await get("usercourseenrollment");
      const enrolledStudentIds = responseEnrollments.response
        .filter(enrollment => {
          const isCourseMatch = enrollment.course && enrollment.course.id === selectedCourse;
          const isOrgMatch = enrollment.organization && enrollment.organization?.id === organizationid;
          return isCourseMatch && isOrgMatch;
        })
        .map(enrollment => enrollment.user?.id);
  
      const options = studentsData
        .filter(stu => !enrolledStudentIds.includes(stu.id))
        .map(stu => ({
          value: stu.id,
          label: `${stu.firstname} ${stu.lastname} (${stu.email})`
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
  
      setStudents(options);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };
  
  const handleCourseSelect = (selectedValue) => {
    // Find the selected course object to get both course ID and calendar ID
    const selectedCourseObj = courseCalendar.find(course => course.value === selectedValue);
    
    if (selectedCourseObj) {
      setSelectedCourse(selectedCourseObj.courseId);
      setSelectedCourseCalendarId(selectedCourseObj.courseCalendarId);
    }
    
    fetchStudents();
  };
  
  const fetchStudentsId = async (idfromparam) => {
    try {
      const response = await get("users");
      const responseusers = await get("usercourseenrollment");
  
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
  
  const fetchEnrolledCourses = async (studentId) => {
    try {
      const response = await get("usercourseenrollment");
      const enrolled = response.response.filter(
        enrollment => 
          enrollment.user?.id === studentId &&
          enrollment.organization?.id === organizationid
      );
      setEnrolledCourses(enrolled);
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
    }
  };

  const handleDeleteStudent = async (enrollmentId) => {
    try {
      const response = await del(`usercourseenrollment/${enrollmentId}`);
      
      if (response.statusCode === 200) {
        toast.success('Removed successfully', {
          onClose: () => {                
            window.location.reload();
          } 
        });
      } else {
        throw new Error("Failed to remove student");
      }
    } catch (error) {
      console.error("Error removing student:", error);
      toast.error('Error removing student');
    }
  };
  
  const handleStudentSelect = (selectedOptions) => {
    setSelectedStudents(selectedOptions.map(option => option.value));
  };

  // Updated submit function with proper course enrollment
  const handleCohortSubmit = async () => {
    try {
      if (!selectedCourse) {
        toast.error('Please select a course');
        return;
      }

      if (!selectedStudents || selectedStudents.length === 0) {
        toast.error('Please select at least one student');
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (let studentId of selectedStudents) {
        try {
          const enrolledStudent = await get(`users/${studentId}`);
          const studentData = enrolledStudent.response;
    
          const enrollmentData = {
            name: studentData.firstname,
            user: studentId,
            course: selectedCourse,
            organization: organizationid,
            courseCalendar: selectedCourseCalendarId,
            createdBy: authorid,
            assignedBy: authorid
          };

          const postResponse = await post('UserCourseEnrollment', enrollmentData);
          
          if (postResponse.statusCode === 201) {
            successCount++;
          } else {
            failCount++;
            console.error(`Failed to add student ${studentData.firstname}`);
          }
        } catch (error) {
          failCount++;
          console.error(`Error enrolling student ${studentId}:`, error);
        }
      }

      if (successCount > 0) {
        toast.success(`${successCount} student(s) added successfully`, {
          onClose: () => window.location.reload(),
        });
      }
      
      if (failCount > 0) {
        toast.error(`Failed to add ${failCount} student(s)`);
      }
      
    } catch (error) {
      console.error('Error handling cohort submission:', error);
      toast.error('Error handling cohort submission');
    }
  };
  
  return (
    <DashboardContent pageTitle="Course Cohort">
      <div className="card dashboard-card-ten mb-5">
        <div className="card-body">
          <div className="heading-layout1">
            <div className="item-title">
              <h3>Assign Students To Course</h3>
            </div>
          </div>
          <Row>
            <Col md={6}>
              <div className="form-group">
                <label>Select Course:</label>
                <SelectField
                  id="course"
                  options={courseCalendar}
                  placeholder="Select Course"
                  onChange={handleCourseSelect}
                  value={selectedCourse}
                />
              </div>
            </Col>
            
            <Col md={6}>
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
            
          <button 
            onClick={handleCohortSubmit} 
            className="my-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
          >
            Assign Student
          </button>
        </div>
      </div>
      
      {id && enrolledCourses.length > 0 && (
        <div>
          <h4 className="mb-3">Enrolled Courses</h4>
          {enrolledCourses.map((enrollment, i) => (
            <Card key={i} className="mb-3">
              <Card.Body>
                <strong>Course:</strong> {enrollment.course?.course_title || 'N/A'}
                <br />
                <strong>Student:</strong> {enrollment.user?.firstname} {enrollment.user?.lastname}
                <Row>
                  <Col>
                    <Button 
                      onClick={() => handleDeleteStudent(enrollment.id)} 
                      className='mt-3 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                    >
                      Remove from Course
                    </Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
       
      <ToastContainer />
    </DashboardContent>
  );
}

export default CourseCohort;