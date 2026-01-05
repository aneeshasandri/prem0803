import {Accordion, Button, Card, Col, Row } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import PaymentGraph from "./PaymentGraph";
import { useEffect, useState } from "react";
import { get } from "./rest";


function DashBoardStudent() {
  const [course, setCoursesCount] = useState();
  const [quizCount, setQuizCount] = useState();
  const [lms, setLMS] = useState();
  const [org, setOrgCount] = useState();
  const [quizzes, setQuizzes] = useState([]);
  const [quizCalendarData, setQuizCalendarData] = useState([]);
  const [courseIds, setCourseIds] = useState([]);
  const [assessments, setAssessments] = useState([]);

  const [assessmentscount, setAssessmentsCount] = useState();
        // const role = localStorage.getItem("roletype");
        const organizationid = localStorage.getItem("organizationid");
        const authorid = localStorage.getItem("authorid");
  useEffect(() => {
    // fetchCourseCount();
    fetchOrgCount();
    fetchEnrolledCourse();
    fetchQuizzesAndAssessments();
  }, []);


  const fetchOrgCount = async () => {
    try{
      get('/organization/count')
      .then(response => {
        setOrgCount(response.response);
      })
    } catch {
    }
  }

  const fetchEnrolledCourse = async () => {
    try {
        const response = await get('usercourseenrollment');


        const coursedata = response.response.filter(admin => admin.organization && admin.organization?.id === organizationid && admin.user && admin.user.id === authorid);
        const sortedData = coursedata.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const lastThreeItems = sortedData.slice(0, 3);
        setLMS(lastThreeItems);
        debugger
        setCoursesCount(coursedata.length);
    } catch (error) {
        console.error('Error fetching DefaultCourse:', error);
    }
};
const fetchQuizzesAndAssessments = async () => {
  try {
      const response = await get('usercourseenrollment');
      const organizationid = localStorage.getItem("organizationid");
      const allQuizzes = response.response.filter(admin =>
        admin.organization && admin.organization?.id === organizationid 
        && admin.user && admin.user.id === authorid
      );

      // setQuizzes(allQuizzes);
      const courseIds = allQuizzes.map(quiz => quiz?.course && quiz?.course.id);
      setCourseIds(courseIds);
     
      debugger
      // Fetch assessments and quiz calendar
      const [assessments, quizCalendarData] = await Promise.all([
          fetchAssessments(courseIds),
          fetchQuizCalendar()
      ]);
    //   const quizcalendarresponse = await get('/quizcalendartimeslot');
    //   quizCalendarData = quizcalendarresponse.response.filter(slot =>
    //      slot.subscribed_students.some(student => student.id === authorid)
    //  );
     setQuizCalendarData(quizCalendarData);
     setAssessments(assessments);

      debugger
      const totalQuizCount = assessments.length + quizCalendarData.length;
      setQuizCount(totalQuizCount); // Set the total quiz count

      const latestThree = assessments.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
      setQuizzes(latestThree);
      console.log(latestThree);

  } catch (error) {
      console.error('Error fetching Quizzes and Assessments:', error);
  }
};

const fetchAssessments = async (courseIds) => {
  try {
      const response = await get('assessmentquiz');
      const assessments = response.response.filter(assessment =>
          courseIds.includes(assessment.course?.id)
      );

      // Return filtered assessments for further processing
      return assessments;

  } catch (error) {
      console.error('Error fetching Assessments:', error);
  }
};

const fetchQuizCalendar = async () => {
  try {
      const quizcalendarresponse = await get('/quizcalendartimeslot');
      const quizCalendarData = quizcalendarresponse.response.filter(slot =>
          slot.subscribed_students.some(student => student.id === authorid)
      );

      // Return filtered quiz calendar data for further processing
      return quizCalendarData;

  } catch (error) {
      console.error('Error fetching Quiz Calendar:', error);
  }
};

  return (
    <DashboardContent pageTitle="Dashboard">
      {/* <PaymentGraph /> */}
      <Row className="p-2">
        <Card className="p-5 my-4">
          <p className="mb-0">
            Lorem ipsum odor amet, consectetuer adipiscing elit. Primis laoreet dignissim eleifend conubia augue! Arcu convallis lobortis dolor imperdiet ex. Proin posuere tempus tristique natoque consequat, hendrerit vulputate? Aarcu per nisl torquent libero metus mollis. Odio faucibus consequat fringilla quisque enim hac porttitor.
          </p>
        </Card>
      </Row>
      {/* <hr className="my-5"/> */}
      <Row>
        {/* <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center" onClick={()=> window.location.href="/purchasedcourses"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-green ">
                  <i className="fa-solid fa-chalkboard-user text-green"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Assigned Courses</div>
                  <div className="item-number" id="ClassCount">
                    {course}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col> */}
        {/* <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center" onClick={()=> window.location.href="/assignedquiz"} style={{cursor:"pointer"}}>
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-blue ">
                  <i className="fa-solid fa-chart-line text-blue"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Assigned Quiz</div>
                  <div className="item-number" id="ClassCount">
                    {quizCount}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col> */}
        {/* <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center">
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-yellow ">
                  <i className="fa-brands fa-google text-yellow"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Subscription Plan</div>
                  <div className="item-number" id="ClassCount">
                    0
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
        <Col md={10} lg={6}>
          <div className="dashboard-summery-one mg-b-20">
            <Row className="align-items-center">
              <Col md={4} lg={4} sm={4} xs={4}>
                <div className="item-icon bg-light-magenta ">
                <i className="fa-solid fa-chalkboard-user text-mauvelous"></i>
                </div>
              </Col>
              <Col md={8} lg={8} sm={8} xs={8}>
                <div className="item-content">
                  <div className="item-title">Course Count</div>
                  <div className="item-number" id="ClassCount">
                    {course}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Col> */}
        {/* <hr className="mt-5"/> */}
      </Row>
      <Row>
        <Card className="p-5 my-4">
        <h2 className="my-4">FAQ's</h2>
          <Accordion defaultActiveKey="0">
            <Accordion.Item eventKey="0">
              <Accordion.Header>1. Lorem ipsum odor amet, consectetuer adipiscing elit.</Accordion.Header>
              <Accordion.Body>
              Lorem ipsum odor amet, consectetuer adipiscing elit. Eu blandit sagittis etiam proin libero pharetra finibus porta ipsum. Duis class ultricies maecenas nullam himenaeos tristique curae litora. Ad a purus mattis nullam vulputate dictum facilisis. Dolor nunc maecenas aliquet congue feugiat nibh. Felis orci id scelerisque fames; finibus et facilisis. Nibh suscipit dis ridiculus nam mattis.
              </Accordion.Body>
            </Accordion.Item>
            <Accordion.Item eventKey="1">
              <Accordion.Header>2. Lorem ipsum odor amet, consectetuer adipiscing elit.</Accordion.Header>
              <Accordion.Body>
              Lorem ipsum odor amet, consectetuer adipiscing elit. Eu blandit sagittis etiam proin libero pharetra finibus porta ipsum. Duis class ultricies maecenas nullam himenaeos tristique curae litora. Ad a purus mattis nullam vulputate dictum facilisis. Dolor nunc maecenas aliquet congue feugiat nibh. Felis orci id scelerisque fames; finibus et facilisis. Nibh suscipit dis ridiculus nam mattis.
              </Accordion.Body>
            </Accordion.Item>
            <Accordion.Item eventKey="2">
              <Accordion.Header>3. Lorem ipsum odor amet, consectetuer adipiscing elit.</Accordion.Header>
              <Accordion.Body>
              Lorem ipsum odor amet, consectetuer adipiscing elit. Eu blandit sagittis etiam proin libero pharetra finibus porta ipsum. Duis class ultricies maecenas nullam himenaeos tristique curae litora. Ad a purus mattis nullam vulputate dictum facilisis. Dolor nunc maecenas aliquet congue feugiat nibh. Felis orci id scelerisque fames; finibus et facilisis. Nibh suscipit dis ridiculus nam mattis.
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </Card>
      </Row>
      {/* Lms */}
      {/* <Row>
          {lms && 
          <>
            <div className="d-flex justify-content-between">
              <div>
              <h2 className="my-4">Course</h2>
              </div>
              <div>
              <Button className="secondary-btn" onClick={() => { window.location.href = "/mycourses" }}>View All</Button>
              </div>
            </div>
            
            <Row className="d-flex">
              {lms.map((lmss, index) => (
                <Col md={8} lg={4} xs={12} key={index}>
                <Card className="p-5 my-4">
                  <h3 className="mb-4">{lmss.course.course_title}</h3>
                  <Button className="fw-btn-fill btn-gradient-yellow" onClick={() => { window.location.href = "/lms?id=" + lmss.course.id }}>View</Button>
                </Card>
                </Col>
              ))}
              <hr className="my-5"/>
            </Row>
          </>
          }
      </Row> */}
      {/* Quiz */}
      <Row>
      {/* <Row>
          {quizzes && 
          <>
          <div className="d-flex justify-content-between">
              <div>
              <h2 className="my-4">Quiz</h2>
              </div>
              <div>
              <Button className="secondary-btn" onClick={() => { window.location.href = "/assignedquiz" }}>View All</Button>
              </div>
            </div>
            <Row className="d-flex">
              {quizzes.map((lmss, index) => (
                <Col md={8} lg={4} xs={12} key={index}>
                <Card className="p-5 my-4">
                  
                  <h3 className="mb-4">{lmss.title}</h3>
                  <Button className="fw-btn-fill btn-gradient-yellow" onClick={() => { window.location.href = "/quiz?id=" + lmss.id }}>View</Button>
                </Card>
                </Col>
              ))}

              <hr className="my-5"/>
            </Row>
          </>
          }
      </Row> */}
      </Row>
    </DashboardContent>
  );
}

export default DashBoardStudent;
