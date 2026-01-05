import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { post, get, put } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import React, { useState, useEffect } from "react";
import Select from "react-select";
import { useLocation } from 'react-router-dom';

function EditPracticeQuiz() {
    const [formData, setFormData] = useState({
        title: '',
        questionscount: '',
        difficultyLevel: null
    });
    const [existingSubjects, setExistingSubjects] = useState([]); 
    const [existingTopics, setExistingTopics] = useState([]);
    const [existingSubTopics, setExistingSubTopics] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [selectedSubTopic, setSelectedSubTopic] = useState(null);
    const [existingCourses, setExistingCourses] = useState([]);
    
    const authorid = localStorage.getItem("authorid");
    const [id, setId] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const quizId = searchParams.get("id");
        setId(quizId);
        if (quizId) {
            fetchQuiz(quizId);
            fetchSubjects();
            fetchCourses();
        }
    }, [location.search]);

    const fetchQuiz = async (quizId) => {
        try {
            const response = await get(`assessmentquiz/${quizId}`);
            const quizData = response.response;
            
            setFormData({
                ...quizData,
                title: quizData.title,
                questionscount: quizData.questionscount,
                difficultyLevel: quizData.difficultyLevel
            });
    
            // First fetch all subjects
            await fetchSubjects();
            
            // Fetch and set subject details
            const subjectResponse = await get(`pqsubject/${quizData.pq_subject}`);
            const subjectValue = {
                value: quizData.pq_subject,
                label: subjectResponse.response.title
            };
            setSelectedSubject(subjectValue);
            await fetchTopics(quizData.pq_subject);
    
            // Fetch and set topic details
            const topicResponse = await get(`pqtopic/${quizData.pq_topic}`);
            const topicValue = {
                value: quizData.pq_topic,
                label: topicResponse.response.title
            };
            setSelectedTopic(topicValue);
            await fetchSubTopics(quizData.pq_topic);
    
            // Fetch and set subtopic details
            const subtopicResponse = await get(`pqsubtopic/${quizData.pq_subtopic}`);
            const subtopicValue = {
                value: quizData.pq_subtopic,
                label: subtopicResponse.response.title
            };
            setSelectedSubTopic(subtopicValue);
    
        } catch (error) {
            console.error('Error fetching quiz:', error);
            // toast.error("Error loading quiz data");
        }
    };
    

    const fetchSubjects = async () => {
        try {
            const response = await get(`pqsubject`);
            const subjects = response.response.map((subject) => ({
                value: subject.id,
                label: subject.title
            }));
            setExistingSubjects([{ value: null, label: "Select Subject" }, ...subjects]);
        } catch (error) {
            console.error('Error fetching subjects:', error);
            toast.error("Error loading subjects");
        }
    };
    const fetchCourses = async () => {
        const organizationid = localStorage.getItem("organizationid");

        try {
              const response = await get("courses");
              const role = localStorage.getItem("roletype");
              let option = "";
              if (role === "organizationadmin") {
                option = response.response.filter(
                  (cours) => cours.organization && cours.organization === organizationid
                );
              } else {
                option = response.response.filter(
                  (cours) =>
                    cours.organization &&
                    cours.organization === organizationid &&
                    (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid))
                );
              }
              const options = option.map((course) => ({
                value: course.id,
                label: course.course_title,
              }));
              setExistingCourses(options);
            } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };
    const handleCourseChange = (selectedCourse) => {
        setFormData((prevState) => ({
            ...prevState,
            course: selectedCourse.value
        }));
    };
    const fetchTopics = async (subjectId) => {
        debugger
        try {
            const response = await get(`pqtopic`);
            const topics = response.response
                .filter(topic => topic.pq_subject?.id === subjectId)
                .map((topic) => ({
                    value: topic.id,
                    label: topic.title
                }));
            setExistingTopics([{ value: null, label: "Select Topic" }, ...topics]);
        } catch (error) {
            console.error('Error fetching topics:', error);
            toast.error("Error loading topics");
        }
    };

    const fetchSubTopics = async (topicId) => {
        try {
            const response = await get(`pqsubtopic`);
            const subtopics = response.response
                .filter(topic => topic.pq_topic?.id === topicId)
                .map((topic) => ({
                    value: topic.id,
                    label: topic.title
                }));
            setExistingSubTopics([{ value: null, label: "Select Sub Topic" }, ...subtopics]);
        } catch (error) {
            console.error('Error fetching subtopics:', error);
            toast.error("Error loading subtopics");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const organizationid = localStorage.getItem("organizationid");
            const updateData = {
                ...formData,
                organization: organizationid,
                type: "practice",
                updatedBy: authorid,
                pq_subject: selectedSubject.value,
                pq_topic: selectedTopic.value,
                pq_subtopic: selectedSubTopic.value
            };
    
            const response = await put(`assessmentquiz/${id}`, updateData);
            
            if (response.statusCode === 200) {
                toast.success("Quiz Updated Successfully", {
                    onClose: () => {
                        window.location.href = '/assessments';
                    }
                });
            } else {
                toast.error("Failed to update quiz");
            }
        } catch (error) {
            console.error('Error updating quiz:', error);
            toast.error("Error updating quiz");
        }
    };
    
    const handleSubjectChange = (selectedOption) => {
        setSelectedSubject(selectedOption);
        setFormData((prevState) => ({
            ...prevState,
            pq_subject: selectedOption.value
        }));
        setExistingTopics([]); 
        if (selectedOption.value) {
            fetchTopics(selectedOption.value);
        }
    };
    
    const handleTopicChange = (selectedOption) => {
        setSelectedTopic(selectedOption);
        setFormData((prevState) => ({
            ...prevState,
            pq_topic: selectedOption.value
        }));
        fetchSubTopics(selectedOption.value);
    };
    
    const handleSubTopicChange = (selectedOption) => {
        setSelectedSubTopic(selectedOption);
        setFormData((prevState) => ({
            ...prevState,
            pq_subtopic: selectedOption.value
        }));
    };
    

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const difficultyOptions = [
        { value: null, label: "Select Difficulty Level" },
        ...Array.from({ length: 11 }, (_, level) => ({
            value: level,
            label: level.toString()
        }))
    ];

    return(
        <DashboardContent pageTitle="Update Practice Quiz">
            <Row>
                <Col md={12}>
                    <div className="card dashboard-card-ten">
                        <div className="card-body">
                            <div className="student-info">
                                <Form onSubmit={handleSubmit} id="createRole" className="">
                                    <Row>
                                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Select Course</Form.Label>
                                            <Select
                                                value={existingCourses.find(option => option.value === formData.course) || null}
                                                options={existingCourses}
                                                placeholder="Select Course"
                                                isSearchable
                                                onChange={handleCourseChange}
                                                required
                                            />
                                        </Col>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Select Subject</Form.Label>
                                            <Select
                                                value={existingSubjects.find(option => option.value === formData.pq_subject) || null}
                                                options={existingSubjects}
                                                placeholder="Select Subject"
                                                isSearchable
                                                selected={formData.pq_subject}
                                                onChange={handleSubjectChange}
                                                className='selectfield'
                                                required
                                            />
                                        </Col>
                                        </Row>
                                        <Row>
                                            
                                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Quiz Name</Form.Label>                                    
                                            <Form.Control 
                                                type="text" 
                                                id="title" 
                                                name="title" 
                                                value={formData.title || ''}
                                                onChange={handleChange} 
                                                required 
                                            />
                                        </Col>
                                        </Row>
                                        {/* <Row>
                                        
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Select Topic</Form.Label>
                                            <Select
                                                value={existingTopics.find(option => option.value === formData.pq_topic) || null}
                                                options={existingTopics}
                                                placeholder="Select Topic"
                                                isSearchable
                                                onChange={handleTopicChange}
                                                isDisabled={!formData.pq_subject} // Disable until subject is selected
                                                
                                            />
                                        </Col>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Select Sub Topic</Form.Label>
                                            <Select
                                                value={existingSubTopics.find(option => option.value === formData.pq_subtopic) || null}
                                                options={existingSubTopics}
                                                placeholder="Select Sub Topic"
                                                isSearchable
                                                onChange={handleSubTopicChange}
                                                isDisabled={!formData.pq_topic} // Disable until subject is selected
                                                
                                            />
                                        </Col>
                                        
                                    </Row>
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>No. of Questions</Form.Label>                                    
                                            <Form.Control 
                                                type="text" 
                                                id="questionscount" 
                                                name="questionscount" 
                                                value={formData.questionscount || ''} 
                                                className="form-control" 
                                                onChange={handleChange} 
                                                 
                                            />
                                        </Col>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Difficulty Level</Form.Label>
                                            <Select
                                                value={difficultyOptions.find(option => option.value === formData.difficultyLevel) || null}
                                                options={difficultyOptions}
                                                placeholder="Select Difficulty Level"
                                                onChange={(selectedOption) => setFormData({ ...formData, difficultyLevel: selectedOption?.value || null })}
                                                
                                            />
                                        </Col>
                                        </Row> */}
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">Update Practice Quiz</Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                        </div>
                    </div>
                </Col>
            </Row>
            <ToastContainer />
        </DashboardContent>
    );
}

export default EditPracticeQuiz;
