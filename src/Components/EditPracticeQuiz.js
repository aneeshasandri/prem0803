import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { post, get, put } from './rest';
import { ToastContainer, toast } from 'react-toastify';
import React, { useState, useEffect } from "react";
import { useLocation } from 'react-router-dom';
import SelectField from "./SelectField";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import SubjectSelect from "./SubjectSelect";
import TopicSelect from "./TopicSelect";
import SubTopicSelect from "./SubTopicSelect";

function EditPracticeQuiz() {
    const [formData, setFormData] = useState({
        title: '',
        questionscount: '',
        difficultyLevel: ''
    });
    const [optionsCourses, setOptionsCourse] = useState([]);
    const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
    const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
    const [selectedOptionModule, setSelectedOptionModule] = useState(null);
    const [optionsUnitModule, setOptionsUnitModule] = useState([]);
    const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
    const [optionsSubject, setOptionsSubject] = useState([]);
    const [selectedOptionSubject, setSelectedOptionSubject] = useState(null);
    const [optionsSubjectTopic, setOptionsSubjectTopic] = useState([]);
    const [selectedOptionTopic, setSelectedOptionTopic] = useState(null);
    const [optionsSubTopic, setOptionsSubTopic] = useState([]);
    const [selectedOptionSubTopic, setSelectedOptionSubTopic] = useState(null);
    
    const authorid = localStorage.getItem("authorid");
    const [id, setId] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const quizId = searchParams.get("id");
        setId(quizId);
        if (quizId) {
            fetchCourseOptions();
            fetchSubjects();
            fetchQuiz(quizId);
        }
    }, [location.search]);

    const fetchQuiz = async (quizId) => {
        try {
            const response = await get(`assessmentquiz/${quizId}`);
            const quizData = response.response;
            
            setFormData({
                title: quizData.title || '',
                questionscount: quizData.questionscount || '',
                difficultyLevel: quizData.difficultyLevel || '',
                course: quizData.course || null,
                coursemodule: quizData.coursemodule || null,
                coursechapter: quizData.coursechapter || null,
                pq_subject: quizData.pq_subject || null,
                pq_topic: quizData.pq_topic || null,
                pq_subtopic: quizData.pq_subtopic || null
            });

            // Set course
            if (quizData.course) {
                setSelectedOptionCourses(quizData.course);
                await fetchCourseModuleOption(quizData.course);
            }

            // Set module
            if (quizData.coursemodule) {
                setSelectedOptionModule(quizData.coursemodule);
                await fetchCourseUnitOption(quizData.coursemodule);
            }

            // Set unit
            if (quizData.coursechapter) {
                setSelectedOptionUnit(quizData.coursechapter);
            }

            // Set subject
            if (quizData.pq_subject) {
                setSelectedOptionSubject(quizData.pq_subject);
                await fetchSubjectTopicOption(quizData.pq_subject);
            }

            // Set topic
            if (quizData.pq_topic) {
                setSelectedOptionTopic(quizData.pq_topic);
                await fetchSubTopicOption(quizData.pq_topic);
            }

            // Set subtopic
            if (quizData.pq_subtopic) {
                setSelectedOptionSubTopic(quizData.pq_subtopic);
            }

        } catch (error) {
            console.error('Error fetching quiz:', error);
        }
    };

    const fetchCourseOptions = async () => {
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
            setOptionsCourse(options);
        } catch (error) {
            console.error("Error fetching Courses options:", error);
        }
    };

    const handleChangeCourses = (selectedOptionCourses) => {
        setSelectedOptionCourses(selectedOptionCourses);
        setFormData((prevState) => ({
            ...prevState,
            course: selectedOptionCourses,
        }));
        fetchCourseModuleOption(selectedOptionCourses);
        setOptionsUnitModule([]);
        setSelectedOptionModule(null);
        setSelectedOptionUnit(null);
    };

    const fetchCourseModuleOption = async (selectedOptionCourses) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`coursemodule?course=${selectedOptionCourses}`);
            const options = response.response
                .map((module) => {
                    if (module.organization === organizationid) {
                        return {
                            value: module.id,
                            label: module.title,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsModuleCourse(options);
        } catch (error) {
            console.error("Error fetching Module options:", error);
        }
    };

    const handleChangeModule = (selectedModule) => {
        setSelectedOptionModule(selectedModule);
        setFormData((prevState) => ({
            ...prevState,
            coursemodule: selectedModule,
        }));
        fetchCourseUnitOption(selectedModule);
        setSelectedOptionUnit(null);
    };

    const fetchCourseUnitOption = async (selectedOptionModule) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`coursechapter?courseModule=${selectedOptionModule}`);
            const options = response.response
                .map((unit) => {
                    if (unit.organization === organizationid) {
                        return {
                            value: unit.id,
                            label: unit.title,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsUnitModule(options);
        } catch (error) {
            console.error("Error fetching Unit options:", error);
        }
    };

    const handleChangeUnit = (selectedUnit) => {
        setSelectedOptionUnit(selectedUnit);
        setFormData((prevState) => ({
            ...prevState,
            coursechapter: selectedUnit,
        }));
    };

    const fetchSubjects = async () => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqsubject`);
            const options = response.response
                .map((item) => {
                    if (item.organization?.id === organizationid) {
                        return {
                            value: item.id,
                            label: item.title,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubject(options);
        } catch (error) {
            console.error("Error fetching Subject options:", error);
        }
    };

    const handleChangeSubject = (selectedSubject) => {
        setSelectedOptionSubject(selectedSubject);
        setFormData((prevState) => ({
            ...prevState,
            pq_subject: selectedSubject,
        }));
        fetchSubjectTopicOption(selectedSubject);
        setSelectedOptionTopic(null);
        setSelectedOptionSubTopic(null);
        setOptionsSubjectTopic([]);
        setOptionsSubTopic([]);
    };

    const fetchSubjectTopicOption = async (selectedOptionSubject) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqtopic`);
            const options = response.response
                .filter((item) => item.organization === organizationid)
                .map((item) => {
                    if (item.pq_subject?.id === selectedOptionSubject) {
                        return {
                            value: item.id,
                            label: item.title,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubjectTopic(options);
        } catch (error) {
            console.error("Error fetching Topic options:", error);
        }
    };

    const handleChangeTopic = (selectedTopic) => {
        setSelectedOptionTopic(selectedTopic);
        setFormData((prevState) => ({
            ...prevState,
            pq_topic: selectedTopic,
        }));
        fetchSubTopicOption(selectedTopic);
        setSelectedOptionSubTopic(null);
        setOptionsSubTopic([]);
    };

    const fetchSubTopicOption = async (selectedOptionTopic) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqsubtopic`);
            const options = response.response
                .filter((item) => item.pq_topic?.id === selectedOptionTopic)
                .map((item) => {
                    if (item.organization === organizationid) {
                        return {
                            value: item.id,
                            label: item.title,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubTopic(options);
        } catch (error) {
            console.error("Error fetching SubTopic options:", error);
        }
    };

    const handleChangeSubTopic = (selectedSubTopic) => {
        setSelectedOptionSubTopic(selectedSubTopic);
        setFormData((prevState) => ({
            ...prevState,
            pq_subtopic: selectedSubTopic,
        }));
    };

    const handleModuleSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");
        if (!selectedOptionCourses) {
            toast.error("Please select a course before creating a module");
            return;
        }

        try {
            const response = await post("/coursemodule", {
                title: filter,
                organization: organizationid,
                course: selectedOptionCourses,
                academicYear: localStorage.getItem("academicYear")
            });
            if (response.statusCode === 201) {
                toast.success("New module added successfully", {
                    onClose: () => {
                        fetchCourseModuleOptionfilter(selectedOptionCourses, filter);
                    },
                });
            } else {
                toast.error("Failed to add new module");
            }
        } catch (error) {
            console.error("Error adding new module:", error);
            toast.error("Failed to add new module");
        }
    };

    const fetchCourseModuleOptionfilter = async (courseId, filter) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`coursemodule?course=${courseId}`);
            const options = response.response
                .map((module) => {
                    if (module.organization === organizationid) {
                        return {
                            value: module.id,
                            label: module.title,
                            isselected: module.title === filter,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsModuleCourse(options);
            const selectedModule = options.find(
                (module) => module.label === filter || module.value === filter
            );

            if (selectedModule) {
                setSelectedOptionModule(selectedModule.value);
                setFormData((prevState) => ({
                    ...prevState,
                    coursemodule: selectedModule.value,
                }));
            }
        } catch (error) {
            console.error("Error fetching Module options:", error);
        }
    };

    const handleUnitSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");
        if (!selectedOptionModule) {
            toast.error("Please select a Module before creating a Unit");
            return;
        }

        try {
            const response = await post("/coursechapter", {
                title: filter,
                organization: organizationid,
                courseModule: selectedOptionModule,
                academicYear: localStorage.getItem("academicYear")
            });
            if (response.statusCode === 201) {
                toast.success("New Unit added successfully", {
                    onClose: () => {
                        fetchCourseUnitOptionfilter(selectedOptionModule, filter);
                    },
                });
            } else {
                toast.error("Failed to add new Unit");
            }
        } catch (error) {
            console.error("Error adding new Unit:", error);
            toast.error("Failed to add new Unit");
        }
    };

    const fetchCourseUnitOptionfilter = async (moduleId, filter) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`coursechapter?courseModule=${moduleId}`);
            const options = response.response
                .map((unit) => {
                    if (unit.organization === organizationid) {
                        return {
                            value: unit.id,
                            label: unit.title,
                            isselected: unit.title === filter,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsUnitModule(options);

            const selectedUnit = options.find(
                (Unit) => Unit.label === filter || Unit.value === filter
            );

            if (selectedUnit) {
                setSelectedOptionUnit(selectedUnit.value);
                setFormData((prevState) => ({
                    ...prevState,
                    coursechapter: selectedUnit.value,
                }));
            }
        } catch (error) {
            console.error("Error fetching Unit options:", error);
        }
    };

    const handleSubjectSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");

        try {
            const response = await post("/pqsubject", {
                title: filter,
                organization: organizationid,
                academicYear: localStorage.getItem("academicYear")
            });
            if (response.statusCode === 201) {
                toast.success("New Subject added successfully", {
                    onClose: () => {
                        fetchSubjectOptionfilter(filter);
                        setSelectedOptionTopic(null);
                        setSelectedOptionSubTopic(null);
                    },
                });
            } else {
                toast.error("Failed to add new Subject");
            }
        } catch (error) {
            console.error("Error adding new Subject:", error);
            toast.error("Failed to add new Subject");
        }
    };

    const fetchSubjectOptionfilter = async (filter) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqsubject`);
            const options = response.response
                .map((item) => {
                    if (item.organization?.id === organizationid) {
                        return {
                            value: item.id,
                            label: item.title,
                            isselected: item.title === filter,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubject(options);
            const selectedSubject = options.find(
                (item) => item.label === filter || item.value === filter
            );

            if (selectedSubject) {
                setSelectedOptionSubject(selectedSubject.value);
                setFormData((prevState) => ({
                    ...prevState,
                    pq_subject: selectedSubject.value,
                }));
            }
        } catch (error) {
            console.error("Error fetching Subject options:", error);
        }
    };

    const handleTopicSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");
        if (!selectedOptionSubject) {
            toast.error("Please select a Subject before creating a Topic");
            return;
        }

        try {
            const response = await post("/pqtopic", {
                title: filter,
                organization: organizationid,
                pq_subject: selectedOptionSubject,
                academicYear: localStorage.getItem("academicYear")
            });
            if (response.statusCode === 201) {
                toast.success("New Topic added successfully", {
                    onClose: () => {
                        fetchTopicOptionfilter(filter);
                    },
                });
            } else {
                toast.error("Failed to add new Topic");
            }
        } catch (error) {
            console.error("Error adding new Topic:", error);
            toast.error("Failed to add new Topic");
        }
    };

    const fetchTopicOptionfilter = async (filter) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqtopic`);
            const options = response.response
                .filter((item) => item.pq_subject?.id === selectedOptionSubject)
                .map((item) => {
                    if (item.organization === organizationid) {
                        return {
                            value: item.id,
                            label: item.title,
                            isselected: item.title === filter,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubjectTopic(options);
            const selectedTopic = options.find(
                (item) => item.label === filter || item.value === filter
            );

            if (selectedTopic) {
                setSelectedOptionTopic(selectedTopic.value);
                setFormData((prevState) => ({
                    ...prevState,
                    pq_topic: selectedTopic.value,
                }));
            }
        } catch (error) {
            console.error("Error fetching Topic options:", error);
        }
    };

    const handleSubTopicSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");
        if (!selectedOptionTopic) {
            toast.error("Please select a Topic before creating a SubTopic");
            return;
        }

        try {
            const response = await post("/pqsubtopic", {
                title: filter,
                organization: organizationid,
                pq_topic: selectedOptionTopic,
                pq_subject: selectedOptionSubject,
                academicYear: localStorage.getItem("academicYear")
            });
            if (response.statusCode === 201) {
                toast.success("New SubTopic added successfully", {
                    onClose: () => {
                        fetchSubTopicOptionfilter(filter);
                    },
                });
            } else {
                toast.error("Failed to add new SubTopic");
            }
        } catch (error) {
            console.error("Error adding new SubTopic:", error);
            toast.error("Failed to add new SubTopic");
        }
    };

    const fetchSubTopicOptionfilter = async (filter) => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            const response = await get(`pqsubtopic`);
            const options = response.response
                .map((item) => {
                    if (item.organization === organizationid) {
                        return {
                            value: item.id,
                            label: item.title,
                            isselected: item.title === filter,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
            setOptionsSubTopic(options);
            const selectedSubTopic = options.find(
                (item) => item.label === filter || item.value === filter
            );

            if (selectedSubTopic) {
                setSelectedOptionSubTopic(selectedSubTopic.value);
                setFormData((prevState) => ({
                    ...prevState,
                    pq_subtopic: selectedSubTopic.value,
                }));
            }
        } catch (error) {
            console.error("Error fetching SubTopic options:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const organizationid = localStorage.getItem("organizationid");
            const updateData = {
                ...formData,
                organization: organizationid,
                type: "Practice",
                updatedBy: authorid,
                academicYear: localStorage.getItem("academicYear")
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

    return(
        <DashboardContent pageTitle="Update Practice Quiz">
            <Row>
                <Col md={12}>
                    <div className="student-info hidecheckox">
                        <Form onSubmit={handleSubmit} id="createRole" className="mt-5">
                            <Row>
                                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                    <Form.Label>Course:</Form.Label>
                                    <SelectField
                                        options={optionsCourses}
                                        placeholder="Select Course"
                                        onChange={handleChangeCourses}
                                        value={selectedOptionCourses}
                                        required
                                    />
                                </Col>
                            </Row>
                            <Row>
                                {selectedOptionCourses && (
                                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                        <CustomSelectField
                                            options={optionsModuleCourse}
                                            placeholder="Select Module"
                                            onChange={handleChangeModule}
                                            isSearchable
                                            selected={formData.coursemodule}
                                            handleModuleSubmit={handleModuleSubmit}
                                        />
                                    </Col>
                                )}
                                {selectedOptionModule && (
                                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                        <UnitSelectField
                                            options={optionsUnitModule}
                                            placeholder="Select Unit"
                                            onChange={handleChangeUnit}
                                            isSearchable
                                            selected={formData.coursechapter}
                                            handleUnitSubmit={handleUnitSubmit}
                                        />
                                    </Col>
                                )}
                                <Col md={6} xl={6} lg={6} xs={6} className="form-group">
                                    <SubjectSelect
                                        options={optionsSubject}
                                        placeholder="Select Subject"
                                        onChange={handleChangeSubject}
                                        isSearchable
                                        selected={formData.pq_subject}
                                        handleSubjectSubmit={handleSubjectSubmit}
                                    />
                                </Col>
                                <Col md={6} xl={6} lg={6} xs={6} className="form-group">
                                    <TopicSelect
                                        options={optionsSubjectTopic}
                                        placeholder="Select Topic"
                                        onChange={handleChangeTopic}
                                        isSearchable
                                        selected={formData.pq_topic}
                                        handleTopicSubmit={handleTopicSubmit}
                                    />
                                </Col>
                                <Col md={6} xl={6} lg={6} xs={6} className="form-group">
                                    <SubTopicSelect
                                        options={optionsSubTopic}
                                        placeholder="Select Sub Topic"
                                        onChange={handleChangeSubTopic}
                                        isSearchable
                                        selected={formData.pq_subtopic}
                                        handleSubTopicSubmit={handleSubTopicSubmit}
                                    />
                                </Col>
                                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                    <Form.Label>Create a Quiz Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        id="title"
                                        name="title"
                                        className="form-control"
                                        onChange={handleChange}
                                        value={formData.title}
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
                                        value={formData.questionscount}
                                    />
                                </Col>
                                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                                    <Form.Label>Difficulty Level</Form.Label>
                                    <Form.Control
                                        as="select"
                                        value={formData.difficultyLevel}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                difficultyLevel: e.target.value,
                                            })
                                        }
                                    >
                                        <option value="">Select Difficulty Level</option>
                                        {[...Array(11).keys()].map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </Form.Control>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                                    <Button
                                        type="submit"
                                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                                    >
                                        Update Practice Quiz
                                    </Button>
                                </Col>
                            </Row>
                        </Form>
                    </div>
                </Col>
            </Row>
            <ToastContainer />
        </DashboardContent>
    );
}

export default EditPracticeQuiz;