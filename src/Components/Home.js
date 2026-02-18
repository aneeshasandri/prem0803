import { useEffect, useState, useRef } from "react";
import OrgHeader from "./OrgHeader";
import { get, post } from "./rest";
import BannerSlider from "./BannerSlider";
import DOMPurify from "dompurify";
import { Button, Card, CardBody, CardHeader, Col, Container, Nav, Row, Carousel, Modal } from "react-bootstrap";
import RazorpayButton from "./RazorpayButton";
import "./Home.css";
import "../App.css";
import EnquiryForm from "./EnquiryForm";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import TruncateText from "./TruncateTxt";
import { useLocation } from "react-router-dom";
import moment from 'moment';

// Helper function to check if calendar is expired
const isCalendarExpired = (endDate) => {
    if (!endDate) return false;
    const today = moment().startOf('day');
    const end = moment(endDate).endOf('day');
    return today.isAfter(end);
};

function Home() {
    const [webData, setWebData] = useState(null);
    const [courses, setCourses] = useState([]);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [userDetails, setUserDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const formRef = useRef(null);
    const [showEnquiryModal, setShowEnquiryModal] = useState(false);
    const location = useLocation();
    const hasFetchedRef = useRef(false);

    const handleShowEnquiryModal = () => setShowEnquiryModal(true);
    const handleCloseEnquiryModal = () => setShowEnquiryModal(false);
    
    const fetchDefaultCourse = async () => {
        try {
            console.log('🔍 Fetching courses...');
            const startTime = Date.now();
            const response = await get('courses');
            console.log(`✅ Courses API responded in ${Date.now() - startTime}ms`);
            
            if (!response || !response.response) {
                console.error('❌ No courses data received');
                return;
            }

            console.log(`📚 Total courses received: ${response.response.length}`);

            const role = localStorage.getItem("roletype");
            const organizationid = localStorage.getItem("organizationwebsiteid") || localStorage.getItem("organizationid");
            let coursedata = [];
    
            if (role === 'superadmin') {
                coursedata = response.response.filter(admin => admin.role?.roletype !== "employee" && admin.role?.roletype !== "organizationadmin");
            } else if (role === 'organizationadmin') {
                coursedata = response.response.filter(admin => admin.role?.roletype !== 'superadmin' && admin.organization && admin.organization === organizationid && admin.isDraft === false && admin.isPublished === true );
            } else {
                coursedata = response.response.filter(admin => admin.organization && admin.organization === organizationid && admin.isDraft === false && admin.isPublished === true );
            }

            console.log(`📋 Filtered courses: ${coursedata.length}`);

            // Fetch course calendar to check expiry dates
            const courseCalendarResponse = await get('coursecalendar');
            const courseCalendars = courseCalendarResponse.response || [];

            // Fetch quiz calendar to check expiry dates
            const quizCalendarResponse = await get('quizcalendar');
            const quizCalendars = quizCalendarResponse.response || [];
    
            const coursesWithLmsAndQuiz = await Promise.all(coursedata.map(async (course) => {
                try {
                    // Check if course calendar is expired
                    const courseCalendar = courseCalendars.find(cal => 
                        cal.course && cal.course.id === course.id
                    );
                    const isCourseExpired = courseCalendar && isCalendarExpired(courseCalendar.end_date);

                    const lmsResponse = await get(`lms?course=${course.id}`);
                    const quizResponse = await get(`assessmentquiz?course=${course.id}`);
        
                    const hasLms = lmsResponse && lmsResponse.response && lmsResponse.response.length > 0;
                    const hasQuiz = quizResponse && quizResponse.response && quizResponse.response.length > 0;

                    // Check if any quiz calendar for this course is expired
                    let isQuizExpired = false;
                    if (hasQuiz && quizResponse.response) {
                        for (const quiz of quizResponse.response) {
                            const quizCalendar = quizCalendars.find(cal => 
                                cal.assessmentQuiz && cal.assessmentQuiz.id === quiz.id
                            );
                            if (quizCalendar && isCalendarExpired(quizCalendar.end_date)) {
                                isQuizExpired = true;
                                break;
                            }
                        }
                    }
        
                    return {
                        ...course,
                        hasLms,
                        hasQuiz,
                        isCourseExpired,
                        isQuizExpired,
                        isExpired: isCourseExpired || isQuizExpired
                    };
                } catch (err) {
                    console.error(`❌ Error fetching LMS/Quiz for course ${course.id}:`, err);
                    return {
                        ...course,
                        hasLms: false,
                        hasQuiz: false,
                        isCourseExpired: false,
                        isQuizExpired: false,
                        isExpired: false
                    };
                }
            }));

            // Filter out expired courses for students
            const filteredCourses = role && role.toLowerCase() === "student" 
                ? coursesWithLmsAndQuiz.filter(course => !course.isExpired)
                : coursesWithLmsAndQuiz;
    
            setCourses(filteredCourses);
            console.log(`✅ Courses loaded successfully: ${filteredCourses.length}`);
        } catch (error) {
            console.error('❌ Error fetching courses:', error);
            toast.error('Failed to load courses');
        }
    };

    const fetchUserDetails = async (authorId) => {
        try {
            const response = await get(`users/${authorId}`);
            setUserDetails(response.response);
            const role = localStorage.getItem("roletype");
            if (role && role.toLowerCase() !== "student") {
                setShowPaymentModal(false);
                toast.error("Login as Student");
            }
        } catch (error) {
            console.error('❌ Error fetching user details:', error);
        }
    };

    useEffect(() => {
        if (hasFetchedRef.current) {
            console.log('⏭️ Skipping duplicate fetch (StrictMode)');
            return;
        }
        hasFetchedRef.current = true;

        async function fetchData() {
            setLoading(true);
            setError(null);
            localStorage.removeItem("organizationwebsiteid");

            try {
                let organizationId = localStorage.getItem("organizationid");
                console.log("📍 Step 1 - Organization ID:", organizationId);
                
                console.log('🌐 Calling OrganizationWebsite API...');
                const startTime = Date.now();
                
                const timeoutPromise = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('API request timeout after 10 seconds')), 10000)
                );
                
                const response = await Promise.race([
                    get('OrganizationWebsite'),
                    timeoutPromise
                ]);
                
                const apiTime = Date.now() - startTime;
                console.log(`⏱️ API Response Time: ${apiTime}ms`);
                console.log("📦 Step 3 - API Response:", response);

                if (response.error) {
                    throw new Error(response.message || 'Failed to fetch organization data');
                }

                if (!response) {
                    throw new Error('API returned null/undefined');
                }

                if (!response.response) {
                    console.error('❌ Response structure:', response);
                    throw new Error('Invalid API response - missing "response" property');
                }

                if (!Array.isArray(response.response)) {
                    console.error('❌ Response.response is not an array:', typeof response.response);
                    throw new Error('Invalid API response - response.response is not an array');
                }

                const data = response.response;
                console.log(`📊 Total organizations received: ${data.length}`);
                
                console.log('🔍 Available organizations in database:');
                data.forEach((org, index) => {
                    console.log(`  ${index + 1}. ID: ${org.organization?.id}, Name: ${org.organization?.adminOrganization}`);
                });
                
                if (data.length > 0) {
                    console.log('📄 First organization structure:', {
                        hasOrganization: !!data[0].organization,
                        organizationId: data[0].organization?.id,
                        organizationName: data[0].organization?.adminOrganization,
                        hasBanners: !!data[0].banners,
                        bannersCount: data[0].banners?.length
                    });
                }

                let organizationData = null;
                
                if (!organizationId) {
                    const queryParams = new URLSearchParams(window.location.search);
                    const organizationName = queryParams.get('org');
                    console.log("🔍 Step 2 - No org ID, checking URL for org name:", organizationName);

                    if (organizationName) {
                        organizationData = data.find(org => 
                            org.organization && 
                            org.organization.adminOrganization &&
                            org.organization.adminOrganization.toLowerCase() === organizationName.toLowerCase()
                        );

                        if (organizationData) {
                            localStorage.setItem("organizationwebsiteid", organizationData.organization?.id);
                            console.log("✅ Step 4 - DATA LOADED (from URL):", {
                                id: organizationData.organization?.id,
                                name: organizationData.organization?.adminOrganization,
                                hasBanners: !!organizationData.banners,
                                bannersCount: organizationData.banners?.length
                            });
                        } else {
                            console.error('❌ ERROR: Organization not found for name:', organizationName);
                            console.log('Available organizations:', data.map(org => org.organization?.adminOrganization));
                            setError(`Organization "${organizationName}" not found`);
                        }
                    } else {
                        console.error('❌ ERROR: No organization name in URL and no org ID in localStorage');
                        setError('No organization specified');
                    }
                } else {
                    console.log("🔍 Step 2 - Org ID exists, searching in data...");
                    console.log(`🎯 Looking for organization with ID: "${organizationId}"`);
                    
                    organizationData = data.find(org => {
                        const orgId = org.organization?.id;
                        const matches = org.organization && orgId === organizationId;
                        
                        console.log(`  Checking: ${org.organization?.adminOrganization} (ID: ${orgId}) - Match: ${matches}`);
                        
                        return matches;
                    });
                    
                    if (organizationData) {
                        console.log("✅ Step 4 - DATA LOADED (from localStorage):", {
                            id: organizationData.organization?.id,
                            name: organizationData.organization?.adminOrganization,
                            hasBanners: !!organizationData.banners,
                            bannersCount: organizationData.banners?.length,
                            hasTitle: !!organizationData.title,
                            hasParagraph1: !!organizationData.paragraph1
                        });
                    } else {
                        console.error('❌ ERROR: Organization data not found for ID:', organizationId);
                        console.log('Available organization IDs:', data.map(org => org.organization?.id).filter(Boolean));
                        setError(`Organization not found for ID: ${organizationId}`);
                    }
                }

                if (organizationData) {
                    console.log("💾 Setting webData state...");
                    setWebData(organizationData);
                    console.log("✅ WebData set successfully!");
                    
                    setTimeout(() => {
                        console.log("🔍 Verifying webData was set in state");
                    }, 100);
                } else {
                    console.error('❌ No organization data could be loaded');
                    setError('Organization data not found');
                }

            } catch (error) {
                console.error('❌ ERROR fetching data:', error);
                console.error('Error details:', {
                    message: error.message,
                    stack: error.stack
                });
                
                if (error.message.includes('timeout')) {
                    setError('API request is taking too long. This might be a network issue.');
                    toast.error('Connection timeout - Please check your network', {
                        autoClose: 5000
                    });
                } else {
                    setError(error.message || 'Failed to load organization data');
                    toast.error('Failed to load organization data: ' + error.message);
                }
                
                console.log('🔍 Debugging Info:', {
                    organizationId: localStorage.getItem("organizationid"),
                    urlParams: window.location.search,
                    apiEndpoint: 'OrganizationWebsite'
                });
            } finally {
                setLoading(false);
                console.log("🏁 fetchData completed");
            }
        }

        fetchData();
        fetchDefaultCourse();

        return () => {
            console.log('🧹 Component cleanup');
        };
    }, []);

    useEffect(() => {
        console.log("🔄 webData state changed:", webData ? "Data exists" : "No data");
        if (webData) {
            console.log("📊 webData details:", {
                hasBanners: !!webData.banners,
                bannersLength: webData.banners?.length,
                hasTitle: !!webData.title,
                hasOrganization: !!webData.organization
            });
        }
    }, [webData]);

    const chunkArray = (array, chunkSize) => {
        const results = [];
        for (let i = 0; i < array.length; i += chunkSize) {
            results.push(array.slice(i, i + chunkSize));
        }
        return results;
    };

    const handleClosePaymentModal = () => {
        setShowPaymentModal(false);
    };

    const checkCourseAccess = async (course) => {
        const authorId = localStorage.getItem("authorid");
    
        if (!authorId) {
            const currentUrl = `lms?id=${course.id}`;
            const queryString = `?redirectUrl=${encodeURIComponent(currentUrl)}`;
            window.location.href = `/signup${queryString}`;
            return;
        }
        
        try {
            const lmsResponse = await get(`lms?course=${course.id}`);
            const quizResponse = await get(`assessmentquiz?course=${course.id}`);
            
            const hasLms = lmsResponse && lmsResponse.response && lmsResponse.response.length > 0;
            const hasQuiz = quizResponse && quizResponse.response && quizResponse.response.length > 0;
            
            window.location.href = `/lms?id=${course.id}`;
        } catch (err) {
            console.error('❌ Error checking course access:', err);
            toast.error('Failed to access course');
        }
    };
    
    const courseChunks = chunkArray(courses, 4);

    console.log("🎨 Rendering component - loading:", loading, "error:", error, "hasWebData:", !!webData);

    if (loading) {
        return (
            <>
                <OrgHeader />
                <Container className="text-center py-5">
                    <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading organization data...</p>
                    <small className="text-muted">If this takes too long, there may be a network issue.</small>
                </Container>
            </>
        );
    }

    if (error && !webData) {
        return (
            <>
                <OrgHeader />
                <Container className="text-center py-5">
                    <div className="alert alert-danger" role="alert">
                        <h4 className="alert-heading">⚠️ Error Loading Data</h4>
                        <p>{error}</p>
                        <hr />
                        {error.includes('Backend server') && (
                            <div className="text-start mb-3">
                                <strong>🔧 How to fix this:</strong>
                                <ol className="mt-2">
                                    <li>Make sure your backend server is running</li>
                                    <li>Check if the server is running on <code>http://localhost:25098</code></li>
                                    <li>Look for any error messages in your backend terminal</li>
                                    <li>Verify your database connection is working</li>
                                </ol>
                            </div>
                        )}
                        <p className="mb-0">
                            <Button variant="primary" onClick={() => window.location.reload()}>
                                🔄 Retry
                            </Button>
                        </p>
                    </div>
                    <div className="alert alert-info mt-3">
                        <strong>💡 Development Mode:</strong> Using <code>http://localhost:25098</code>
                        <br />
                        <small>Check your rest.js file to change the API endpoint</small>
                    </div>
                </Container>
            </>
        );
    }

    if (!webData) {
        return (
            <>
                <OrgHeader />
                <Container className="text-center py-5">
                    <div className="alert alert-warning" role="alert">
                        <h4 className="alert-heading">⚠️ No Organization Data Found</h4>
                        <p>The organization information could not be loaded.</p>
                        <hr />
                        <p className="mb-0">Please check:</p>
                        <ul className="list-unstyled">
                            <li>• Your organization ID is correct</li>
                            <li>• The organization exists in the system</li>
                            <li>• Your network connection</li>
                        </ul>
                        <Button variant="primary" className="mt-3" onClick={() => window.location.reload()}>
                            🔄 Retry
                        </Button>
                    </div>
                </Container>
            </>
        );
    }

    return (
        <>
            <OrgHeader />
            {webData && (
                <>
                    {webData.banners && webData.banners.length > 0 ? (
                        <BannerSlider banners={webData.banners} id="home" />
                    ) : (
                        <div className="alert alert-info m-3 text-center">
                            ℹ️ No banners configured for this organization
                        </div>
                    )}
                    
                    <Container id="about">
                        <div className="mt-5 gx-4 d-lg-flex">
                            <div className="p-5 card me-2 mb-5 flex-fill">
                                {webData.title ? (
                                    <h2 dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(webData.title) }} className="text-center mb-4"></h2>
                                ) : (
                                    <h2 className="text-center mb-4 text-muted">Welcome</h2>
                                )}
                                {webData.paragraph1 ? (
                                    <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(webData.paragraph1) }} className=""></div>
                                ) : (
                                    <p className="text-muted text-center">Content coming soon...</p>
                                )}
                            </div>
                            
                            <div className="p-5 card ms-2 mb-5 flex-fill">
                                {webData.title2 ? (
                                    <h2 dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(webData.title2) }} className="text-center mb-4"></h2>
                                ) : (
                                    <h2 className="text-center mb-4 text-muted">About Us</h2>
                                )}
                                {webData.paragraph2 ? (
                                    <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(webData.paragraph2) }} className=""></div>
                                ) : (
                                    <p className="text-muted text-center">Content coming soon...</p>
                                )}
                            </div>
                        </div>

                        {courses.length > 0 ? (
                            <Row className="courseslist mb-5" id="topics">
                                {courseChunks.map((courseChunk, index) => (
                                    <Row className="courseslist" key={index}>
                                        {courseChunk.map((course, courseIndex) => (
                                            <Col md={6} lg={3} sm={12} className="my-5" key={courseIndex}>
                                                <Card className="flex-fill h-100" onClick={() => checkCourseAccess(course)} style={{cursor:"pointer"}}>
                                                    <CardHeader className="p-0">
                                                        {course.price > 0 && (
                                                            <i className="fa-brands fa-square-web-awesome-stroke premimum-icon"></i>
                                                        )}
                                                        {course.thumbnail ? (
                                                            <img src={course.thumbnail} alt={course.course_title} className="img-fluid" style={{height: '200px', width: '100%', objectFit: 'cover'}} />
                                                        ) : (
                                                            <div className="bg-secondary d-flex align-items-center justify-content-center" style={{height: '200px'}}>
                                                                <span className="text-white">No Image</span>
                                                            </div>
                                                        )}
                                                    </CardHeader>
                                                    <CardBody>
                                                        <TruncateText limit={30} text={course.course_title} />
                                                        <Row>
                                                            <Col>
                                                                <span className="labels">
                                                                    {course.type && <span className="label">{course.type}</span>}
                                                                </span>
                                                            </Col>
                                                            <Col className="d-flex justify-content-end">
                                                                {course.price !== 0 && (
                                                                    <span className="price">
                                                                        {course.discount ? (
                                                                            <>
                                                                                <span className="original-price" style={{ textDecoration: 'line-through', marginRight: '5px' }}>
                                                                                    ₹{course.price}
                                                                                </span>
                                                                                <span className="discounted-price">₹{course.discount}</span>
                                                                            </>
                                                                        ) : (
                                                                            <span>₹{course.price}</span>
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </Col>
                                                        </Row>                                                     
                                                    </CardBody>
                                                </Card>
                                            </Col>
                                        ))}
                                    </Row>
                                ))}
                            </Row>
                        ) : (
                            <div className="alert alert-info text-center mb-5">
                                📚 No courses available at the moment
                            </div>
                        )}
                    </Container>
                    
                    <div id="contact"></div>
                    
                    <div className="footer">
                        <Container className="py-5 px-3">
                            <Row className="align-items-center">
                                <Col md={6}>
                                    {webData.organization?.logo && (
                                        <img 
                                            src={webData.organization.logo} 
                                            alt={webData.organization.adminOrganization || "Organization Logo"} 
                                            width={100} 
                                        />
                                    )}
                                    {(webData.organization?.adminaddress || webData.organization?.adminarea) && (
                                        <p className="mt-4">
                                            {webData.organization?.adminaddress && (
                                                <>
                                                    <b>Address: </b>
                                                    {webData.organization.adminaddress}
                                                    <br />
                                                </>
                                            )}
                                            {webData.organization?.adminarea && (
                                                <>
                                                    <b>Area: </b>
                                                    {webData.organization.adminarea}
                                                </>
                                            )}
                                        </p>
                                    )}
                                </Col>
                               
                                <Col md={6}>
                                    {webData.organization?.adminemail && (
                                        <p><b>Email:</b> {webData.organization.adminemail}</p>
                                    )}
                                    {webData.organization?.adminphone && (
                                        <p><b>Phone:</b> {webData.organization.adminphone}</p>
                                    )}
                                    <div className="social-links">
                                        {webData.facebook && (
                                            <a href={webData.facebook} className="me-4" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                                                <i className="fa-brands fa-facebook fa-2x"></i>
                                            </a>
                                        )}
                                        {webData.youtube && (
                                            <a href={webData.youtube} className="me-4" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                                                <i className="fa-brands fa-youtube fa-2x"></i>
                                            </a>
                                        )}
                                        {webData.twitter && (
                                            <a href={webData.twitter} className="me-4" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                                                <i className="fa-brands fa-twitter fa-2x"></i>
                                            </a>
                                        )}
                                        {webData.instagram && (
                                            <a href={webData.instagram} className="me-4" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                                                <i className="fa-brands fa-instagram fa-2x"></i>
                                            </a>
                                        )}
                                    </div>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                </>
            )}
          
            <ToastContainer position="top-right" autoClose={3000} />
            
            <div className="button-container">
                <Button
                    onClick={handleShowEnquiryModal}
                    className="sticky-enquiry-btn btn-fill-lg btn-gradient-yellow btn-hover-bluedark p-3"
                    aria-label="Enquire Now"
                >
                    Enquire Now
                </Button>
            </div>
            
            <Modal show={showEnquiryModal} onHide={handleCloseEnquiryModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Enquiry Form</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <EnquiryForm />
                </Modal.Body>
            </Modal>
        </>
    );
}

export default Home;