import { useEffect, useState } from "react";
import { Col, Container, Row, Nav, Tab, Button, Card, Modal, Form } from "react-bootstrap";
import 'bootstrap/dist/css/bootstrap.min.css';

// Mock API functions - replace with your actual API calls
const get = async (endpoint) => {
  // Simulate API response
  return { response: [] };
};

const post = async (endpoint, data) => {
  // Simulate API response
  return { statusCode: 201, response: {} };
};

function CourseDetailedView() {
    // IMMEDIATE LOG - This runs as soon as component loads
    console.log("🚀 CourseDetailedView component is loading!");
    
    const [id, setId] = useState(null);
    const [course, setCourse] = useState(null);
    const [courseDetails, setCourseDetails] = useState([]);
    const [modules, setModules] = useState([]);
    const [selectedModule, setSelectedModule] = useState(null);
    const [selectedChapter, setSelectedChapter] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [tabDataIndex, setTabDataIndex] = useState(0);
    const [tabItemIndex, setTabItemIndex] = useState(0);
    const [endReached, setEndReached] = useState(false);
    const [globalEvents, setGlobalEvents] = useState([]);
    const [goToNextUnit, setGoToNextUnit] = useState(false);
    const [isCourseCompleted, setIsCourseCompleted] = useState(false);
    const [currentEvent, setCurrentEvent] = useState("");
    const [activeTab, setActiveTab] = useState("about");
    const [moduleData, setModuleData] = useState(null);
    const [unitData, setUnitData] = useState(null);
    const [showLessonsTab, setShowLessonsTab] = useState(true); // DEFAULT TO TRUE
    const [userDetails, setUserDetails] = useState(null);
    const [showTransactionModal, setShowTransactionModal] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [paymentMode, setPaymentMode] = useState('');
    
    // Get role from localStorage
    const role = typeof window !== 'undefined' ? localStorage.getItem("roletype") : null;
    
    // LOG ROLE IMMEDIATELY
    console.log("📋 Role from localStorage:", role);

    useEffect(() => {
        console.log("🔄 useEffect is running!");
        
        // Simulate getting ID from URL params
        const params = new URLSearchParams(window.location.search);
        const courseId = params.get("id") || "demo-course";
        setId(courseId);
        
        // Mock data for demonstration
        setCourse({
            id: courseId,
            course_title: "Introduction to React",
            thumbnail: "https://via.placeholder.com/150",
            course_summary: "<p>Learn React from scratch</p>",
            course_description: "<p>Comprehensive React course covering all fundamentals</p>",
            price: "999",
            discount: "799",
            isDraft: false
        });
        
        setCourseDetails([
            {
                id: "lesson1",
                lesson_title: "Getting Started with React",
                lesson_description: "<p>Introduction to React basics</p>",
                courseModule: { id: "mod1", title: "Module 1" },
                courseChapter: { id: "ch1", title: "Chapter 1" },
                course: { id: courseId, course_title: "Introduction to React" },
                tabData: [
                    {
                        title: "Lesson Plan 1",
                        description: "<p>Lesson content here</p>",
                        video_URL: "https://example.com/video.mp4",
                        liveClassLink: null,
                        pdf_URL: null
                    }
                ]
            },
            {
                id: "lesson2",
                lesson_title: "React Components",
                lesson_description: "<p>Understanding components</p>",
                courseModule: { id: "mod1", title: "Module 1" },
                courseChapter: { id: "ch1", title: "Chapter 1" },
                course: { id: courseId, course_title: "Introduction to React" },
                tabData: [
                    {
                        title: "Lesson Plan 1",
                        description: "<p>Components explained</p>",
                        video_URL: null,
                        liveClassLink: null,
                        pdf_URL: "https://example.com/doc.pdf"
                    }
                ]
            }
        ]);
        
        // SIMPLIFIED LOGIC - Show lessons to everyone except specific admins
        const userRole = role ? role.trim() : '';
        const isAdmin = userRole === "Admin" || userRole === "Organisation Admin" || userRole === "Super Admin";
        const shouldShow = !isAdmin;
        
        console.log("====================================");
        console.log("🔍 ROLE DETECTION DEBUG");
        console.log("====================================");
        console.log("Raw role value:", role);
        console.log("Trimmed role:", userRole);
        console.log("Is Admin?:", isAdmin);
        console.log("Should show lessons tab?:", shouldShow);
        console.log("====================================");
        
        setShowLessonsTab(shouldShow);
        
        // ALERT to make it super obvious
        if (shouldShow) {
            console.log("✅ LESSONS TAB WILL BE VISIBLE");
        } else {
            console.log("❌ LESSONS TAB WILL BE HIDDEN");
        }
        
    }, [role]);

    const handleNext = () => {
        if (selectedLesson) {
            const currentTab = selectedLesson.tabData[tabDataIndex];
            const availableTabs = [
                currentTab?.description && 'description',
                currentTab?.video_URL && 'video',
                currentTab?.liveClassLink && 'classLink',
                currentTab?.pdf_URL && 'pdf'
            ].filter(Boolean);

            const currentTabIndex = availableTabs.indexOf(getTabType(tabItemIndex));
            
            if (currentTabIndex < availableTabs.length - 1) {
                setTabItemIndex(getTabIndex(availableTabs[currentTabIndex + 1]));
                return;
            }

            if (tabDataIndex < selectedLesson.tabData.length - 1) {
                const nextTab = selectedLesson.tabData[tabDataIndex + 1];
                const firstAvailableTab = getFirstAvailableTab(nextTab);
                if (firstAvailableTab !== null) {
                    setTabDataIndex(tabDataIndex + 1);
                    setTabItemIndex(firstAvailableTab);
                    return;
                }
            }

            const nextLesson = getNextLesson();
            if (nextLesson) {
                setSelectedLesson(nextLesson);
                const firstTab = getFirstAvailableTab(nextLesson.tabData[0]);
                setTabDataIndex(0);
                setTabItemIndex(firstTab || 0);
            } else {
                setEndReached(true);
                setIsCourseCompleted(true);
            }
        }
    };

    const handlePrevious = () => {
        if (selectedLesson) {
            const currentTab = selectedLesson.tabData[tabDataIndex];
            const availableInnerTabs = [
                { index: 0, available: !!currentTab?.description },
                { index: 1, available: !!currentTab?.video_URL },
                { index: 2, available: !!currentTab?.liveClassLink },
                { index: 3, available: !!currentTab?.pdf_URL }
            ].filter(tab => tab.available);

            const currentInnerTabPosition = availableInnerTabs.findIndex(tab => tab.index === tabItemIndex);
            
            if (currentInnerTabPosition > 0) {
                setTabItemIndex(availableInnerTabs[currentInnerTabPosition - 1].index);
                setEndReached(false);
                return;
            }

            if (tabDataIndex > 0) {
                const prevOuterTab = selectedLesson.tabData[tabDataIndex - 1];
                const lastAvailableInnerTab = [3, 2, 1, 0].find(index => isValidTab(prevOuterTab, index));
                
                setTabDataIndex(tabDataIndex - 1);
                setTabItemIndex(lastAvailableInnerTab || 0);
                setEndReached(false);
                return;
            }

            const prevLesson = getPrevLesson();
            if (prevLesson) {
                setSelectedLesson(prevLesson);
                if (prevLesson.tabData?.length > 0) {
                    const lastTabIndex = prevLesson.tabData.length - 1;
                    const lastInnerTab = [3, 2, 1, 0].find(index => 
                        isValidTab(prevLesson.tabData[lastTabIndex], index)
                    );
                    
                    setTabDataIndex(lastTabIndex);
                    setTabItemIndex(lastInnerTab || 0);
                }
            }
        }
    };

    const getTabType = (index) => {
        switch(index) {
            case 0: return 'description';
            case 1: return 'video';
            case 2: return 'classLink';
            case 3: return 'pdf';
            default: return null;
        }
    };

    const getTabIndex = (type) => {
        switch(type) {
            case 'description': return 0;
            case 'video': return 1;
            case 'classLink': return 2;
            case 'pdf': return 3;
            default: return 0;
        }
    };

    const getFirstAvailableTab = (tab) => {
        if (!tab) return null;
        if (tab.description) return 0;
        if (tab.video_URL) return 1;
        if (tab.liveClassLink) return 2;
        if (tab.pdf_URL) return 3;
        return null;
    };

    const getNextLesson = () => {
        if (!selectedLesson || !courseDetails.length) return null;
        const currentLessonIndex = courseDetails.findIndex(lesson => lesson.id === selectedLesson?.id);
        if (currentLessonIndex >= 0 && currentLessonIndex < courseDetails.length - 1) {
            return courseDetails[currentLessonIndex + 1];
        }
        return null;
    };

    const getPrevLesson = () => {
        if (!selectedLesson || !courseDetails.length) return null;
        const currentLessonIndex = courseDetails.findIndex(lesson => lesson.id === selectedLesson?.id);
        if (currentLessonIndex > 0) {
            return courseDetails[currentLessonIndex - 1];
        }
        return null;
    };

    const isValidTab = (tabData, index) => {
        switch (index) {
            case 0: return !!tabData?.description;
            case 1: return !!tabData?.video_URL;
            case 2: return !!tabData?.liveClassLink;
            case 3: return !!tabData?.pdf_URL;
            default: return false;
        }
    };

    const handleOuterTabSelect = (key) => {
        const index = parseInt(key.replace('outerTab', ''), 10);
        setTabDataIndex(index);
        const selectedOuterTab = selectedLesson.tabData[index];
        const firstInnerTabIndex = getFirstAvailableInnerTabIndex(selectedOuterTab);
        setTabItemIndex(firstInnerTabIndex);
        setEndReached(index === selectedLesson?.tabData?.length - 1 && !isValidTab(selectedLesson?.tabData[index], 0));
    };

    const handleInnerTabSelect = (key) => {
        const index = parseInt(key.replace('innerTab', ''), 10);
        setTabItemIndex(index);
        setEndReached(tabDataIndex === selectedLesson?.tabData?.length - 1 && index === 3);
    };

    const getFirstAvailableInnerTabIndex = (tab) => {
        if (tab.description) return 0;
        if (tab.video_URL) return 1;
        if (tab.liveClassLink) return 2;
        if (tab.pdf_URL) return 3;
        return 0;
    };

    const handlePayment = () => {
        setShowTransactionModal(true);
    };

    const handleTransactionSubmit = async () => {
        console.log("Payment submitted:", { transactionId, paymentMode });
        setShowTransactionModal(false);
        alert("Enrollment successful!");
    };

    // LOG RENDER
    console.log("🎨 Rendering CourseDetailedView. showLessonsTab =", showLessonsTab);

    return (
        <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            <Container fluid className="py-3" style={{ backgroundColor: "#fff" }}>
                <Row>
                    <Col md={12}>
                        {course && (
                            <div style={{ display: "flex", alignItems: "center", padding: "20px 0" }}>
                                <img 
                                    src={course.thumbnail} 
                                    alt={course.course_title} 
                                    style={{ 
                                        width: "100px", 
                                        height: "100px", 
                                        objectFit: "cover",
                                        border: "1px solid #ccc",
                                        marginRight: "20px"
                                    }} 
                                />
                                <h2>{course.course_title}</h2>
                            </div>
                        )}
                    </Col>
                </Row>
            </Container>

            <Container fluid className="py-4">
                <Row>
                    <Col md={3}>
                        <div style={{ backgroundColor: "#fff", borderRadius: "8px", padding: "15px" }}>
                            {/* About Tab - ALWAYS VISIBLE */}
                            <div 
                                style={{
                                    padding: "15px",
                                    cursor: "pointer",
                                    backgroundColor: activeTab === 'about' ? "#007bff" : "#fff",
                                    color: activeTab === 'about' ? "#fff" : "#000",
                                    borderRadius: "5px",
                                    marginBottom: "10px"
                                }}
                                onClick={() => setActiveTab('about')}
                            >
                                <i className="fa-solid fa-info-circle" style={{ marginRight: "10px" }}></i>
                                About
                            </div>

                            {/* Lessons Tab - CONDITIONAL */}
                            {showLessonsTab ? (
                                <div 
                                    style={{
                                        padding: "15px",
                                        cursor: "pointer",
                                        backgroundColor: activeTab === 'lessons' ? "#007bff" : "#fff",
                                        color: activeTab === 'lessons' ? "#fff" : "#000",
                                        borderRadius: "5px",
                                        marginBottom: "10px"
                                    }}
                                    onClick={() => {
                                        console.log("📚 Lessons tab clicked!");
                                        setActiveTab('lessons');
                                    }}
                                >
                                    <i className="fa-solid fa-list" style={{ marginRight: "10px" }}></i>
                                    Lessons
                                </div>
                            ) : (
                                <div style={{ 
                                    padding: "15px", 
                                    backgroundColor: "#ffebee", 
                                    borderRadius: "5px",
                                    marginBottom: "10px",
                                    color: "#c62828"
                                }}>
                                    ⚠️ Lessons tab hidden (Admin role)
                                </div>
                            )}

                            {!showLessonsTab && role === "Student" && (
                                <Card style={{ marginTop: "20px", padding: "20px", textAlign: "center" }}>
                                    {course?.discount ? (
                                        <p>Amount: ₹{course.discount}</p>
                                    ) : (
                                        <p>Amount: ₹{course?.price}</p>
                                    )}
                                    <Button 
                                        onClick={handlePayment}
                                        style={{
                                            backgroundColor: "#28a745",
                                            border: "none",
                                            padding: "10px 20px",
                                            marginTop: "10px"
                                        }}
                                    >
                                        Enroll Now
                                    </Button>
                                </Card>
                            )}
                        </div>
                    </Col>

                    <Col md={9}>
                        <div style={{ backgroundColor: "#fff", borderRadius: "8px", padding: "30px" }}>
                            {activeTab === "about" && (
                                <>
                                    {course?.course_summary && (
                                        <>
                                            <h4><b>Course Summary:</b></h4>
                                            <div dangerouslySetInnerHTML={{ __html: course.course_summary }} />
                                        </>
                                    )}
                                    
                                    {course?.course_description && (
                                        <>
                                            <h4 style={{ marginTop: "30px" }}><b>Course Description:</b></h4>
                                            <div dangerouslySetInnerHTML={{ __html: course.course_description }} />
                                        </>
                                    )}
                                </>
                            )}

                            {activeTab === "lessons" && (
                                <>
                                    <h4 style={{ marginBottom: "20px" }}><b>All Lessons</b></h4>
                                    {courseDetails.length > 0 ? (
                                        courseDetails.map((lesson, index) => (
                                            <Card 
                                                key={index} 
                                                style={{ 
                                                    marginBottom: "20px",
                                                    cursor: "pointer",
                                                    border: selectedLesson?.id === lesson.id ? "2px solid #007bff" : "1px solid #ddd"
                                                }}
                                                onClick={() => {
                                                    setSelectedLesson(lesson);
                                                    setActiveTab('lesson');
                                                    setTabDataIndex(0);
                                                    setTabItemIndex(getFirstAvailableInnerTabIndex(lesson.tabData[0]));
                                                }}
                                            >
                                                <Card.Body>
                                                    <h5>{lesson.lesson_title}</h5>
                                                    <p style={{ marginBottom: "5px" }}>
                                                        <b>Module:</b> {lesson.courseModule?.title}
                                                    </p>
                                                    <p style={{ marginBottom: "0" }}>
                                                        <b>Unit:</b> {lesson.courseChapter?.title}
                                                    </p>
                                                </Card.Body>
                                            </Card>
                                        ))
                                    ) : (
                                        <p>No lessons available</p>
                                    )}
                                </>
                            )}

                            {activeTab === "lesson" && selectedLesson && (
                                <div>
                                    <div style={{ marginBottom: "20px" }}>
                                        <Button 
                                            variant="link"
                                            onClick={() => setActiveTab('lessons')}
                                            style={{ padding: "0", textDecoration: "none" }}
                                        >
                                            <i className="fa fa-arrow-left" style={{ marginRight: "5px" }}></i>
                                            Back to Lessons
                                        </Button>
                                    </div>

                                    <h3>{selectedLesson.lesson_title}</h3>
                                    {selectedLesson.lesson_description && (
                                        <div 
                                            style={{ marginBottom: "20px" }}
                                            dangerouslySetInnerHTML={{ __html: selectedLesson.lesson_description }} 
                                        />
                                    )}

                                    {selectedLesson.tabData && selectedLesson.tabData.length > 0 && (
                                        <Tab.Container activeKey={`outerTab${tabDataIndex}`} onSelect={handleOuterTabSelect}>
                                            <Nav variant="pills" style={{ marginBottom: "20px" }}>
                                                {selectedLesson.tabData.map((tab, index) => (
                                                    <Nav.Item key={index}>
                                                        <Nav.Link eventKey={`outerTab${index}`}>{tab.title}</Nav.Link>
                                                    </Nav.Item>
                                                ))}
                                            </Nav>

                                            <Tab.Content>
                                                {selectedLesson.tabData.map((tab, outerIndex) => (
                                                    <Tab.Pane eventKey={`outerTab${outerIndex}`} key={outerIndex}>
                                                        <Tab.Container activeKey={`innerTab${tabItemIndex}`} onSelect={handleInnerTabSelect}>
                                                            <Nav variant="pills" style={{ marginBottom: "20px" }}>
                                                                {tab.description && (
                                                                    <Nav.Item>
                                                                        <Nav.Link eventKey="innerTab0">Description</Nav.Link>
                                                                    </Nav.Item>
                                                                )}
                                                                {tab.video_URL && (
                                                                    <Nav.Item>
                                                                        <Nav.Link eventKey="innerTab1">Video</Nav.Link>
                                                                    </Nav.Item>
                                                                )}
                                                                {tab.liveClassLink && (
                                                                    <Nav.Item>
                                                                        <Nav.Link eventKey="innerTab2">Class Link</Nav.Link>
                                                                    </Nav.Item>
                                                                )}
                                                                {tab.pdf_URL && (
                                                                    <Nav.Item>
                                                                        <Nav.Link eventKey="innerTab3">PDF</Nav.Link>
                                                                    </Nav.Item>
                                                                )}
                                                            </Nav>

                                                            <Tab.Content>
                                                                <Tab.Pane eventKey="innerTab0">
                                                                    {tab.description && (
                                                                        <div dangerouslySetInnerHTML={{ __html: tab.description }} />
                                                                    )}
                                                                </Tab.Pane>
                                                                <Tab.Pane eventKey="innerTab1">
                                                                    {tab.video_URL && (
                                                                        <video 
                                                                            controls 
                                                                            style={{ width: "100%", maxWidth: "800px" }}
                                                                            src={tab.video_URL}
                                                                        />
                                                                    )}
                                                                </Tab.Pane>
                                                                <Tab.Pane eventKey="innerTab2">
                                                                    {tab.liveClassLink && (
                                                                        <a 
                                                                            href={tab.liveClassLink} 
                                                                            target="_blank" 
                                                                            rel="noopener noreferrer"
                                                                        >
                                                                            Join Class
                                                                        </a>
                                                                    )}
                                                                </Tab.Pane>
                                                                <Tab.Pane eventKey="innerTab3">
                                                                    {tab.pdf_URL && (
                                                                        <a 
                                                                            href={tab.pdf_URL} 
                                                                            target="_blank" 
                                                                            rel="noopener noreferrer"
                                                                        >
                                                                            Download PDF
                                                                        </a>
                                                                    )}
                                                                </Tab.Pane>
                                                            </Tab.Content>
                                                        </Tab.Container>
                                                    </Tab.Pane>
                                                ))}
                                            </Tab.Content>
                                        </Tab.Container>
                                    )}

                                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
                                        <Button 
                                            onClick={handlePrevious}
                                            disabled={tabDataIndex === 0 && tabItemIndex === 0}
                                            style={{
                                                backgroundColor: "#007bff",
                                                border: "none",
                                                padding: "10px 20px"
                                            }}
                                        >
                                            <i className="fa fa-arrow-left"></i> Previous
                                        </Button>

                                        {endReached ? (
                                            <Button 
                                                disabled
                                                style={{
                                                    backgroundColor: "#28a745",
                                                    border: "none",
                                                    padding: "10px 20px"
                                                }}
                                            >
                                                Course Completed
                                            </Button>
                                        ) : (
                                            <Button 
                                                onClick={handleNext}
                                                style={{
                                                    backgroundColor: "#007bff",
                                                    border: "none",
                                                    padding: "10px 20px"
                                                }}
                                            >
                                                Next <i className="fa fa-arrow-right"></i>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Col>
                </Row>
            </Container>

            <Modal show={showTransactionModal} onHide={() => setShowTransactionModal(false)}>
                <Modal.Header>
                    <Modal.Title>Enter Transaction Details</Modal.Title>
                    <Button variant="link" onClick={() => setShowTransactionModal(false)}>
                        <i className="fa fa-close"></i>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group style={{ marginBottom: "15px" }}>
                        <Form.Label>Mode Of Payment</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Mode Of Payment"
                            value={paymentMode}
                            onChange={(e) => setPaymentMode(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Form.Group style={{ marginBottom: "15px" }}>
                        <Form.Label>Transaction ID</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Transaction ID"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Button 
                        onClick={handleTransactionSubmit}
                        disabled={!transactionId || !paymentMode}
                        style={{
                            backgroundColor: "#28a745",
                            border: "none",
                            padding: "10px 20px",
                            width: "100%"
                        }}
                    >
                        Submit
                    </Button>
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default CourseDetailedView;