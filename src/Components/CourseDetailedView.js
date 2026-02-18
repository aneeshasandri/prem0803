import { useEffect, useState } from "react";
import { get, post } from "./rest";
import { useLocation } from "react-router-dom";
import { Col, Container, Row, Nav, Tab, Button, Card, Modal, Form } from "react-bootstrap";
import 'bootstrap/dist/css/bootstrap.min.css';
import './CourseDetail.css';
import VerticalAccordionView from "./VerticalAccordionView";
import DOMPurify from 'dompurify';
import VideoPlayer from "./VideoPlayer";
import RazorpayButton from "./RazorpayButton";
import { toast, ToastContainer } from "react-toastify";

function CourseDetailedView() {
    const [id, setId] = useState(null);
    const location = useLocation();
    const [course, setCourse] = useState();
    const [courseDetails, setCourseDetails] = useState([]);
    const [allCourseLessons, setAllCourseLessons] = useState([]);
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
    const [moduleData, setModuleData] = useState();
    const [unitData, setUnitData] = useState();
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [userDetails, setUserDetails] = useState(null);
    const role = localStorage.getItem("roletype");
    const [showTransactionModal, setShowTransactionModal] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [paymentMode, setPaymentMode] = useState('');
    const authorid = localStorage.getItem("authorid");

    
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const id = searchParams.get("id");
        setId(id);
        fetchCourse(id);
        fetchModules(id);
        fetchLMS(id);
    }, [location.search]);

    useEffect(() => {
        const role = localStorage.getItem("roletype");
        const authorId = localStorage.getItem("authorid");
    
        const monthNames = [
            "January", "February", "March", "April", "May", "June", 
            "July", "August", "September", "October", "November", "December"
        ];
        
        const checkEnrollment = async () => {
            if (role === "Student") {
                try {
                    const response = await get(`/usercourseenrollment`);
                    const userCourses = response.response.filter(user => user.user && user.user.id === authorId);
                    const enrolledCourse = userCourses.find(c => c.course && c.course.id === course.id && c.user && c.user.id === authorId);
        
                    const currentUser = await get(`/users/${authorId}`);
                    const userDetails = currentUser.response;
        
                    const currentYear = new Date().getFullYear();
                    const currentMonthIndex = new Date().getMonth();
        
                    const userMonthIndex = monthNames.indexOf(userDetails.month);
                    const userYear = userDetails.academicYear;
        
                    const yearDifference = currentYear - userYear;
                    const monthDifference = currentMonthIndex - userMonthIndex;
                    const totalMonthsDifference = yearDifference * 12 + monthDifference;
        
                    if (enrolledCourse || course.price === '0') {
                        if (totalMonthsDifference > 36) {
                            setIsEnrolled(true);
                            toast.error("Course is inactive.");
                        } else if (course?.isDraft === true) {
                            toast.error("Course is inactive.");
                            setIsEnrolled(true);
                        } else {
                            setIsEnrolled(true);
                        }
                    } else {
                        if (course?.isDraft === true) {
                            toast.error("Course is inactive.");
                            setIsEnrolled(false);
                        } else {
                            setIsEnrolled(false);
                        }                        
                    }
                } catch (error) {
                    console.error('Error checking course access:', error);
                }
            }
        };
        
        if (course) {
            checkEnrollment();
        }
    }, [course]);
    
    useEffect(() => {
        if (id) {
            if (selectedModule && selectedChapter) {
                fetchLMS(id, selectedModule, selectedChapter);
            } else if (selectedModule) {
                fetchLMS(id, selectedModule);
            } else {
                fetchLMS(id);
            }
        }
    }, [id, selectedModule, selectedChapter]);

    useEffect(() => {
        const fetchAndUpdateEvents = async () => {
            if (!id || !authorid) return;
            
            try {
                const response = await get('globalevents/user/' + authorid);
                
                const userFilteredEvents = response.response.filter(event => 
                    (event.type === "tabevent" || event.type === "lessonevent" || event.type === "coursecompleted") 
                    && event.course === id
                );
                
                setGlobalEvents(userFilteredEvents);
                setCurrentEvent(getLastEvent(userFilteredEvents));
            } catch (error) {
                console.error('Error fetching global events:', error);
            }
        };
    
        if (id && authorid) {
            fetchAndUpdateEvents();
        }
    }, [id, authorid]);

    useEffect(()=>{
        fetchUserDetails(authorid);
    }, [authorid]);

    const fetchUserDetails = async (authorId) => {
        try {
            const response = await get(`users/${authorId}`);
            setUserDetails(response.response);
        } catch (error) {
            console.error('Error fetching user details:', error);
        }
    };

    const fetchCourse = async (id) => {
        try {
            const response = await get('courses/' + id);
            setCourse(response.response);
        } catch (error) {
            console.error("Error fetching Modules:", error);
        }
    }

    const fetchModules = async (id) => {
        try {
            const response = await get('coursemodule?course=' + id);
            const options = response.response.map((mod) => ({
                title: mod.id,
                content: mod.title,
            }));
            setModules(options);
        } catch (error) {
            console.error("Error fetching Modules:", error);
        }
    };

    const fetchLMS = async (id, moduleId = null, chapterId = null) => {
        try {
            const response = await get('lms');
            const organizationid = localStorage.getItem("organizationid");
            
            const allLessons = response.response.filter(
                item => item.course?.id === id && 
                        item.organization === organizationid
            );
            
            setAllCourseLessons(allLessons);
            
            const matchingCourses = response.response.filter(
                item => item.course?.id === id &&
                    item.organization === organizationid &&
                    (!moduleId || item.courseModule?.id === moduleId) &&
                    (!chapterId || item.courseChapter?.id === chapterId)
            );
            setCourseDetails(matchingCourses);
        } catch (error) {
            console.error('Error fetching details:', error);
        }
    };

    const getPrevLesson = () => {
        if (!selectedLesson || !courseDetails.length) return null;

        const currentLessonIndex = courseDetails.findIndex(lesson => lesson.id === selectedLesson?.id);
        if (currentLessonIndex > 0) {
            return courseDetails[currentLessonIndex - 1];
        }
        return null;
    };

    // ✅ Check if ALL inner tabs in an outer tab are completed
    const isOuterTabCompleted = (lessonId, outerTabIndex) => {
        if (!globalEvents.length || !selectedLesson) return false;
        
        const currentTab = selectedLesson.tabData[outerTabIndex];
        if (!currentTab) return false;
        
        const tabEvents = globalEvents.filter(e => e.type === "tabevent" && e.lesson === lessonId);
        
        // Check which inner tabs exist and if they're all completed
        const innerTabs = [];
        if (currentTab.description) innerTabs.push(0);
        if (currentTab.video_URL) innerTabs.push(1);
        if (currentTab.liveClassLink) innerTabs.push(2);
        if (currentTab.pdf_URL) innerTabs.push(3);
        
        // All inner tabs must be completed
        return innerTabs.every(innerIndex => {
            const tabKey = `${outerTabIndex}-${innerIndex}`;
            return tabEvents.some(e => e.tab === tabKey);
        });
    };

    // ✅ Check if a specific inner tab is completed
    const isInnerTabCompleted = (lessonId, outerTabIndex, innerTabIndex) => {
        if (!globalEvents.length) return false;
        
        const tabEvents = globalEvents.filter(e => e.type === "tabevent");
        const tabKey = `${outerTabIndex}-${innerTabIndex}`;
        
        return tabEvents.some(e => 
            e.lesson === lessonId && 
            e.tab === tabKey
        );
    };

    const getCourseCompletionStatus = () => {
        if (!globalEvents.length || !allCourseLessons.length) {
            return { completed: false, percentage: 0 };
        }
        
        const lessonEvents = globalEvents.filter(e => e.type === "lessonevent");
        const completedLessons = allCourseLessons.filter(lesson =>
            lessonEvents.some(e => e.lesson === lesson.id)
        );
        
        const percentage = (completedLessons.length / allCourseLessons.length) * 100;
        
        return { 
            completed: percentage === 100, 
            percentage: Math.round(percentage)
        };
    };

    const getCompletionStatus = (moduleId, chapterId = null, lessonId = null) => {
        if (!globalEvents.length || !allCourseLessons.length) {
            return { completed: false, percentage: 0 };
        }
        
        const lessonEvents = globalEvents.filter(e => e.type === "lessonevent");
        
        if (lessonId) {
            const isCompleted = lessonEvents.some(e => e.lesson === lessonId);
            return { completed: isCompleted, percentage: isCompleted ? 100 : 0 };
        }
        
        if (chapterId) {
            const unitLessons = allCourseLessons.filter(
                lesson => lesson.courseChapter?.id === chapterId
            );
            
            if (unitLessons.length === 0) {
                return { completed: false, percentage: 0 };
            }
            
            const completedLessons = unitLessons.filter(lesson =>
                lessonEvents.some(e => e.lesson === lesson.id)
            );
            
            const percentage = (completedLessons.length / unitLessons.length) * 100;
            
            return { 
                completed: percentage === 100, 
                percentage: Math.round(percentage)
            };
        }
        
        if (moduleId) {
            const moduleLessons = allCourseLessons.filter(
                lesson => lesson.courseModule?.id === moduleId
            );
            
            if (moduleLessons.length === 0) {
                return { completed: false, percentage: 0 };
            }
            
            const completedLessons = moduleLessons.filter(lesson =>
                lessonEvents.some(e => e.lesson === lesson.id)
            );
            
            const percentage = (completedLessons.length / moduleLessons.length) * 100;
            
            return { 
                completed: percentage === 100, 
                percentage: Math.round(percentage)
            };
        }
        
        return { completed: false, percentage: 0 };
    };

    const handleNext = async () => {
        if (selectedLesson) {
            const currentTab = selectedLesson.tabData[tabDataIndex];
            
            const availableTabs = [
                currentTab?.description && 'description',
                currentTab?.video_URL && 'video',
                currentTab?.liveClassLink && 'classLink',
                currentTab?.pdf_URL && 'pdf'
            ].filter(Boolean);

            const currentTabIndex = availableTabs.indexOf(getTabType(tabItemIndex));
            
            const currentTabName = currentTab?.title || `Tab ${tabDataIndex + 1}`;
            const currentTabType = getTabType(tabItemIndex);
            const tabTypeName = {
                'description': 'Description',
                'video': 'Video',
                'classLink': 'Class Link',
                'pdf': 'PDF'
            }[currentTabType] || currentTabType;
            
            try {
                await post('globalevents', {
                    name: `${currentTabName} - ${tabTypeName}`,
                    type: "tabevent",
                    createdAt: new Date(),
                    organization: localStorage.getItem("organizationid"),
                    user: localStorage.getItem("authorid"),
                    course: id,
                    lesson: selectedLesson.id,
                    tab: `${tabDataIndex}-${tabItemIndex}`,
                    tabName: currentTabName
                });
                
                await fetchAndUpdateEvents();
            } catch (error) {
                console.error('Error creating tab event:', error);
            }
            
            if (currentTabIndex < availableTabs.length - 1) {
                setTabItemIndex(getTabIndex(availableTabs[currentTabIndex + 1]));
                return;
            }

            const isLastInnerTab = currentTabIndex === availableTabs.length - 1;
            const isLastOuterTab = tabDataIndex === selectedLesson.tabData.length - 1;
            
            if (tabDataIndex < selectedLesson.tabData.length - 1) {
                const nextTab = selectedLesson.tabData[tabDataIndex + 1];
                const firstAvailableTab = getFirstAvailableTab(nextTab);
                if (firstAvailableTab !== null) {
                    setTabDataIndex(tabDataIndex + 1);
                    setTabItemIndex(firstAvailableTab);
                    return;
                }
            }

            if (isLastInnerTab && isLastOuterTab) {
                try {
                    await post('globalevents', {
                        name: `${selectedLesson.lesson_title} Completed`,
                        type: "lessonevent",
                        createdAt: new Date(),
                        organization: localStorage.getItem("organizationid"),
                        user: localStorage.getItem("authorid"),
                        course: id,
                        lesson: selectedLesson.id
                    });
                    
                    await fetchAndUpdateEvents();
                } catch (error) {
                    console.error('Error creating lesson event:', error);
                }
            }

            const nextLesson = getNextLesson();
            if (nextLesson) {
                setSelectedLesson(nextLesson);
                const firstTab = getFirstAvailableTab(nextLesson.tabData[0]);
                setTabDataIndex(0);
                setTabItemIndex(firstTab || 0);
                fetchLMS(nextLesson.course.id, nextLesson.courseModule?.id, nextLesson.courseChapter?.id);
            } else {
                setEndReached(true);
                
                try {
                    const allLessonsCompleted = await checkAllLessonsCompleted();
                    
                    if (allLessonsCompleted) {
                        setIsCourseCompleted(true);
                        await post('globalevents', {
                            name: `Course ${id} Completed`,
                            type: "coursecompleted",
                            createdAt: new Date(),
                            organization: localStorage.getItem("organizationid"),
                            user: localStorage.getItem("authorid"),
                            course: id
                        });
                        
                        await fetchAndUpdateEvents();
                    }
                } catch (error) {
                    console.error('Error creating course completion event:', error);
                }
            }
        }
    };

    const checkAllLessonsCompleted = async () => {
        try {
            const response = await get('globalevents/user/' + authorid);
            const lessonEvents = response.response.filter(event => 
                event.type === "lessonevent" && event.course === id
            );
            
            const totalLessons = allCourseLessons.length;
            const completedLessonIds = new Set(lessonEvents.map(event => event.lesson));
            const allCompleted = completedLessonIds.size === totalLessons;
            
            return allCompleted;
        } catch (error) {
            console.error('Error checking lesson completion:', error);
            return false;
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
    
    const fetchAndUpdateEvents = async () => {
        if (!id || !authorid) return;
        
        try {
            const response = await get('globalevents/user/' + authorid);
            
            const userFilteredEvents = response.response.filter(event =>                
                (event.type === "tabevent" || event.type === "lessonevent" || event.type === "coursecompleted") &&
                event.course === id
            );
    
            setGlobalEvents(userFilteredEvents);
            setCurrentEvent(getLastEvent(userFilteredEvents));
    
        } catch (error) {
            console.error('Error fetching global events:', error);
        }
    };

    const handlePayment = () => {
        setShowTransactionModal(true);
    };

    const handleTransactionSubmit = async () => {
        const enrollmentData = {
            name: userDetails.firstname,
            user: userDetails.id,
            course: course.id,
            organization: userDetails.organization?.id,
            transaction_id: transactionId,
            paymentMode: paymentMode,
            paymentType: 'Offline',
            subscription: null,
            courseCalendarTimeSlots: null
        };

        const date = new Date();
        const formattedStartDate = date.toISOString();

        const transactionData = {
            transactionId: transactionId,
            paymentMode: paymentMode,
            paymentType: 'Offline',
            course: course.id,
            user: userDetails.id,
            createdAt:formattedStartDate
        };

        const transactionRes = await post('/transactions', transactionData);
        if (transactionRes.statusCode === 201) {
            const enrollmentRes = await post('usercourseenrollment', enrollmentData);

            if (enrollmentRes.statusCode === 201) {
                const username = localStorage.getItem("authorname");
                const useremail = localStorage.getItem("authoremail");
                const websiteUrl = localStorage.getItem("websiteUrl");
                const currentDate = new Date();
                const readableDate = currentDate.toLocaleString();

                const paymentInvoice = await post('usercourseenrollment/send-payment-course-invoice-email', {
                    studentName: username,
                    studentEmail: useremail,
                    course_title: course.course_title,
                    thumbnail: course.thumbnail,
                    course_description: course.course_description,
                    transaction_id: transactionId,
                    payment_type: 'Offline',
                    payment_date: readableDate,
                    amount: course.price,
                    courseLink: websiteUrl+`/lms?id=${course.id}`,
                    logo: course.thumbnail
                });

                if (paymentInvoice.statusCode === 201) {
                    setShowTransactionModal(false);
                    toast.success("Your course enrollment has been successfully completed.", {
                        onClose: () => {
                            window.location.reload();
                        },
                    });
                }
            } else {
                throw new Error('Failed to enroll user in the course');
            }
        } else {
            toast.error("Transaction failed. Please try again.");
        }
    };

    const getNextLesson = () => {
        if (!selectedLesson || !courseDetails.length) return null;

        const currentLessonIndex = courseDetails.findIndex(lesson => lesson.id === selectedLesson?.id);
        if (currentLessonIndex >= 0 && currentLessonIndex < courseDetails.length - 1) {
            return courseDetails[currentLessonIndex + 1];
        }
        return null;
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
                fetchLMS(prevLesson.course.id, prevLesson.courseModule?.id, prevLesson.courseChapter?.id);
            }
        }
    };

    const fetchModuleData = async (moduleId) => {
        try {
            const response = await get(`/coursemodule/${moduleId}`); 
            setModuleData(response.response);
        } catch (error) {
            console.error("Error fetching module data:", error);
            return null;
        }
    };

    const fetchChapterData = async (chapterId) => {
        try {
            if(chapterId === null){
                setUnitData("");
            } else {
                const response = await get(`/coursechapter/${chapterId}`);
                setUnitData(response.response);
            }
        } catch (error) {
            console.error("Error fetching chapter data:", error);
            return null;
        }
    };

    const isValidTab = (tabData, index) => {
        switch (index) {
            case 0:
                return !!tabData?.description;
            case 1:
                return !!tabData?.video_URL;
            case 2:
                return !!tabData?.liveClassLink;
            case 3:
                return !!tabData?.pdf_URL;
            default:
                return !!(tabData?.description || tabData?.video_URL || tabData?.liveClassLink || tabData?.pdf_URL);
        }
    };

    useEffect(() => {
        if (selectedLesson?.tabData?.length > 0) {
            const firstOuterTabIndex = selectedLesson.tabData.findIndex((tab) => !!tab);
            setTabDataIndex(firstOuterTabIndex !== -1 ? firstOuterTabIndex : 0);

            const firstOuterTab = selectedLesson.tabData[firstOuterTabIndex];
            if (firstOuterTab) {
                const firstInnerTabIndex = getFirstAvailableInnerTabIndex(firstOuterTab);
                setTabItemIndex(firstInnerTabIndex);
            } else {
                setTabItemIndex(0);
            }
        }
    }, [selectedLesson]);

    const getFirstAvailableInnerTabIndex = (tab) => {
        if (tab.description) return 0;
        if (tab.video_URL) return 1;
        if (tab.liveClassLink) return 2;
        if (tab.pdf_URL) return 3;
        return 0;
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

    const isLastLesson = () => {
        if (!selectedLesson || !courseDetails.length) return false;
        const currentIndex = courseDetails.findIndex(lesson => lesson.id === selectedLesson?.id);
        return currentIndex === courseDetails.length - 1;
    };

    const handleCompletionStatus = async () => {
        if (isLastLesson() && endReached) {
            try {
                await post('globalevents', {
                    name: `Course ${id} Completed`,
                    type: "coursecompleted",
                    createdAt: new Date(),
                    organization: localStorage.getItem("organizationid"),
                    user: localStorage.getItem("authorid"),
                    course: id 
                });
                setIsCourseCompleted(true);
            } catch (error) {
                console.error('Error posting course completion event:', error);
            }
        }
    };

    useEffect(() => {
        handleCompletionStatus();
    }, [endReached]);

    const getLastEvent = (events) => {
        if (events.length === 0) return "No progress yet.";
        const lastEvent = events.reduce((latest, event) => {
            return new Date(event.createdAt) > new Date(latest.createdAt) ? event : latest;
        }, events[0]);
        
        if(lastEvent.type === "coursecompleted"){
            return "Course Completed"
        } else {
            return lastEvent.name; 
        }
    };

    const customSanitizeConfig = {
        ADD_TAGS: ['iframe'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'width', 'height']
    };

    return (
        <>
            <Row style={{ backgroundColor: "#fff" }}>
                <Col md={12} className="px-0 ">
                    {course && (
                        <div className="course-image-container d-flex justify-content-left align-items-center">
                            <img src={course.thumbnail} alt={course.title} className="course-image me-5" width="100" style={{border: "1px solid #ccc"}} />
                            <h1>{course.course_title}</h1>
                        </div>  
                    )}
                </Col>
            </Row>
            <Container fluid className="py-5 mt-4" style={{ backgroundColor: "#fff" }}>
                <Row>
                    <Col md={3} className="px-0">
                        <div className="aboutsidebar">
                            <div className="vertical-accordion">
                                <div className="accordion-item">
                                    <div
                                        className={`accordion-header ${activeTab === 'about' ? 'active' : ''} ${getCourseCompletionStatus().completed ? 'completed' : ''}`}
                                        onClick={() => setActiveTab('about')}
                                        style={{
                                            backgroundColor: getCourseCompletionStatus().completed ? '#28a745' : '',
                                            color: getCourseCompletionStatus().completed ? '#fff' : ''
                                        }}
                                    >
                                        <span>
                                            <small><i className="fa-solid fa-code-commit"></i></small> About
                                            {getCourseCompletionStatus().percentage > 0 && (
                                                <small style={{marginLeft: '10px', fontSize: '0.85em'}}>
                                                    ({getCourseCompletionStatus().percentage}%)
                                                </small>
                                            )}
                                            {getCourseCompletionStatus().completed && (
                                                <i className="fa fa-check" style={{marginLeft: '10px', fontSize: '0.9em'}}></i>
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {isEnrolled && (
                            <VerticalAccordionView
                                className="p-0 lmssidebar"
                                items={modules}
                                allCourseLessons={allCourseLessons}
                                globalEvents={globalEvents}
                                getCompletionStatus={getCompletionStatus}
                                onCompletionStatus={handleCompletionStatus}
                                onModuleSelect={(module) => {
                                    setSelectedModule(module);                        
                                    setActiveTab("module");
                                    fetchModuleData(module);
                                }}
                                onChapterSelect={(chapter) => {
                                    setSelectedChapter(chapter);                            
                                    if(chapter !== null) {setActiveTab("chapter");fetchChapterData(chapter);}
                                }}
                                // onLessonSelect={(lesson) => {
                                //     setSelectedLesson(lesson);
                                //     if(lesson !== null) { setActiveTab("lesson");}
                                // }}
                                onLessonSelect={(lesson) => {
    if(lesson !== null) {
        window.open(`/lessonview?lessonId=${lesson.id}`, '_blank');
    }
}}
                            />
                        )}
                        {!isEnrolled && (role ==="Student") && (
                            <Card className="m-3 p-4">
                                {course?.discount ? (
                                    <p className="text-center">Amount: ₹{course.discount}</p>
                                ) : (
                                    <p className="text-center">Amount: <span>₹{course?.price}</span></p>
                                )}
                                <div className="d-flex justify-content-around">                            
                                    <div className="payment-buttons">
                                        <RazorpayButton course={course} userDetails={userDetails} />                                    
                                        <Button onClick={handlePayment} className='secondary-btn'>Cash Pay</Button>
                                    </div>
                                </div>
                            </Card>                            
                        )}
                    </Col>
                    <Col md={9} className="px-5">
                        <p><b>Last Seen:</b> {currentEvent}</p> 
                        {activeTab === "about" && (
                            <>
                                {course?.course_summary &&
                                    <>
                                        <h4 className="mt-4"><b>Course Summary:</b></h4>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(course.course_summary) }}></div>
                                    </>
                                }
                                {course?.document && 
                                    <>
                                        <h4 className="mt-4"><b>Document</b></h4>
                                        {course?.document && <a href={course?.document} target="_blank" rel="noopener noreferrer"><i className="fa-regular fa-file-pdf"></i>View Document</a>}
                                    </>
                                }
                                {course?.course_description &&
                                    <>
                                        <h4 className="mt-4"><b>Course Description:</b></h4>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(course.course_description) }}></div>
                                    </>
                                }
                                {courseDetails.length > 0 && <h4>List of lessons</h4>}
                                {courseDetails.length > 0 && courseDetails.map((lesson, index) => (
                                    <Card key={index} className="my-4">
                                        <div className="p-5">
                                            <h3 className="my-4">{lesson.lesson_title}</h3>
                                            <p><b>Module:</b> {lesson.courseModule?.title} - <b>Unit:</b> {lesson.courseChapter?.title}</p>
                                        </div>                                        
                                    </Card>
                                ))}
                            </>
                        )}

                        {activeTab === "module" && selectedModule && moduleData && ( 
                            <>
                                <h4>{moduleData?.title}</h4>
                                {moduleData?.module_summary && 
                                    <>
                                        <h5>Summary</h5>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(moduleData?.module_summary) }}></div>
                                    </>
                                }
                                {moduleData?.module_description && 
                                    <>
                                        <h5>Description</h5>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(moduleData?.module_description) }}></div>
                                    </>
                                }
                            </>
                        )}

                        {activeTab === "chapter" && selectedChapter && (
                            <>
                                <h4>{unitData?.title}</h4>
                                {unitData?.unit_summary && 
                                    <>
                                        <h5>Summary</h5>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(unitData?.unit_summary) }}></div>
                                    </>
                                }
                                {unitData?.unit_description && 
                                    <>
                                        <h5>Description</h5>
                                        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(unitData?.unit_description) }}></div>
                                    </>
                                }
                            </>
                        )}                    
                        {activeTab === "lesson" && selectedLesson ? (
                            <div className="my-5">
                                <Row>
                                    <Col>
                                        <h3>Course: {selectedLesson?.course.course_title}</h3>
                                        <p>Lesson: {selectedLesson?.lesson_title}</p>
                                        {selectedLesson?.lesson_description && 
                                            <>
                                                <h5>Description</h5>
                                                <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedLesson?.lesson_description) }}></div>
                                            </>
                                        }
                                    </Col>
                                </Row>
                                <Tab.Container activeKey={`outerTab${tabDataIndex}`} onSelect={handleOuterTabSelect}>
                                    {selectedLesson?.tabData ? 
                                        <Nav variant="pills" className="flex-row mb-3">
                                            {selectedLesson?.tabData?.map((tab, outerIndex) => {
                                                const outerTabCompleted = isOuterTabCompleted(selectedLesson.id, outerIndex);
                                                
                                                return (
                                                    <Nav.Item key={outerIndex}>
                                                        <Nav.Link 
                                                            eventKey={`outerTab${outerIndex}`}
                                                            style={{
                                                                backgroundColor: outerTabCompleted ? '#28a745' : '',
                                                                color: outerTabCompleted ? '#fff' : '',
                                                                border: outerTabCompleted ? '1px solid #28a745' : ''
                                                            }}
                                                        >
                                                            {tab.title}
                                                            {outerTabCompleted && (
                                                                <i className="fa fa-check" style={{marginLeft: '8px'}}></i>
                                                            )}
                                                        </Nav.Link>
                                                    </Nav.Item>
                                                );
                                            })}
                                        </Nav>
                                    :
                                        <></>
                                    }
                                    <Tab.Content>
                                        {selectedLesson?.tabData?.length > 0 ? (
                                            selectedLesson?.tabData?.map((tab, outerIndex) => (
                                                <Tab.Pane eventKey={`outerTab${outerIndex}`} key={outerIndex}>
                                                    <Tab.Container activeKey={`innerTab${tabItemIndex}`} onSelect={handleInnerTabSelect}>
                                                        <Nav variant="pills" className="flex-row">
                                                            {tab.description && (
                                                                <Nav.Item>
                                                                    <Nav.Link 
                                                                        eventKey="innerTab0"
                                                                        style={{
                                                                            backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 0) ? '#28a745' : '',
                                                                            color: isInnerTabCompleted(selectedLesson.id, outerIndex, 0) ? '#fff' : '',
                                                                            border: isInnerTabCompleted(selectedLesson.id, outerIndex, 0) ? '1px solid #28a745' : ''
                                                                        }}
                                                                    >
                                                                        Description
                                                                        {isInnerTabCompleted(selectedLesson.id, outerIndex, 0) && (
                                                                            <i className="fa fa-check" style={{marginLeft: '8px'}}></i>
                                                                        )}
                                                                    </Nav.Link>
                                                                </Nav.Item>
                                                            )}
                                                            {tab.video_URL && (
                                                                <Nav.Item>
                                                                    <Nav.Link 
                                                                        eventKey="innerTab1"
                                                                        style={{
                                                                            backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 1) ? '#28a745' : '',
                                                                            color: isInnerTabCompleted(selectedLesson.id, outerIndex, 1) ? '#fff' : '',
                                                                            border: isInnerTabCompleted(selectedLesson.id, outerIndex, 1) ? '1px solid #28a745' : ''
                                                                        }}
                                                                    >
                                                                        Video
                                                                        {isInnerTabCompleted(selectedLesson.id, outerIndex, 1) && (
                                                                            <i className="fa fa-check" style={{marginLeft: '8px'}}></i>
                                                                        )}
                                                                    </Nav.Link>
                                                                </Nav.Item>
                                                            )}
                                                            {tab.liveClassLink && (
                                                                <Nav.Item>
                                                                    <Nav.Link 
                                                                        eventKey="innerTab2"
                                                                        style={{
                                                                            backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 2) ? '#28a745' : '',
                                                                            color: isInnerTabCompleted(selectedLesson.id, outerIndex, 2) ? '#fff' : '',
                                                                            border: isInnerTabCompleted(selectedLesson.id, outerIndex, 2) ? '1px solid #28a745' : ''
                                                                        }}
                                                                    >
                                                                        Class Link
                                                                        {isInnerTabCompleted(selectedLesson.id, outerIndex, 2) && (
                                                                            <i className="fa fa-check" style={{marginLeft: '8px'}}></i>
                                                                        )}
                                                                    </Nav.Link>
                                                                </Nav.Item>
                                                            )}
                                                            {tab.pdf_URL && (
                                                                <Nav.Item>
                                                                    <Nav.Link 
                                                                        eventKey="innerTab3"
                                                                        style={{
                                                                            backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 3) ? '#28a745' : '',
                                                                            color: isInnerTabCompleted(selectedLesson.id, outerIndex, 3) ? '#fff' : '',
                                                                            border: isInnerTabCompleted(selectedLesson.id, outerIndex, 3) ? '1px solid #28a745' : ''
                                                                        }}
                                                                    >
                                                                        PDF
                                                                        {isInnerTabCompleted(selectedLesson.id, outerIndex, 3) && (
                                                                            <i className="fa fa-check" style={{marginLeft: '8px'}}></i>
                                                                        )}
                                                                    </Nav.Link>
                                                                </Nav.Item>
                                                            )}
                                                        </Nav>
                                                        <Tab.Content>
                                                            <Tab.Pane eventKey="innerTab0" className="lessonplandescription">
                                                                {tab.description && (
                                                                    <div
                                                                        dangerouslySetInnerHTML={{
                                                                            __html: DOMPurify.sanitize(tab.description, customSanitizeConfig),
                                                                        }}
                                                                    />
                                                                )}
                                                            </Tab.Pane>
                                                            <Tab.Pane eventKey="innerTab1">
                                                                {tab.video_URL && <VideoPlayer videoUrl={tab.video_URL} />}
                                                            </Tab.Pane>
                                                            <Tab.Pane eventKey="innerTab2">
                                                                {tab.liveClassLink && (
                                                                    <a href={tab.liveClassLink} target="_blank" rel="noopener noreferrer">
                                                                        Class Link
                                                                    </a>
                                                                )}
                                                            </Tab.Pane>
                                                            <Tab.Pane eventKey="innerTab3">
                                                                {tab.pdf_URL && (
                                                                    <a href={tab.pdf_URL} target="_blank" rel="noopener noreferrer">
                                                                        Download PDF
                                                                    </a>
                                                                )}
                                                            </Tab.Pane>
                                                        </Tab.Content>
                                                    </Tab.Container>
                                                </Tab.Pane>
                                            ))
                                        ) : (
                                            <>
                                                <p>No Data</p>
                                            </>
                                        )}
                                    </Tab.Content>
                                </Tab.Container>
                                <Row>
                                    <Col className="d-flex justify-content-between mt-4">
                                        <Button onClick={handlePrevious} disabled={tabDataIndex === 0 && tabItemIndex === 0} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                                            <i className="fa fa-arrow-left"></i>
                                        </Button>
                                        {endReached ? (
                                            goToNextUnit ? (
                                                <Button className="plain-btn mt-5 disabled">Go to Next Unit</Button>
                                            ) : (
                                                <>
                                                    <Button className="secondary-btn mt-5" disabled>
                                                        All Lessons Completed
                                                    </Button>
                                                </>
                                            )
                                        ) : (
                                            <Button onClick={handleNext} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                                                <i className="fa fa-arrow-right"></i>
                                            </Button>
                                        )}
                                    </Col>
                                </Row>
                                {isCourseCompleted && (
                                    <div className="d-flex justify-content-center">
                                        <Button className="course-completed-button mt-5 plain-btn" onClick={() => { window.location.href = '/purchasedcourses' }}>Course Completed</Button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <></>
                        )}
                    </Col>
                </Row>
                <ToastContainer />
                <Modal show={showTransactionModal} onHide={() => setShowTransactionModal(false)}>
                    <Modal.Header>
                        <Modal.Title>Enter Transaction Details</Modal.Title>
                        <Button variant="link" onClick={() => setShowTransactionModal(false)}>
                            <i className='fa fa-close'></i>
                        </Button>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group className="mb-3 form-group" >
                            <Form.Label>Mode Of Payment</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter Mode Of Payment" className="form-control"
                                value={paymentMode}
                                onChange={(e) => setPaymentMode(e.target.value)}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3 form-group" >
                            <Form.Label>Transaction ID</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter Transaction ID" className="form-control"
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                                required
                            />
                        </Form.Group>
                        <Button 
                            onClick={handleTransactionSubmit}
                            className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
                            disabled={!transactionId}
                        >
                            Submit
                        </Button>
                    </Modal.Body>
                </Modal>
            </Container>
        </>
    );
}

export default CourseDetailedView;