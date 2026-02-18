import { useEffect, useState } from "react";
import { get, post } from "./rest";
import { useLocation } from "react-router-dom";
import { Col, Container, Row, Nav, Tab, Button } from "react-bootstrap";
import DOMPurify from 'dompurify';
import VideoPlayer from "./VideoPlayer";

function LessonView() {
    const location = useLocation();
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [tabDataIndex, setTabDataIndex] = useState(0);
    const [tabItemIndex, setTabItemIndex] = useState(0);
    const [globalEvents, setGlobalEvents] = useState([]);
    const authorid = localStorage.getItem("authorid");
    const [endReached, setEndReached] = useState(false);

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const lessonId = searchParams.get("lessonId");
        if (lessonId) {
            fetchLesson(lessonId);
            fetchGlobalEvents(lessonId);
        }
    }, [location.search]);

    const fetchLesson = async (lessonId) => {
        try {
            const response = await get(`lms/${lessonId}`);
            setSelectedLesson(response.response);
        } catch (error) {
            console.error('Error fetching lesson:', error);
        }
    };

    const fetchGlobalEvents = async (lessonId) => {
        try {
            const response = await get('globalevents/user/' + authorid);
            const userFilteredEvents = response.response.filter(event => 
                event.type === "tabevent" && event.lesson === lessonId
            );
            setGlobalEvents(userFilteredEvents);
        } catch (error) {
            console.error('Error fetching global events:', error);
        }
    };

    const isInnerTabCompleted = (lessonId, outerTabIndex, innerTabIndex) => {
        if (!globalEvents.length) return false;
        const tabKey = `${outerTabIndex}-${innerTabIndex}`;
        return globalEvents.some(e => e.lesson === lessonId && e.tab === tabKey);
    };

    const isOuterTabCompleted = (lessonId, outerTabIndex) => {
        if (!globalEvents.length || !selectedLesson) return false;
        
        const currentTab = selectedLesson.tabData[outerTabIndex];
        if (!currentTab) return false;
        
        const innerTabs = [];
        if (currentTab.description) innerTabs.push(0);
        if (currentTab.video_URL) innerTabs.push(1);
        if (currentTab.liveClassLink) innerTabs.push(2);
        if (currentTab.pdf_URL) innerTabs.push(3);
        
        return innerTabs.every(innerIndex => {
            const tabKey = `${outerTabIndex}-${innerIndex}`;
            return globalEvents.some(e => e.tab === tabKey);
        });
    };

    const handleOuterTabSelect = (key) => {
        const index = parseInt(key.replace('outerTab', ''), 10);
        setTabDataIndex(index);
        const selectedOuterTab = selectedLesson.tabData[index];
        const firstInnerTabIndex = getFirstAvailableInnerTabIndex(selectedOuterTab);
        setTabItemIndex(firstInnerTabIndex);
    };

    const handleInnerTabSelect = (key) => {
        const index = parseInt(key.replace('innerTab', ''), 10);
        setTabItemIndex(index);
    };

    const getFirstAvailableInnerTabIndex = (tab) => {
        if (tab.description) return 0;
        if (tab.video_URL) return 1;
        if (tab.liveClassLink) return 2;
        if (tab.pdf_URL) return 3;
        return 0;
    };

    const handleNext = async () => {
        const currentTab = selectedLesson.tabData[tabDataIndex];
        
        const availableTabs = [
            currentTab?.description && 'description',
            currentTab?.video_URL && 'video',
            currentTab?.liveClassLink && 'classLink',
            currentTab?.pdf_URL && 'pdf'
        ].filter(Boolean);

        const currentTabIndex = availableTabs.indexOf(getTabType(tabItemIndex));
        
        try {
            await post('globalevents', {
                name: `${currentTab?.title} - ${getTabTypeName(tabItemIndex)}`,
                type: "tabevent",
                createdAt: new Date(),
                organization: localStorage.getItem("organizationid"),
                user: authorid,
                course: selectedLesson.course.id,
                lesson: selectedLesson.id,
                tab: `${tabDataIndex}-${tabItemIndex}`,
                tabName: currentTab?.title
            });
            
            await fetchGlobalEvents(selectedLesson.id);
        } catch (error) {
            console.error('Error creating tab event:', error);
        }
        
        if (currentTabIndex < availableTabs.length - 1) {
            setTabItemIndex(getTabIndex(availableTabs[currentTabIndex + 1]));
            return;
        }

        if (tabDataIndex < selectedLesson.tabData.length - 1) {
            const nextTab = selectedLesson.tabData[tabDataIndex + 1];
            const firstAvailableTab = getFirstAvailableInnerTabIndex(nextTab);
            if (firstAvailableTab !== null) {
                setTabDataIndex(tabDataIndex + 1);
                setTabItemIndex(firstAvailableTab);
                return;
            }
        }

        setEndReached(true);
    };

    const handlePrevious = () => {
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

    const getTabTypeName = (index) => {
        const names = { 0: 'Description', 1: 'Video', 2: 'Class Link', 3: 'PDF' };
        return names[index] || '';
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

    const customSanitizeConfig = {
        ADD_TAGS: ['iframe'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'width', 'height']
    };

    if (!selectedLesson) {
        return <div className="text-center p-5">Loading...</div>;
    }

    return (
        <Container fluid className="py-5">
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
                <Nav variant="pills" className="flex-row mb-3 mt-4">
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
                                    {outerTabCompleted && <i className="fa fa-check" style={{marginLeft: '8px'}}></i>}
                                </Nav.Link>
                            </Nav.Item>
                        );
                    })}
                </Nav>
                
                <Tab.Content>
                    {selectedLesson?.tabData?.map((tab, outerIndex) => (
                        <Tab.Pane eventKey={`outerTab${outerIndex}`} key={outerIndex}>
                            <Tab.Container activeKey={`innerTab${tabItemIndex}`} onSelect={handleInnerTabSelect}>
                                <Nav variant="pills" className="flex-row">
                                    {tab.description && (
                                        <Nav.Item>
                                            <Nav.Link 
                                                eventKey="innerTab0"
                                                style={{
                                                    backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 0) ? '#28a745' : '',
                                                    color: isInnerTabCompleted(selectedLesson.id, outerIndex, 0) ? '#fff' : ''
                                                }}
                                            >
                                                Description
                                                {isInnerTabCompleted(selectedLesson.id, outerIndex, 0) && <i className="fa fa-check" style={{marginLeft: '8px'}}></i>}
                                            </Nav.Link>
                                        </Nav.Item>
                                    )}
                                    {tab.video_URL && (
                                        <Nav.Item>
                                            <Nav.Link 
                                                eventKey="innerTab1"
                                                style={{
                                                    backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 1) ? '#28a745' : '',
                                                    color: isInnerTabCompleted(selectedLesson.id, outerIndex, 1) ? '#fff' : ''
                                                }}
                                            >
                                                Video
                                                {isInnerTabCompleted(selectedLesson.id, outerIndex, 1) && <i className="fa fa-check" style={{marginLeft: '8px'}}></i>}
                                            </Nav.Link>
                                        </Nav.Item>
                                    )}
                                    {tab.liveClassLink && (
                                        <Nav.Item>
                                            <Nav.Link 
                                                eventKey="innerTab2"
                                                style={{
                                                    backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 2) ? '#28a745' : '',
                                                    color: isInnerTabCompleted(selectedLesson.id, outerIndex, 2) ? '#fff' : ''
                                                }}
                                            >
                                                Class Link
                                                {isInnerTabCompleted(selectedLesson.id, outerIndex, 2) && <i className="fa fa-check" style={{marginLeft: '8px'}}></i>}
                                            </Nav.Link>
                                        </Nav.Item>
                                    )}
                                    {tab.pdf_URL && (
                                        <Nav.Item>
                                            <Nav.Link 
                                                eventKey="innerTab3"
                                                style={{
                                                    backgroundColor: isInnerTabCompleted(selectedLesson.id, outerIndex, 3) ? '#28a745' : '',
                                                    color: isInnerTabCompleted(selectedLesson.id, outerIndex, 3) ? '#fff' : ''
                                                }}
                                            >
                                                PDF
                                                {isInnerTabCompleted(selectedLesson.id, outerIndex, 3) && <i className="fa fa-check" style={{marginLeft: '8px'}}></i>}
                                            </Nav.Link>
                                        </Nav.Item>
                                    )}
                                </Nav>
                                
                                <Tab.Content>
                                    <Tab.Pane eventKey="innerTab0" className="lessonplandescription">
                                        {tab.description && (
                                            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(tab.description, customSanitizeConfig) }} />
                                        )}
                                    </Tab.Pane>
                                    <Tab.Pane eventKey="innerTab1">
                                        {tab.video_URL && <VideoPlayer videoUrl={tab.video_URL} />}
                                    </Tab.Pane>
                                    <Tab.Pane eventKey="innerTab2">
                                        {tab.liveClassLink && (
                                            <a href={tab.liveClassLink} target="_blank" rel="noopener noreferrer">Class Link</a>
                                        )}
                                    </Tab.Pane>
                                    <Tab.Pane eventKey="innerTab3">
                                        {tab.pdf_URL && (
                                            <a href={tab.pdf_URL} target="_blank" rel="noopener noreferrer">Download PDF</a>
                                        )}
                                    </Tab.Pane>
                                </Tab.Content>
                            </Tab.Container>
                        </Tab.Pane>
                    ))}
                </Tab.Content>
            </Tab.Container>

            <Row>
                <Col className="d-flex justify-content-between mt-4">
                    <Button onClick={handlePrevious} disabled={tabDataIndex === 0 && tabItemIndex === 0} className="mt-5 btn-fill-lg btn-gradient-yellow">
                        <i className="fa fa-arrow-left"></i>
                    </Button>
                    {endReached ? (
                        <Button className="secondary-btn mt-5" disabled>All Tabs Completed</Button>
                    ) : (
                        <Button onClick={handleNext} className="mt-5 btn-fill-lg btn-gradient-yellow">
                            <i className="fa fa-arrow-right"></i>
                        </Button>
                    )}
                </Col>
            </Row>
        </Container>
    );
}

export default LessonView;