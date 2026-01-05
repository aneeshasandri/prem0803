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
  const [selectedSlot, setSelectedSlot] = useState("");
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState("");
  // const [paramStudent, setParamStudent] = useState("");
  const [timeSlots, setTimeSlots] = useState([]);
  // const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [courseCalendarTimeSlots, setCourseCalendarTimeSlots] = useState([]);
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchCourseCalendarTimeSlot();
    if (id) {
      debugger
      fetchStudentsId(id);
      setSelectedStudents(id);
    } else {
      fetchStudents();
    }
  }, [location.search]);
  // Fetch course calendar data
  useEffect(() => {
    get("coursecalendar")
      .then((response) => {
        let options ="";
        var authorid = localStorage.getItem("authorid");
      const role = localStorage.getItem("roletype");
      if (role === 'organizationadmin') { 
        debugger
         options = response.response.filter(cour => cour.organization && cour.organization?.id === organizationid && cour.status === true)
         .map(cour => {          
          const startDate = cour.start_date;
          const endDate = cour.end_date;
          const dateLabel = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
            return{
              value: cour.course.id,
              label: `${cour.course.course_title} (${dateLabel})`
            };
          });
        } else {
          options = response.response.filter(cour => cour.organization && cour.organization?.id === organizationid && cour.status === true
            && (cour.created_user === authorid || (!cour.updatedBy && cour.createdBy?.id === authorid))) 
          .map(cour => {          
            const startDate = cour.start_date;
            const endDate = cour.end_date;
            const dateLabel = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
              return{
                value: cour.course.id,
                label: `${cour.course.course_title} (${dateLabel})`
              };
            });
        }
          setCourseCalendar(options);
      })
      .catch((error) =>
        console.error("Error fetching course calendar:", error)
      );
  }, []);


  const fetchStudents = async () => {
    try {
      // Fetch all users
      const response = await get("users");
      const studentsData = response.response.filter(emp => 
        emp.role && emp.role.roletype === "Student" && 
        emp.organization && 
        emp.organization?.id === organizationid
      );
  
      // Fetch enrollments for the selected course
      const responseEnrollments = await get("usercourseenrollment");
      debugger
      const enrolledStudentIds = responseEnrollments.response
        .filter(enrollment => {
          // Check if enrollment matches the selected course and organization
          const isCourseMatch = enrollment.course && enrollment.course.id === selectedCourse;
          const isOrgMatch = enrollment.organization && enrollment.organization?.id === organizationid;
          
          return isCourseMatch && isOrgMatch;
        })
        .map(enrollment => enrollment.user?.id); // Safely access user.id
  
      console.log('Assigned student IDs:', enrolledStudentIds); // Debugging log
      console.log('Students before filtering:', studentsData); // Debugging log
  
      // Filter out enrolled students
      const options = studentsData
        .filter(stu => {
          // Check if student is not in the enrolledStudentIds array
          const isNotEnrolled = !enrolledStudentIds.includes(stu.id);
          console.log(`Student ${stu.id}: ${isNotEnrolled ? 'Not Assigned' : 'Already Assigned'}`); // Debugging log
          return isNotEnrolled;
        })
        .map(stu => ({
          value: stu.id,
          label: `${stu.firstname} ${stu.lastname} (${stu.email})`
        })).sort((a, b) => a.label.localeCompare(b.label));;
  
      console.log('Final student options:', options); // Debugging log
      setStudents(options);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };
  
  
  // Modify handleCourseSelect to fetch students based on selected course
  const handleCourseSelect = (event) => {
    setSelectedCourse(event);
    setSelectedSlot("");
    fetchTimeSlots(event);
    fetchStudents(); // Fetch students after selecting a course
  };
  
  const fetchStudentsId = async (idfromparam) => {
    debugger
    try {
      const response = await get("users");
      const responseusers = await get("usercourseenrollment");
  
      // Filter students from both responses
      const studentsFromUsers = response.response.filter(
        (emp) => emp.role.roletype === "Student"
      );
      const studentsFromEnrollments = responseusers.response;
      debugger
      // Combine both student datasets
      const allStudents = [...studentsFromUsers, ...studentsFromEnrollments];
  
      // Filter and map the combined students based on organization ID and idfromparam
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
        })).sort((a, b) => a.label.localeCompare(b.label));;
  
      setStudents(options);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };
  
  const fetchCourseCalendarTimeSlot = async () => {
    try {
        const response = await get("coursecalendartimeslot");
        const role = localStorage.getItem("roletype");
        if (role === 'organizationadmin') { 
        setCourseCalendarTimeSlots(response.response.filter(cal=>cal.course_calendar && cal.course_calendar.organization === organizationid));
        } else {
          setCourseCalendarTimeSlots(response.response.filter(cal=>
            (cal.updatedBy?.id === authorid || (!cal.updatedBy && cal.createdBy?.id === authorid))))
        }
    } catch (error) {
        console.error("Error fetching time slots:", error);
    }
};
  const fetchTimeSlots = async (courseselected) => {
    
    try {
      const response = await get("coursecalendartimeslot");
      
      const options = response.response.map(slot => {
        if (slot.course_calendar.course.id === courseselected) {
          return {
            value: slot._id,
            label: `${slot.start_time} - ${slot.end_time} (${slot.course_calendar.start_date} - ${slot.course_calendar.end_date})`
          };
        }
        return null; // or undefined
      }).filter(Boolean); 
  
      setTimeSlots(options);
    } catch (error) {
      console.error("Error fetching time slots:", error);
    }
  };
    
  // Handle course selection
  // const handleCourseSelect = (event) => {
    
  //   setSelectedCourse(event);
  //   setSelectedSlot("");
  //   fetchTimeSlots(event);

  // };

 // Handle time slot selection
