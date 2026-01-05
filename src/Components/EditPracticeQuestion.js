import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { get, post, put } from "./rest";
import { useLocation } from "react-router-dom";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import LessonSelectField from "./LessonSelectField";
import SubTopicSelect from "./SubTopicSelect";
import TopicSelect from "./TopicSelect";
import SubjectSelect from "./SubjectSelect";


function EditPracticeQuestion() {
  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    answer5: "",
    correctanswer: "",
    course:null,
    coursemodule:"",
    coursechapter:"",
    lms:"",
    assessmentQuiz:""
  });

  const [id, setId] = useState(null);
  const location = useLocation();
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]); // State for module options
  const [selectedOptionModule, setSelectedOptionModule] = useState(null); // State for selected module
  const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
  const [optionsUnitCourses, setOptionsUnitCourse] = useState([]);
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]); // State for module options
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null); // State for selected unit
  const [optionsSubject, setOptionsSubject] = useState([]);
  const [selectedOptionSubject, setSelectedOptionSubject] = useState(null);
  const [optionsSubjectTopic, setOptionsSubjectTopic] = useState([]);
  const [selectedOptionTopic, setSelectedOptionTopic] = useState(null);
  const [optionsSubTopic, setOptionsSubTopic] = useState([]);
  const [selectedOptionSubTopic, setSelectedOptionSubTopic] = useState(null);
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(null);
  const [existingAssessments, setExistingAssessments] = useState([]); 
  const [newQuizFormData, setNewQuizFormData] = useState({
    title: '',
    description:''
  });
  const [newModuleFormData, setNewModuleFormData] = useState({
    title: '',
  });
  const [newUnitFormData, setNewUnitFormData] = useState({
    title: '',
  });
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchAssessments(id);
    fetchCourseOptions();
    fetchSubjects();
  }, [location.search]);
  const authorid = localStorage.getItem("authorid");
  const fetchCourseOptions = async () => {
    const organizationid = localStorage.getItem("organizationid");

    try {
      const response = await get('courses');
const role = localStorage.getItem("roletype");
let option ="";
      if (role === 'organizationadmin') { 
 option = response.response.filter(cours=> cours.organization && cours.organization === organizationid)
} else {
 option = response.response.filter(cours=> cours.organization && cours.organization === organizationid &&
  (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
}
      const options = option.map(course => ({
        value: course?.id,
        label: course?.course_title
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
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
              isselected: module.title === filter
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsModuleCourse(options);
      const selectedModule = options.find(module => module.label === filter || module.value === filter);
  
      if (selectedModule) {
        
        setSelectedOptionModule(selectedModule.value); 
        setFormData(prevState => ({
          ...prevState,
          coursemodule: selectedModule.value
        }));
      }
    } catch (error) {
      console.error('Error fetching Module options:', error);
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
              isselected: unit.title === filter
            };
          }
          return null;
        })
        .filter(Boolean);
      setOptionsUnitModule(options);
      
      const selectedUnit = options.find(Unit => Unit.label === filter || Unit.value === filter);
  
      if (selectedUnit) {
        setSelectedOptionUnit(selectedUnit.value); 
        setFormData(prevState => ({
          ...prevState,
          coursechapter: selectedUnit.value
        }));
      }
    } catch (error) {
      console.error('Error fetching Unit options:', error);
    }
  };
  const fetchModuleOptionSelected = async (selectedCourseId, selectmodule) => {
    
      try {
        const response = await get(`coursemodule?course=${selectedCourseId}`);
        const options = response.response.map((module) => ({
          value: module.id,
          label: module.title,
          isSelected: module.id === selectmodule,
        }));
        setOptionsModuleCourse(options);
        const selectedModule = options.find(uni => uni.label === selectmodule || uni.value === selectmodule);
    
        if (selectedModule) {
          
          setSelectedOptionModule(selectedModule.value); 
          setFormData(prevState => ({
            ...prevState,
            coursemodule: selectedModule.value
          }));
        }
        
      } catch (error) {
        console.error('Error fetching Module options:', error);
      }
    };
    const fetchCourseUnitOptionSelected = async (selectedOptionModule, selectchapter) => {
      
      try {
        const response = await get(`coursechapter?courseModule=${selectedOptionModule}`);
        var organizationid = localStorage.getItem("organizationid");
        const options = response.response.map(unt => {
          if (unt.organization === organizationid) {
            return {
              value: unt.id,
              label: unt.title,
              isselected: unt.id === selectchapter
            };
          }
          // If the condition is not met, return null or undefined
          // (this is optional and depends on how you want to handle non-matching items)
          return null; // or undefined
        }).filter(Boolean); // This filters out null or undefined elements
        
        setOptionsUnitCourse(options);
        const selectedModule = options.find(uni => uni.label === selectchapter || uni.value === selectchapter);
    
        if (selectedModule) {
          
          setSelectedOptionUnit(selectedModule.value); 
          setFormData(prevState => ({
            ...prevState,
            coursechapter: selectedModule.value
          }));
        }
        
      } catch (error) {
        console.error('Error fetching Courses options:', error);
      }
    };
  const handleQuizSubmit = () => {
    fetchExistingAssessments();
  };
  const fetchAssessments = async (id) => {
    try {
      const response = await get("assessment/" + id); // Define response only once
      const correctAnswer = response.response.correct_answer;
      setSelectedOption(correctAnswer); // Set the correct answer from API to selectedOption
      const responseData = response.response;
      const { course, coursemodule, coursechapter, assessmentQuiz, ...otherData } = responseData;
  
      // Update course, coursemodule, and coursechapter if they exist
      const updatedFormData = {
        ...otherData,
        course: course ? { id: course } : null,
        coursemodule: coursemodule ? { id: coursemodule } : null,
        coursechapter: coursechapter ? { id: coursechapter } : null,
        assessmentQuiz: assessmentQuiz ? { id: assessmentQuiz } : null,
      };
      setFormData(updatedFormData);
      setSelectedAssessmentId(assessmentQuiz ? { value: assessmentQuiz?.id, label: assessmentQuiz.title } : null);
      // setSelectedAssessmentId(response.response.assessmentQuiz._id);      
      setSelectedOptionCourses(response.response.course?._id);
      setSelectedOptionModule(response.response.lms);
      // setSelectedOptionModule(response.response.lms.id);
      setSelectedOptionLesson(response.response.lms);
      fetchCourseLessonOption(response.response.coursechapter?.id);
      // setSelectedOptionModule(response.response.coursemodule?._id)
      fetchExistingAssessments(course?.id);
      fetchModuleOptionSelected(response.response.course?.id, response.response.coursemodule?.id);
      fetchCourseUnitOptionSelected(response.response.coursemodule?.id, response.response.coursechapter?.id);
      if (coursemodule) {
        
        fetchModuleOptionsSelected(course?.id);
      } 
      // else {
      //   fetchModuleOptions();
      // }
  
      if (coursechapter) {
        fetchUnitOptionsSelected(coursemodule?.id);
      } 
      // else {
      //   fetchUnitOptions();
      // }
      // Inside fetchAssessments after setFormData
if (responseData.pq_subject) {
  setSelectedOptionSubject(responseData.pq_subject);
  fetchTopics(responseData.pq_subject, responseData.pq_topic);
}

if (responseData.pq_topic) {
  setSelectedOptionTopic(responseData.pq_topic);
  fetchSubTopics(responseData.pq_topic, responseData.pq_topic);
}

if (responseData.pq_subtopic) {
  setSelectedOptionSubTopic(responseData.pq_subtopic);
}

    } catch (error) {
      console.error("Error fetching Questions:", error);
    }
  };
  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses);
    setFormData(prevState => ({
      ...prevState,
      course: selectedOptionCourses
    }));
    fetchModuleOptionsSelected(selectedOptionCourses);
    setOptionsUnitModule([]);
    fetchExistingAssessments(selectedOptionCourses);
  };
  const fetchModuleOptionsSelected = async (selectedCourseId) => {
    
    try {
      const response = await get(`coursemodule?course=${selectedCourseId}`);
      const options = response.response.map((module) => ({
        value: module.id,
        label: module.title,
        isSelected: module.id === formData.coursemodule?.id,
      }));
      setOptionsModuleCourse(options);
    } catch (error) {
      console.error('Error fetching Module options:', error);
    }
  };
  // const fetchModuleOptions = async () => {
    
  //   try {
  //     const response = await get('coursemodule');
  //     const options = response.response.map((module) => ({
  //       value: module.id,
  //       label: module.title,
  //     }));
  //     setOptionsModuleCourse(options);
  //   } catch (error) {
  //     console.error('Error fetching Module options:', error);
  //   }
  // };
  
  const handleChangeModule = (selectedOptionModule) => {
    
    // const selectedOptionModule = event.target.value;
    setSelectedOptionModule(selectedOptionModule);
    setFormData((prevState) => ({
      ...prevState,
      coursemodule: selectedOptionModule,
    }));
    fetchUnitOptionsSelected(selectedOptionModule)
  };
  const fetchUnitOptionsSelected = async (selectedModuleId) => {
    
    try {
      const response = await get(`coursechapter?courseModule=${selectedModuleId}`);
      
      const options = response.response.map((unit) => ({
        value: unit.id,
        label: unit.title,
        isSelected: unit.id === formData.coursechapter?.id,
      }));
      
      setOptionsUnitModule(options);
    } catch (error) {
      console.error('Error fetching Unit options:', error);
    }
  };
  const fetchUnitOptions = async (selectedModuleId) => {
    
    try {
      const response = await get(`coursechapter?courseModule=${selectedModuleId}`);
      const options = response.response.map((unit) => ({
        value: unit.id,
        label: unit.title,
      }));
      setOptionsUnitModule(options);
    } catch (error) {
      console.error('Error fetching Unit options:', error);
    }
  };
  // const fetchCourseOptionsselected = async () => {
  //   try {
  //     const response = await get('courses');
  //     const options = response.response.map(course => ({
  //       value: course?.id,
  //       label: course?.course_title,
  //       isSelected: course?.id === formData.course?.id
  //     }));
  //     setOptionsCourse(options);
  //   } catch (error) {
  //     console.error('Error fetching Courses options:', error);
  //   }
  // };
  const handleChangeUnit = (selectedOptionUnit) => {
    // const selectedOptionUnit = event.target.value;
    setSelectedOptionUnit(selectedOptionUnit);
    setFormData((prevState) => ({
      ...prevState,
      coursechapter: selectedOptionUnit,
    }));
    fetchCourseLessonOption(selectedOptionUnit);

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
  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const courseId = selectedOptionCourses?.value;
    if (!selectedOptionCourses) {
      toast.error('Please select a course before creating a module');
      return;
    }
    
    
    try {
      
      const response = await post('/coursemodule', { title: filter, organization: organizationid, course: selectedOptionCourses, updatedBy: authorid, academicYear: localStorage.getItem("academicYear") });
      if (response.statusCode === 201) {
        toast.success('New module added successfully', {
          onClose: () => {
            fetchCourseModuleOptionfilter(selectedOptionCourses, filter);

            setNewModuleFormData({
              title: '',
            });
          setSelectedOptionUnit(null);
handleChangeUnit(selectedOptionUnit);

          }
        });
      } else {
        toast.error('Failed to add new module');
      }
    } catch (error) {
      console.error('Error adding new module:', error);
      toast.error('Failed to add new module');
    }
  };
 
  const fetchCourseUnitOption = async (filter) => {
    try {
      const response = await get(`coursechapter`);
      var organizationid = localStorage.getItem("organizationid");
      const options = response.response.map(unt => {
        if (unt.organization === organizationid) {
          return {
            value: unt.id,
            label: unt.title
          };
        }
        // If the condition is not met, return null or undefined
        // (this is optional and depends on how you want to handle non-matching items)
        return null; // or undefined
      }).filter(Boolean); // This filters out null or undefined elements
      setOptionsUnitCourse(options);
  
      // Find the Unit object with the matching label or value
      const selectedUnit = options.find(Unit => Unit.label === filter || Unit.value === filter);
  
      if (selectedUnit) {
        setSelectedOptionUnit(selectedUnit); 
        setFormData(prevState => ({
          ...prevState,
          coursechapter: selectedUnit
        }));
      }
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };

  const handleUnitSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const moduleId = selectedOptionModule?.value;
    if (!selectedOptionModule) {
      toast.error('Please select a Module before creating a Unit');
      return;
    }
    
    try {
      
      const response = await post('/coursechapter', { title: filter, organization: organizationid,courseModule: selectedOptionModule, updatedBy: authorid, academicYear: localStorage.getItem("academicYear")  });
      if (response.statusCode === 201) {
        toast.success('New Unit added successfully',{
          onClose: () => {
            setNewUnitFormData({
              title: '',
            });
            fetchCourseUnitOptionfilter(selectedOptionModule, filter);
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
  const fetchExistingAssessments = async (selectedOptionCourses) => {
    
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`assessmentquiz`);
      const role = localStorage.getItem("roletype");
      let option ="";
            if (role === 'organizationadmin') { 
       option = response.response.filter(cours=> cours.organization && cours.organization === organizationid)
      } else {
       option = response.response.filter(cours=> cours.organization && cours.organization === organizationid &&
        (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
      }
      const assessments = option
        .filter((assessment) => assessment.organization === organizationid && assessment.type === "Standard")
        .map((assessment) => ({
          value: assessment.id,
          label: assessment.title
        }));
      
      setExistingAssessments(assessments);
    } catch (error) {
      console.error('Error fetching existing assessments:', error);
    }
    
  };
  const handleAssessmentChange = (selectedAssessment) => {
    
    setSelectedAssessmentId(selectedAssessment.value);
    setFormData((prevState) => ({
      ...prevState,
      assessmentQuiz: selectedAssessment.value,
    }));
  };
  // if(formData.course !== null){
  //   if(formData.course !== undefined){
  //     fetchCourseOptionsselected();
  //   }
  //   else{
  //     fetchCourseOptions();
  //   }
  // } else {
  //   fetchCourseOptions();
  // }
 

  const [selectedOption, setSelectedOption] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const updatedForm = {
      ...formData,
      ...(formData.course?.id && { course: formData.course.id.id }),
  ...(formData.coursemodule?.id && { coursemodule: formData.coursemodule.id.id }),
  ...(formData.coursechapter?.id && { coursechapter: formData.coursechapter.id.id }),
  ...(formData.assessmentQuiz?.id && { assessmentQuiz: formData.assessmentQuiz.id.id }),
   correctanswer: selectedOption,
      updatedBy: authorid
    };
    try {

      const responseData = await put("assessment/" + id, updatedForm);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/questionbank";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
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
        setSelectedOptionLesson(selectedLesson?.value); 
        setFormData(prevState => ({
          ...prevState,
          lms: selectedLesson?.value
        }));
      }
    } catch (error) {
      console.error('Error fetching Unit options:', error);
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
  const fetchTopics = async (selectedSubject, topic) => {
    try {
      debugger
      const response = await get(`pqtopic`);
      const options = response.response
        .filter(item => item.pq_subject?.id === selectedSubject)
        .map(item => ({
          value: item.id,
          label: item.title,
          isSelected: item.id === topic
        }));
      setOptionsSubjectTopic(options);
    } catch (error) {
      console.error("Error fetching topics:", error);
    }
  };
  const fetchSubTopics = async (selectedTopic, subtopic) => {
    try {
      const response = await get(`pqsubtopic`);
      const options = response.response
        .filter(item => item.pq_topic?.id === selectedTopic)
        .map(item => ({
          value: item.id,
          label: item.title,
          isSelected: item.id === subtopic
        }));
      setOptionsSubTopic(options);
    } catch (error) {
      console.error("Error fetching subtopics:", error);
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
                  isSelected: item.id === formData.pq_topic?.id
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
            isSelected: item.id === formData.pq_subtopic?.id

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
    <DashboardContent pageTitle="Edit Question">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3> Edit Question </h3>
                </div>
              </div>
              <div className="student-info hidecheckox">
                <Form
                  onSubmit={handleSubmit}
                  id="editQuestion"
                  className="mt-5"
                >
                  <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Course:</Form.Label>
                      <SelectField
                        options={optionsCourses}
                        placeholder="Select Course"
                        onChange={handleChangeCourses}
                        selected={selectedOptionCourses}
                        required
                      />
                      </Col>
                      </Row>
                    <Row>
                      <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          {/* <Form.Label>Module:</Form.Label> */}
                          {/* <SelectField options={optionsModuleCourse} placeholder="Select Module" onChange={handleChangeModule} selected={formData.module.id} /> */}
                          <CustomSelectField options={optionsModuleCourse} placeholder="Select Module" onChange={handleChangeModule} selected={selectedOptionModule} isSearchable handleModuleSubmit={handleModuleSubmit}/>
                        </Col>
                        <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                          {/* <Form.Label>Unit:</Form.Label> */}
                          <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={selectedOptionUnit} isSearchable handleUnitSubmit={handleUnitSubmit}/>
                        </Col>
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* <Form.Label>Lesson:</Form.Label>
                    <SelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={selectedOptionLesson}/> */}
                     <LessonSelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={selectedOptionLesson} isSearchable handleLessonSubmit={handleLessonSubmit}></LessonSelectField>
                    {/* <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={formData.coursechapter} isSearchable handleUnitSubmit={handleUnitSubmit}/> */}
                  </Col>
                <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                 <Form.Label>Assessment Title:</Form.Label>
                 <SelectFieldQuiz
                    options={existingAssessments}
                    placeholder="Select Assessment" 
                    handleAssessmentChange={handleAssessmentChange}
                    selected={selectedAssessmentId} // Ensure this prop matches the selected value
                    selectedOptionCourses={selectedOptionCourses}
                    selectedOptionModule={selectedOptionModule}
                    selectedOptionUnit={selectedOptionUnit}
                    selectedOptionLesson={selectedOptionLesson}
                    isSearchable
                    handleQuizSubmit={handleQuizSubmit}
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
                        <Form.Label>Answer 5(Optional)</Form.Label>
                        <QuillEditor
                          name="answer5"
                          value={formData.answer5}
                          onChange={(content) =>
                            handleEditorChange("answer5", content)
                          }
                        />
                      </Form.Group>
                    </Col>
                    </Row>
                    <Row>
                    <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                      <Form.Label>Correct Answer</Form.Label>
                      <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Answer 1"
                          name="Answers"
                          id="Answer1"
                          value="Answer1"
                          checked={selectedOption === "Answer1"}
                          onChange={() => setSelectedOption("Answer1")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 2"
                          name="Answers"
                          id="Answer2"
                          value="Answer2"
                          checked={selectedOption === "Answer2"}
                          onChange={() => setSelectedOption("Answer2")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 3"
                          name="Answers"
                          id="Answer3"
                          value="Answer3"
                          checked={selectedOption === "Answer3"}
                          onChange={() => setSelectedOption("Answer3")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 4"
                          name="Answers"
                          id="Answer4"
                          value="Answer4"
                          checked={selectedOption === "Answer4"}
                          onChange={() => setSelectedOption("Answer4")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 5"
                          name="Answers"
                          id="Answer5"
                          value="Answer5"
                          checked={selectedOption === "Answer5"}
                          onChange={() => setSelectedOption("Answer5")}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Group className="form-group">
                  <Form.Label>Difficulty Level</Form.Label>
                  <Form.Control
                    as="select"
                    value={formData.difficultyLevel}
                    onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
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
            </div>
          </div>
        </Col>
      </Row>
      <ToastContainer />
    </DashboardContent>
  );
}

export default EditPracticeQuestion;
