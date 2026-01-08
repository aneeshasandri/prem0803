import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { post, get } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import React, { useState, useEffect } from "react";
import Select from "react-select";

function RandomQuiz(){
    const [formData, setFormData] = useState({});
    const [existingAssessments, setExistingAssessments] = useState([]); 
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [standardQuizQuestions, setStandardQuizQuestions] = useState([]);
    // NEW: Draft and Publish state
    const [isDraft, setIsDraft] = useState(false);
    const [isPublished, setIsPublished] = useState(false);
    
    const authorid = localStorage.getItem("authorid");

    useEffect(() => {
        fetchExistingAssessments();
    }, []);

    const fetchExistingAssessments = async () => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`assessmentquiz`);
            const assessments = response.response
                .filter((assessment) => assessment.organization === organizationid && assessment.type === 'Standard')
                .map((assessment) => ({
                    value: assessment.id,
                    label: assessment.title,
                    courseId: assessment.course?.id,
                    questions: assessment.questions || [] // Store questions from standard quiz
                }));
            
            setExistingAssessments([{ value: null, label: "Select a Quiz" }, ...assessments]);
        } catch (error) {
            console.error('Error fetching existing assessments:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleAssessmentChange = (selectedOption) => {
        if (!selectedOption || !selectedOption.value) {
            setSelectedAssessment(null);
            setStandardQuizQuestions([]);
            setFormData((prevState) => ({
                ...prevState,
                assessmentQuiz: null,
                assessmentQuizTitle: null,
                standardCourseId: null
            }));
            return;
        }

        setSelectedAssessment(selectedOption.value);
        
        // Store the questions from the selected standard quiz
        const questions = selectedOption.questions || [];
        setStandardQuizQuestions(questions);
        
        setFormData((prevState) => ({
            ...prevState,
            assessmentQuiz: selectedOption.value,
            assessmentQuizTitle: selectedOption.label,
            standardCourseId: selectedOption.courseId
        }));
    };

    const handleDifficultyLevelChange = (selectedOption) => {
        setFormData((prevState) => ({
            ...prevState,
            difficultyLevel: selectedOption?.value?.toString() || null,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // NEW: Validation for Draft/Publish
        if (!isDraft && !isPublished) {
            toast.error('Please select either Draft or Publish before submitting.');
            return;
        }
        
        try {
            const organizationid = localStorage.getItem("organizationid");
            const questionsCount = parseInt(formData.questionscount) || 0;
            
            // Validate that we have enough questions
            if (standardQuizQuestions.length === 0) {
                toast.error("Selected quiz has no questions!");
                return;
            }
            
            if (questionsCount > standardQuizQuestions.length) {
                toast.error(`Selected quiz only has ${standardQuizQuestions.length} questions. Please enter a lower number.`);
                return;
            }

            // Filter questions by difficulty level if specified
            let availableQuestions = [...standardQuizQuestions];
            
            if (formData.difficultyLevel !== null && formData.difficultyLevel !== undefined) {
                availableQuestions = standardQuizQuestions.filter(
                    q => q.difficultyLevel?.toString() === formData.difficultyLevel.toString()
                );
                
                if (availableQuestions.length === 0) {
                    toast.error(`No questions found with difficulty level ${formData.difficultyLevel}`);
                    return;
                }
                
                if (questionsCount > availableQuestions.length) {
                    toast.error(`Only ${availableQuestions.length} questions available with difficulty level ${formData.difficultyLevel}`);
                    return;
                }
            }

            // Randomly select questions
            const shuffled = availableQuestions.sort(() => 0.5 - Math.random());
            const selectedQuestions = shuffled.slice(0, questionsCount);

            // Create random quiz with selected questions
            const quizResponse = await post("assessmentquiz", {
                title: formData.title,
                questionscount: questionsCount,
                assessmentQuiz: formData.assessmentQuiz,
                assessmentQuizTitle: formData.assessmentQuizTitle,
                standardCourseId: formData.standardCourseId,
                difficultyLevel: formData.difficultyLevel,
                timer: formData.timer,
                questions: selectedQuestions, // Attach the randomly selected questions
                organization: organizationid,
                type: "Random",
                createdBy: authorid,
                academicYear: localStorage.getItem("academicYear"),
                // NEW: Draft and Publish fields
                isDraft: isDraft,
                isPublished: isPublished,
                status: isPublished
            });

            if(quizResponse.statusCode === 201){
                toast.success("Random Quiz Created Successfully", {
                    onClose: () => {
                        window.location.href = '/assessments';
                    },
                });
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error("Error creating random quiz");
        }
    };

    const options = [
        { value: null, label: "Select Difficulty Level" },
        ...Array.from({ length: 11 }, (_, level) => ({
            value: level,
            label: level.toString()
        }))
    ];

    return(
        <DashboardContent pageTitle="Create Random Quiz">
            <Row>
                <Col md={12}>
                    <div className="card dashboard-card-ten">
                        <div className="card-body">
                            <div className="student-info">
                                <Form onSubmit={handleSubmit} id="createRole">
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Create a Quiz Name</Form.Label>                                    
                                            <Form.Control 
                                                type="text" 
                                                id="title" 
                                                name="title" 
                                                className="form-control" 
                                                onChange={handleChange} 
                                                required 
                                            />
                                        </Col>
                                        
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>No. of Questions</Form.Label>                                    
                                            <Form.Control 
                                                type="number" 
                                                id="questionscount" 
                                                name="questionscount" 
                                                className="form-control" 
                                                onChange={handleChange} 
                                                min="1"
                                                required 
                                            />
                                            {standardQuizQuestions.length > 0 && (
                                                <Form.Text className="text-muted">
                                                    Available: {standardQuizQuestions.length} questions
                                                </Form.Text>
                                            )}
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Select Standard Quiz</Form.Label>
                                            <Select
                                                value={existingAssessments.find(option => option.value === formData.assessmentQuiz) || null}
                                                options={existingAssessments}
                                                placeholder="Select a Quiz"
                                                isSearchable
                                                onChange={handleAssessmentChange}
                                                required
                                            />
                                        </Col>
                                        
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Difficulty Level (Optional)</Form.Label>
                                            <Select
                                                value={options.find(option => option.value === formData.difficultyLevel) || null}
                                                options={options}
                                                placeholder="Select Difficulty Level"
                                                onChange={handleDifficultyLevelChange}
                                            />
                                        </Col>
                                        
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Timer (in minutes)</Form.Label>
                                            <Form.Control
                                                type="number"
                                                placeholder="Enter quiz timer"
                                                value={formData.timer || ''}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        timer: e.target.value,
                                                    })
                                                }
                                                min="1"
                                                required
                                            />
                                        </Col>
                                    </Row>
                                    {/* NEW: Draft and Publish Radio Buttons */}
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Draft:</Form.Label>
                                            <Form.Check 
                                                type="radio" 
                                                name="draftorpublish"
                                                checked={isDraft} 
                                                onChange={(e) => {
                                                    setIsDraft(e.target.checked);
                                                    if (e.target.checked) {
                                                        setIsPublished(false);
                                                    }
                                                }} 
                                            />
                                        </Col>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Form.Label>Publish:</Form.Label>
                                            <Form.Check 
                                                type="radio"
                                                name="draftorpublish"
                                                checked={isPublished} 
                                                onChange={(e) => {
                                                    setIsPublished(e.target.checked);
                                                    if (e.target.checked) {
                                                        setIsDraft(false);
                                                    }
                                                }} 
                                            />
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                            <Button 
                                                type="submit" 
                                                className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                                                disabled={!selectedAssessment}
                                            >
                                                Create Random Quiz
                                            </Button>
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

export default RandomQuiz;