const handleSlotSelect = (selectedSlotValue) => {
    // // Find the corresponding option object in the timeSlots array
    // const selectedOption = courseCalendar.find(option => option.label === selectedSlotValue);
  
    // // Extract the value (ID) from the selected option
    // const slotId = selectedOption ? selectedOption.value : null;
  
    setSelectedSlot(selectedSlotValue);
  };
  
  const handleDeleteStudent = async (slotId, studentIdToRemove) => {
    try {
      // Find the slot
      const slot = courseCalendarTimeSlots.find(slot => slot._id === slotId);  
      if (!slot) {
        throw new Error("Slot not found");
      }
  
      // Ensure both the studentIdToRemove and IDs in subscribed_students are strings
      const updatedSubscribedStudents = slot.subscribed_students.filter(id => id.id !== studentIdToRemove);
    
      // Send the updated list to the server
      const response = await put(`coursecalendartimeslot/${slotId}`, {
        subscribed_students: updatedSubscribedStudents
      });  
      // Check response status
      if (response.statusCode === 200) {
        toast.success('Removed successfully', {
          onClose: () => {                
            window.location.reload();
          } 
        });
  
        // Fetch updated time slot data
        fetchCourseCalendarTimeSlot();
      } else {
        throw new Error("Failed to remove student. Server responded with status: " + response.statusCode);
      }
    } catch (error) {
      console.error("Error removing student:", error);
    }
  };
  
  
   // Handle student multiselect
   const handleStudentSelect = (selectedOptions) => {
    setSelectedStudents(selectedOptions.map(option => option.value));
  };


  // Submit for each selected student
  const handleCohortSubmit = async () => {
    try {
      // Find the selected slot and handle the case where it's not found
      const selectedSlotData = courseCalendarTimeSlots.find(slot => slot._id === selectedSlot);
      if (!selectedSlotData) {
        throw new Error("Selected slot not found");
      }
  
      // Safely access subscribed_students using optional chaining
      const currentSubscribedStudents = selectedSlotData?.subscribed_students || [];
  
      for (let studentId of selectedStudents) {
        // Combine the current list with the new students, ensuring no duplicates
        const updatedSubscribedStudents = Array.from(new Set([...currentSubscribedStudents, studentId]));
  
        // Update the subscribed students for the selected time slot
        await put(`coursecalendartimeslot/${selectedSlot}`, { subscribed_students: updatedSubscribedStudents });
  
        // Fetch the student data
        const enrolledStudent = await get(`/users/${studentId}`);
        const studentData = enrolledStudent.response;
  
        const enrollmentData = {
          name: studentData.firstname,
          user: studentId,
          course: selectedCourse,
          organization: studentData.organization?.id,
          courseCalendarTimeSlots: selectedSlot
        };
  debugger
        const postResponse = await post('/UserCourseEnrollment', enrollmentData);
        if (postResponse.statusCode !== 201) {
          toast.error(`Failed to add student ${studentData.firstname} to course cohort`);
        }
      }
  
      toast.success('All students added successfully', {
        onClose: () => window.location.reload(),
      });
      
      // Refresh the course calendar time slots after successful operations
      fetchCourseCalendarTimeSlot();
      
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
              <h3>Assign Students To Time Slots</h3>
            </div>
          </div>
          <Row>
            <Col md={4}>
            <div className="form-group">
                <label >Select Course:</label>
                <SelectField
                    id="course"
                    options={courseCalendar}
                    placeholder="Select Course"
                    onChange={handleCourseSelect}
                    value={selectedCourse} >                    
                </SelectField>
            </div>
            </Col>
            
            <Col md={4}>
              <div className="form-group">
                <label >Select Student:</label>
                <MultiSelectField
                  id="student"
                  options={students}
                  placeholder="Select Student"
                  onChange={handleStudentSelect}
                  value={selectedStudents}
                  selected={id} />
                </div>
              </Col>
          </Row>
            <Row>
            <Col md={4}>
            <div className="form-group">
                {selectedCourse && (
                    <div>
                    <label >Select Time Slot:</label>
                    <SelectField
                        id="slot"
                        options={timeSlots}
                        placeholder="Select Time Slots"
                        onChange={handleSlotSelect}
                        value={selectedSlot}
                      />
                    </div>
                )}
            </div>
            </Col>
            </Row>
          
            
            
              <button onClick={handleCohortSubmit} className="my-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >Assign Student</button>
        </div>
      </div>
      
        {courseCalendarTimeSlots
          .filter(slot => slot.subscribed_students.some(student => student.id === id))
          .map((courseDetails, i, array) => (
              <div key={i}>
                <Card>
                  <Card.Body>
                    Course: {courseDetails.course_calendar.course.course_title}
                    <br />
                    Start Time: {courseDetails.start_time}
                    <br />
                    End Time: {courseDetails.end_time}
                    <Row>
                      {/* <Col>
                        <Button onClick={()=>window.location='/editcoursecohort?id='+ courseDetails.id + '&stid=' + id} className='mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'>Edit</Button>              
                      </Col> */}
                      <Col>
                        <Button onClick={() => handleDeleteStudent(courseDetails.id, id)} className='mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark'>Delete </Button>              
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

export default CourseCohort;
