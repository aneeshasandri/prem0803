import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { get, post, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import LessonSelectField from "./LessonSelectField";
import SubjectSelect from "./SubjectSelect";
import TopicSelect from "./TopicSelect";
import SubTopicSelect from "./SubTopicSelect";
import { useLocation } from "react-router-dom";

function EditPracticeChooseTheCorrect() {
  // All state variables
  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    correct_answer: "",
  });
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
  const [selectedOptionModule, setSelectedOptionModule] = useState(null);
  const [optionsUnitModule, setOptionsUnitModule] = useState([]);
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]);
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null);
  const [optionsSubject, setOptionsSubject] = useState([]);
  const [selectedOptionSubject, setSelectedOptionSubject] = useState(null);
  const [optionsSubjectTopic, setOptionsSubjectTopic] = useState([]);
  const [selectedOptionTopic, setSelectedOptionTopic] = useState(null);
  const [optionsSubTopic, setOptionsSubTopic] = useState([]);
  const [selectedOptionSubTopic, setSelectedOptionSubTopic] = useState(null);
  const [existingAssessments, setExistingAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const location = useLocation();
  const [id, setId] = useState(null);
    useEffect(() => {
      fetchCourseOptions();
      fetchExistingAssessments();
      fetchSubjects();
      fetchTopics();
    }, []);
    const fetchExistingAssessments = async () => {
      try {
        const organizationid = localStorage.getItem("organizationid");
        const response = await get(`assessmentquiz`);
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
        const assessments = option
          .filter((assessment) => assessment.organization === organizationid && assessment.type === "Standard")
          .map((assessment) => ({
            value: assessment.id,
            label: assessment.title,
            isSelected: assessment.id === selectedAssessment
          }));
  
        setExistingAssessments(assessments);
      } catch (error) {
        console.error("Error fetching existing assessments:", error);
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
      setSelectedOptionModule(null);
      setSelectedOptionUnit(null);
      fetchCourseModuleOption(selectedOptionCourses);
      // setOptionsUnitModule([]);
      // fetchExistingAssessments(selectedOptionCourses);
    };
    const fetchCourseModuleOption = async (selectedOptionCourses) => {
      try {
        const organizationid = localStorage.getItem("organizationid");
        const response = await get(
          `coursemodule?course=${selectedOptionCourses}`
        );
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
    const handleCheckboxChange = (answer) => {
      const isChecked = selectedOptions.includes(answer);
      let updatedOptions;
    
      if (isChecked) {
        updatedOptions = selectedOptions.filter((option) => option !== answer);
      } else {
        updatedOptions = [...selectedOptions, answer];
      }
    
      setSelectedOptions(updatedOptions);
      setFormData((prevState) => ({
        ...prevState,
        correctanswer: updatedOptions,
      }));
    };
    
    // Handle module change
    const handleChangeModule = (selectedModule) => {
      // const selectedModule = event.target.value;
  
      setSelectedOptionModule(selectedModule);
      setFormData((prevState) => ({
        ...prevState,
        coursemodule: selectedModule,
      }));
  
      fetchCourseUnitOption(selectedModule);
    };
    const fetchCourseUnitOption = async (selectedOptionModule) => {
      try {
        const organizationid = localStorage.getItem("organizationid");
        const response = await get(
          `coursechapter?courseModule=${selectedOptionModule}`
        );
  
        const options = response.response
          .map((unit) => {
            if (unit.organization === organizationid) {
              // if (unit.organization === organizationid) {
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
    // Handle unit change
    const handleChangeUnit = (selectedUnit) => {
      // const selectedUnit = event.target.value;
  
      setSelectedOptionUnit(selectedUnit);
      setFormData((prevState) => ({
        ...prevState,
        coursechapter: selectedUnit,
      }));
      fetchCourseLessonOption(selectedUnit);
    };
    const fetchCourseLessonOption = async (selectedOptionUnit) => {
      try {
        const organizationid = localStorage.getItem("organizationid");
        const response = await get(`lms?courseChapter=${selectedOptionUnit}`);
        const options = response.response
          .map((lesson) => {
            if (lesson.organization === organizationid) {
              return {
                value: lesson.id,
                label: lesson.lesson_title,
              };
            }
            return null;
          })
          .filter(Boolean);
        setOptionsLessonUnit(options);
      } catch (error) {
        console.error("Error fetching Module options:", error);
      }
    };
    const handleChangeLesson = (selectedLesson) => {
      // const selectedLesson = event.target.value;
  
      setSelectedOptionLesson(selectedLesson);
      setFormData((prevState) => ({
        ...prevState,
        lms: selectedLesson,
      }));
    };
  const [checkTimeout, setCheckTimeout] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  
    if (name === 'shortquestion' && value) {
      // Clear any existing timeout
      if (checkTimeout) clearTimeout(checkTimeout);
      
      // Set new timeout
      const newTimeout = setTimeout(async () => {
        const response = await get('assessment');
        const existingQuestions = response.response.filter(question => question.organization?.id === localStorage.getItem('organizationid'));
        
        const isDuplicate = existingQuestions.some(
          question => question.shortquestion?.toLowerCase() === value.toLowerCase()
        );
  
        if (isDuplicate) {
          toast.error('This short question already exists. Please use a unique question.');
        }
      }, 500); // Wait 500ms after user stops typing
  
      setCheckTimeout(newTimeout);
    }
  };
  
    const handleEditorChange = (name, content) => {
      setFormData((prevState) => ({
        ...prevState,
        [name]: content,
      }));
    };
    const handleAssessmentChange = (selectedAssessment, event) => {
      if (event) {
        event.stopPropagation(); // Stop event propagation
      }
      setSelectedAssessment(selectedAssessment.value);
      setFormData((prevState) => ({
        ...prevState,
        assessmentQuiz: selectedAssessment.value,
      }));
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
  
    const handleModuleSubmit = async (e, filter) => {
      e.preventDefault();
      const organizationid = localStorage.getItem("organizationid");
      // const courseId = selectedOptionCourses?.value;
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

              setSelectedOptionUnit(null);
              handleChangeUnit(selectedOptionUnit);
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
    const handleUnitSubmit = async (e, filter) => {
      e.preventDefault();
      const organizationid = localStorage.getItem("organizationid");
      // const moduleId = selectedOptionModule?.value;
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
    const handleQuizSubmit = () => {
      fetchExistingAssessments(selectedOptionCourses);
    };
    const authorid = localStorage.getItem("authorid");
  

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const questionId = searchParams.get("id");
    setId(questionId);
    if (questionId) {
      fetchQuestionData(questionId);
    }
    fetchCourseOptions();
    fetchExistingAssessments();
    fetchSubjects();
  }, [location.search]);

  const fetchQuestionData = async (questionId) => {
    try {
      const response = await get(`assessment/${questionId}`);
      const questionData = response.response;
          // Set selected course first
    setSelectedOptionCourses(questionData.course?.id);
    
    // Then fetch and set module options
    await fetchCourseModuleOption(questionData.course?.id);
    setSelectedOptionModule(questionData.coursemodule?.id);
    
    // Then fetch and set unit options 
    await fetchCourseUnitOption(questionData.coursemodule?.id);
    setSelectedOptionUnit(questionData.coursechapter?.id);

    await fetchExistingAssessments(questionData.course?.id);
    debugger
    setSelectedAssessment(questionData.assessmentQuiz ? { value: questionData.assessmentQuiz?.id, label: questionData.assessmentQuiz.title } : null);

    // setSelectedAssessment(questionData.assessmentQuiz?.id);

      setFormData({
        ...questionData,
        question: questionData.question,
        Answer1: questionData.answer1,
        Answer2: questionData.answer2,
        Answer3: questionData.answer3,
        Answer4: questionData.answer4,
        Answer5: questionData.answer5,
        shortquestion: questionData.shortquestion,
        difficultyLevel: questionData.difficultyLevel,
        explanation: questionData.explanation,
        coursemodule: questionData.coursemodule?.id,  // Ensure this is set
        coursechapter: questionData.coursechapter?.id,
        assessmentQuiz: questionData.assessmentQuiz?.id

      });

      setSelectedOptions(questionData.correctanswer || []);
      setSelectedOptionCourses(questionData.course?.id);
      setSelectedOptionModule(questionData.coursemodule?.id);
      setSelectedOptionUnit(questionData.coursechapter?.id);
      setSelectedOptionLesson(questionData.lms?.id);
      setSelectedAssessment(questionData.assessmentQuiz?.id);
      setSelectedOptionSubject(questionData.pq_subject);
      setSelectedOptionTopic(questionData.pq_topic);
      setSelectedOptionSubTopic(questionData.pq_subtopic);

      await fetchCourseModuleOption(questionData.course);
      await fetchCourseUnitOption(questionData.coursemodule);
      await fetchCourseLessonOption(questionData.coursechapter);
      await fetchSubjectTopicOption(questionData.pq_subject);
      await fetchSubTopicOption(questionData.pq_topic);
    } catch (error) {
      console.error('Error fetching question data:', error);
      toast.error('Error loading question data');
    }
  };

  // Copy all the fetch and handle functions from CreatePracticeChooseTheCorrect
  // Include fetchCourseOptions, handleChangeCourses, fetchCourseModuleOption, etc.

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const roleid = localStorage.getItem("roleid");
      const roletype = localStorage.getItem("roletype");
      const organizationid = localStorage.getItem("organizationid");
      
      const formDataWithAnswer = {
        ...formData,
        correct_answer: selectedOption,
        type: "multipleChoice",
        role: roleid,
        organization: organizationid,
        updatedBy: localStorage.getItem("authorid")
      };

      const responseData = await put(`assessment/${id}`, formDataWithAnswer);
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/questionbank";
          },
        });
      }
    } catch (error) {
      toast.error("Failed to update question");
      console.error("Error updating question:", error);
    }
  };

 const handleLessonSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const moduleId = selectedOptionModule?.value;
    if (!selectedOptionUnit) {
      toast.error('Please select a Unit before creating a Lesson');
      return;
    }
    
    try {      
      const response = await post('/lms', { lesson_title: filter, organization: organizationid, course: selectedOptionCourses, courseModule: selectedOptionModule, courseChapter: selectedOptionUnit  });
      if (response.statusCode === 201) {
        toast.success('New Lesson added successfully',{
          onClose: () => {
            debugger
            fetchUnitLessonOptionfilter(selectedOptionUnit, filter);
          }
        });
      } else {
        toast.error('Failed to add new Unit');
      }
    } catch (error) {
      console.error('Error adding new Unit:', error);
      toast.error('Failed to add new Unit');
    }
  };
  const fetchUnitLessonOptionfilter = async (unitId, filter) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`lms?courseChapter=${unitId}`);
      const options = response.response
        .map((unit) => {
          if (unit.organization === organizationid) {
            return {
              value: unit.id,
              label: unit.lesson_title,
              isselected: unit.lesson_title === filter
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsLessonUnit(options);
      
      const selectedLesson = options.find(Unit => Unit.label === filter || Unit.value === filter);
  
      if (selectedLesson) {
        setSelectedOptionUnit(selectedLesson?.value); 
        setFormData(prevState => ({
          ...prevState,
          lms: selectedLesson?.value
        }));
      }
    } catch (error) {
      console.error('Error fetching Unit options:', error);
    }
  };
  const fetchSubjects = async () => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(
        `pqsubject`
      );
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
      console.error("Error fetching Module options:", error);
    }
  };
  const fetchTopics = async (selectedOptionSubject) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(
        `pqtopic`
      );
      const options = response.response
      .filter(item => item.pqsubject?.id === selectedOptionSubject)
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
        debugger
      setOptionsSubjectTopic(options);
    } catch (error) {
      console.error("Error fetching Module options:", error);
    }
  };
  
  const handleSubjectSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const courseId = selectedOptionCourses?.value;
    // if (!selectedOptionCourses) {
    //   toast.error("Please select a course before creating a Subject");
    //   return;
    // }

    try {
      const response = await post("/pqsubject", {
        title: filter,
        organization: organizationid,
        // course: selectedOptionCourses,
        academicYear: localStorage.getItem("academicYear")
      });
      if (response.statusCode === 201) {
        toast.success("New Subject added successfully", {
          onClose: () => {
            fetchSubjectOptionfilter(filter);
            setSelectedOptionTopic(null);
            handleChangeTopic(selectedOptionTopic);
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
  const fetchSubjectOptionfilter = async ( filter) => {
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
    // Handle module change
    const handleChangeSubject = (selectedSubject) => {
        // const selectedModule = event.target.value;
    
        setSelectedOptionSubject(selectedSubject);
        setFormData((prevState) => ({
          ...prevState,
          pq_subject: selectedSubject,
        }));
    
        fetchSubjectTopicOption(selectedSubject);
      };
      const fetchSubjectTopicOption = async (selectedOptionSubject) => {
        try {
          const organizationid = localStorage.getItem("organizationid");
          const response = await get(
            `pqtopic`
          );
    
          const options = response.response
            .filter((item) => item.organization === organizationid)
            .map((item) => {
              if (item.pq_subject?.id === selectedOptionSubject) {
                // if (unit.organization === organizationid) {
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
          console.error("Error fetching Unit options:", error);
        }
      };
      const handleChangeTopic = (selectedTopic) => {
        setSelectedOptionTopic(selectedTopic);
        setFormData((prevState) => ({
          ...prevState,
          pq_topic: selectedTopic,
        }));
        fetchSubTopicOption(selectedTopic); // Add this line
      };
      
      const handleTopicSubmit = async (e, filter) => {
        e.preventDefault();
        const organizationid = localStorage.getItem("organizationid");
        const subjectId = selectedOptionSubject?.value;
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
            toast.success("New Toic added successfully", {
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
      
      const fetchTopicOptionfilter = async ( filter) => {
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
            debugger
          setOptionsSubjectTopic(options);
          const selectedTopic = options.find(
            (item) => item.label === filter || item.value === filter
          );
    
          if (selectedTopic) {
            debugger
            setSelectedOptionTopic(selectedTopic.value);
            setFormData((prevState) => ({
              ...prevState,
              pq_topic: selectedTopic.value,
            }));
          }
        } catch (error) {
          console.error("Error fetching TOpic options:", error);
        }
      };

// Add this function to fetch subtopics based on selected topic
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

// Add handler for subtopic changes
const handleChangeSubTopic = (selectedSubTopic) => {
  setSelectedOptionSubTopic(selectedSubTopic);
  setFormData((prevState) => ({
    ...prevState,
    pq_subtopic: selectedSubTopic,
  }));
};

// Add function to handle new subtopic creation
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

// Add function to filter subtopics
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
  return (
    <DashboardContent pageTitle="Edit Practice Question - Choose The Correct Answer">
      <Row>
        <Col md={12}>
          <div className="student-info hidecheckox">
          <Form onSubmit={handleSubmit} id="editQuestion" className="mt-5">
              <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Course:</Form.Label>
                  <SelectField
                    options={optionsCourses}
                    placeholder="Select Course"
                    onChange={handleChangeCourses}
                    selected={selectedOptionCourses} // Add this
                    required
                  />
                </Col>
              </Row>
              <Row>
                {selectedOptionCourses && ( // Render module select box only if course is selected
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* <Form.Label>Module:</Form.Label> */}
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
                {selectedOptionModule && ( // Render unit select box only if module is selected */} */}
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* <Form.Label>Unit:</Form.Label> */}
                    {/* <SelectField options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} /> */}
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
                {selectedOptionUnit && ( // Render unit select box only if module is selected */} */}
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <LessonSelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={formData.lms} isSearchable handleLessonSubmit={handleLessonSubmit}></LessonSelectField>

                    {/* <Form.Label>Lesson:</Form.Label>
                    <SelectField
                      options={optionsLessonUnit}
                      placeholder="Select Lesson"
                      onChange={handleChangeLesson}
                    /> */}
                    {/* <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={formData.coursechapter} isSearchable handleUnitSubmit={handleUnitSubmit}/> */}
                  </Col>
                )}
                <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                  <Form.Label>Assessment Title:</Form.Label>

                  <SelectFieldQuiz
                    options={existingAssessments}
                    value={selectedAssessment}
                    selectedAssessment={selectedAssessment}
                    handleAssessmentChange={handleAssessmentChange}
                    isSearchable
                    selectedOptionCourses={selectedOptionCourses}
                    selectedOptionModule={selectedOptionModule}
                    selectedOptionUnit={selectedOptionUnit}
                    selectedOptionLesson={selectedOptionLesson}
                    handleQuizSubmit={handleQuizSubmit}
                    placeholder="Select a Quiz"
                  />
                </Col>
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
                <Col md={12} className="form-group">
                  <Form.Group controlId="question">
                    <Form.Label>Short Question</Form.Label>
                    <Form.Control className="form-control" name="shortquestion" placeholder="Enter Short Form of Question" type="text" value={formData.shortquestion} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={12} className="form-group">
                  <Form.Group controlId="question">
                    <Form.Label>Question</Form.Label>
                    <QuillEditor
                      name="question"
                      value={formData.question}
                      onChange={(content) =>
                        handleEditorChange("question", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 1</Form.Label>
                    <QuillEditor
                      name="answer1"
                      value={formData.answer1}
                      onChange={(content) =>
                        handleEditorChange("answer1", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 2</Form.Label>
                    <QuillEditor
                      name="answer2"
                      value={formData.answer2}
                      onChange={(content) =>
                        handleEditorChange("answer2", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 3</Form.Label>
                    <QuillEditor
                      name="answer3"
                      value={formData.answer3}
                      onChange={(content) =>
                        handleEditorChange("answer3", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 4</Form.Label>
                    <QuillEditor
                      name="answer4"
                      value={formData.answer4}
                      onChange={(content) =>
                        handleEditorChange("answer4", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                  <Form.Group>
                    <Form.Label>Answer 5</Form.Label>
                    <QuillEditor
                      name="answer5"
                      value={formData.answer5}
                      onChange={(content) =>
                        handleEditorChange("answer5", content)
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                      <Form.Label>Correct Answer</Form.Label>
                      {["Answer1", "Answer2", "Answer3", "Answer4", "Answer5"].map((answer, index) => (
                    <Form.Check
                      key={index}
                      type="checkbox"
                      label={answer}
                      id={answer}
                      checked={selectedOptions.includes(answer)}
                      onChange={() => handleCheckboxChange(answer)}
                    />
                  ))}
                    </Col>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Group className="form-group">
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
                      required
                    >
                      <option value="">Select Difficulty Level</option>
                      {[...Array(11).keys()].map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                  <Form.Group controlId="explanation">
                    <Form.Label>Explanation</Form.Label>
                    <QuillEditor
                      name="explanation"
                      value={formData.explanation}
                      onChange={(content) =>
                        handleEditorChange("explanation", content)
                      }
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                <Button
                    type="submit"
                    className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                  >
                    Update Question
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

export default EditPracticeChooseTheCorrect;
