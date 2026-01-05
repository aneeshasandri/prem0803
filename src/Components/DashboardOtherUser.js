import { Col, Row } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { useEffect, useState } from "react";
import { get } from "./rest";
import './BarChart.css';

function DashboardOtherUser() {
  const [course, setCoursesCount] = useState(0);
  const [student, setStudentCount] = useState(0);
  const [lesson, setLessonCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);

  useEffect(() => {
    fetchCourseCount();
    fetchStudentCount();
    fetchLessonsCount();
    fetchQuizCount();
  }, []);

  const authorid = localStorage.getItem("authorid");

  const fetchCourseCount = async () => {
    try {
      const response = await get('courses');
      let coursedata = response.response.filter(admin => 
        (admin.updatedBy?.id === authorid || (!admin.updatedBy && admin.createdBy?.id === authorid) )&& admin.type === "Course"       
      );
      let quizdata = response.response.filter(admin => 
        (admin.updatedBy?.id === authorid || (!admin.updatedBy && admin.createdBy?.id === authorid) )&& admin.type === "Quiz"       
      );
      setCoursesCount(coursedata.length);
      setQuizCount(quizdata.length);
    } catch (error) {
      console.error('Error fetching DefaultCourse:', error);
    }
  };


  const fetchLessonsCount = async () => {
    try {
      const response = await get('lms');
      let lmsdata = response.response.filter(lms => 
        lms.course?.updatedBy === authorid || (!lms.course?.updatedBy && lms.course?.createdBy === authorid)
      );
      setLessonCount(lmsdata.length);
    } catch (error) {
      console.error('Error fetching lessons:', error);
    }
  };
  const fetchQuizCount = async () => {
    try {
      const response = await get('assessmentquiz');
      let quizdata = response.response.filter(quiz => 
        quiz.course?.updatedBy?.id === authorid || (!quiz.course?.updatedBy && quiz.course?.createdBy?.id === authorid)
      );
      // setQuizCount(quizdata.length);
    } catch (error) {
      console.error('Error fetching LMS:', error);
    }
  };

  const fetchStudentCount = async () => {
    const organizationid = localStorage.getItem("organizationid");
    try {
      const response = await get('usercourseenrollment');
      const studentsData = response.response.filter(emp => 
        emp.course && (emp.course?.updatedBy?.id || emp.course?.createdBy?.id) === authorid &&
        emp.organization && emp.organization?.id === organizationid
      );
      
      const responseusers = await get('users');
      const studentusersData = responseusers.response.filter(user => 
        (user.updatedBy?.id === authorid || (!user.updatedBy && user.createdBy?.id === authorid)) &&
         user.organization && user.organization?.id === organizationid
      );
  
      // Combine both datasets
      const combinedData = [...studentsData, ...studentusersData];
  
      // Use a Set to remove duplicates based on a unique identifier (assuming 'id' is unique for each student)
      const uniqueStudents = new Set(combinedData.map(student => student.id));
  
      // Set the unique count
      setStudentCount(uniqueStudents.size);
  
    } catch (error) {
      console.error('Error fetching Students:', error);
    }
  };
  

  return (
    <DashboardContent pageTitle="Dashboard">

      <Row className="mt-5">
        <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            
            <Row className="align-items-center" onClick={()=> window.location.href="/allstudents"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-green ">
                  <i className="fa fa-users text-green"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">No. of Students</div>
                  <div className="item-number" id="ClassCount">
                    {student}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
        <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center" onClick={()=> window.location.href="/course"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-magenta ">
                  <i className="fa-solid fa-chalkboard-user text-mauvelous"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Courses Count</div>
                  <div className="item-number" id="ClassCount">
                    {course}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
        <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center" onClick={()=> window.location.href="/listoflessons"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-yellow ">
                  <i className="fa fa-list text-yellow"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Lessons Count</div>
                  <div className="item-number" id="ClassCount">
                    {lesson}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
        <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center" onClick={()=> window.location.href="/assessments"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-blue ">
                <i className="fa-solid fa-chart-line text-blue"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Quiz Created</div>
                  <div className="item-number" id="ClassCount">
                    {quizCount}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
        
        
      </Row>

    </DashboardContent>
  );
}

export default DashboardOtherUser;
