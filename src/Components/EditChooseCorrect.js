import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { get, post, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import { useLocation } from "react-router-dom";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import LessonSelectField from "./LessonSelectField";


function EditChooseCorrect() {
  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    answer5: "",
    correctanswer:[],
    // course:"",
    // coursemodule:"",
    // coursechapter:"",
    // lms:"",
    // assessmentQuiz:""
  });
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]); // State for module options
  const [selectedOptionModule, setSelectedOptionModule] = useState(null); // State for selected module
  const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
  const [optionsUnitCourses, setOptionsUnitCourse] = useState([]);
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null); // State for selected unit
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]); // State for module options
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null); // State for selected unit
 
  const [existingAssessments, setExistingAssessments] = useState([]); 
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(null);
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
  const [id, setId] = useState(null);
  const location = useLocation();
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchAssessments(id);
    fetchCourseOptions();
  }, [location.search]);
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
   (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))}
      const options = option.map(course => ({
        value: course.id,
        label: course.course_title
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };
  const fetchAssessments = async (id) => {
    try {
      const response = await get("assessment/" + id); // Define response only once
    
      const responseData = response.response;
      const { correctanswer, course, coursemodule, coursechapter, assessmentQuiz, ...otherData } = responseData;
      const correctAnswers = Array.isArray(correctanswer) ? correctanswer : [correctanswer];

      // Update course, coursemodule, and coursechapter if they exist
      const updatedFormData = {
        ...otherData,
        course: course ? { id: course } : null,
        coursemodule: coursemodule ? { id: coursemodule } : null,
        coursechapter: coursechapter ? { id: coursechapter } : null,
        assessmentQuiz: assessmentQuiz ? { id: assessmentQuiz } : null,
      };
      debugger
      setSelectedOptionCourses(response.response.course.id);
      setSelectedOptions(correctAnswers);
      setFormData(updatedFormData);
      setSelectedOptionModule(response.response.lms);
      // setSelectedOptionModule(response.response.lms.id);
      setSelectedOptionLesson(response.response.lms);
      fetchCourseLessonOption(response.response.coursechapter.id);
      
      setSelectedAssessmentId(assessmentQuiz ? { value: assessmentQuiz?.id, label: assessmentQuiz.title } : null);
      fetchExistingAssessments(course?.id);
      
      fetchModuleOptionSelected(response.response.course.id, response.response.coursemodule.id);
      fetchCourseUnitOptionSelected(response.response.coursemodule.id, response.response.coursechapter.id);

      if (coursemodule) {
        
        fetchModuleOptionsSelected(course.id);
      } 
      // else {
      //   fetchModuleOptions();
      // }
  
      if (coursechapter) {
        fetchUnitOptionsSelected(coursemodule.id);
      } 
      // else {
      //   fetchUnitOptions();
      // }
    } catch (error) {
      console.error("Error fetching Questions:", error);
    }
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
  const fetchModuleOptionSelected = async (selectedCourseId, selectmodule) => {
    debugger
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
  // const fetchCourseOptions = async () => {
  //   try {
  //     const response = await get('courses');
  //     const options = response.response.map(course => ({
  //       value: course.id,
  //       label: course.course_title,
  //       isSelected: course.id === formData.course.id
  //     }));
  //     setOptionsCourse(options);
  //   } catch (error) {
  //     console.error('Error fetching Courses options:', error);
  //   }
  // };
  const handleChangeCourses = (selectedOptionCourses) => {
    setSelectedOptionCourses(selectedOptionCourses);
    setFormData(prevState => ({
      ...prevState,
      course: selectedOptionCourses
    }));
    fetchCourseModuleOption(selectedOptionCourses); 
    
    setOptionsUnitModule([]);
    fetchExistingAssessments(selectedOptionCourses);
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
              isSelected: module.id === selectedOptionModule,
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
  // const fetchCourseModule = async () => {
  //   try {
  //     const organizationid = localStorage.getItem("organizationid");
  //     const response = await get(`coursemodule?course=${formData.course.id}`);
  //     const options = response.response
  //       .map((module) => {
  //         if (module.organization === organizationid) {
  //           return {
  //             value: module.id,
  //             label: module.title,
  //             isSelected: module.id === selectedOptionModule,
  //           };
  //         }
  //         return null;
  //       })
  //       .filter(Boolean);
  //     setOptionsModuleCourse(options);
  //   } catch (error) {
  //     console.error("Error fetching Module options:", error);
  //   }
  // };
  // Handle module change
  const handleChangeModule = (selectedOptionModule) => {
    setSelectedOptionModule(selectedOptionModule);
    setFormData((prevState) => ({
      ...prevState,
      coursemodule: selectedOptionModule,
    }));
    fetchCourseUnitOption(selectedOptionModule)
  };
  const fetchCourseUnitOption = async (selectedOptionModule) => {
    
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`coursechapter?courseModule=${selectedOptionModule}`);
      const options = response.response
        .map((unit) => {
          if (unit.organization === organizationid) {
            // if (unit.organization === organizationid) {
            return {
              value: unit.id,
              label: unit.title,
              isSelected: unit.id === selectedOptionUnit,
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
  // const fetchCourseUnit = async () => {
    
  //   try {
  //     const organizationid = localStorage.getItem("organizationid");
  //     const response = await get(`coursechapter?courseModule=${formData.coursechapter.id}`);
  //     const options = response.response
  //       .map((unit) => {
  //         if (unit.organization === organizationid) {
  //           // if (unit.organization === organizationid) {
  //           return {
  //             value: unit.id,
  //             label: unit.title,
  //             isSelected: unit.id === selectedOptionUnit,
  //           };
  //         }
  //         return null;
  //       })
  //       .filter(Boolean);
  //     setOptionsUnitModule(options);
  //   } catch (error) {
  //     console.error("Error fetching Unit options:", error);
  //   }
  // };
  // Handle unit change
  const handleChangeUnit = (selectedUnit) => {
    // const selectedUnit = event.target.value;

    setSelectedOptionUnit(selectedUnit);
    setFormData((prevState) => ({
      ...prevState,
      coursechapter: selectedUnit,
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
  const handleAssessmentChange = (selectedOption) => {
    
    setFormData((prevState) => ({
      ...prevState,
      assessmentQuiz: selectedOption,
    }));
  };
  const authorid = localStorage.getItem("authorid");
  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const courseId = selectedOptionCourses?.value;
    if (!selectedOptionCourses) {
      toast.error('Please select a course before creating a module');
      return;
    }
    
    try {
      
      const response = await post('/coursemodule', { title: filter, organization: organizationid, course: selectedOptionCourses, createdBy: authorid, academicYear: localStorage.getItem("academicYear") });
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
  const handleUnitSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    // const moduleId = selectedOptionModule?.value;
    if (!selectedOptionModule) {
      toast.error('Please select a Module before creating a Unit');
      return;
    }
    
    try {
      
      const response = await post('/coursechapter', { title: filter, organization: organizationid,courseModule: selectedOptionModule, createdBy: authorid, academicYear: localStorage.getItem("academicYear")  });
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
  const handleQuizSubmit = () => {
    fetchExistingAssessments();
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const roleid = localStorage.getItem("roleid");
    const roletype = localStorage.getItem("roletype");
    formData.type = 'chooseTheCorrectAnswer';
    const organizationid = localStorage.getItem("organizationid");
    var CourseCluster = '';
    var assessmentCluster='';
    if (roletype === 'superadmin'){
      CourseCluster = '65eef8496cbe0baacc3aab6f';
      assessmentCluster ='6607a835f89bfe1c7d5f0807';
    } else {
      CourseCluster = '65eef8586cbe0baacc3aae21';
      assessmentCluster ='6607a83df89bfe1c7d5f0809';
      formData.organization = organizationid;
    }
      const formDataWithAnswer = {
        ...formData,
        // correctanswer: selectedOption,
        assessmentCluster: assessmentCluster,
        courseCluster: CourseCluster,
        role:roleid,
        ...(formData.course?.id && { course: formData.course.id.id }),
        ...(formData.coursemodule?.id && { coursemodule: formData.coursemodule.id.id }),
        ...(formData.coursechapter?.id && { coursechapter: formData.coursechapter.id.id }),
        ...(formData.assessmentQuiz?.id && { assessmentQuiz: formData.assessmentQuiz.id.id }),
          updatedBy : localStorage.getItem("authorid")
      };
      
      const responseData = await put("assessment/" + id, formDataWithAnswer);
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
  debugger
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
  return (
    <DashboardContent pageTitle="Edit Question - Choose the Correct Answer">
      <Row>
        <Col md={12}>
              
              <div className="student-info hidecheckox">
                <Form onSubmit={handleSubmit} id="createQuestion" className="mt-5">
                  <Row>
                  <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Course:</Form.Label>
                      <SelectField
                        options={optionsCourses}
                        placeholder="Select Course"
                        onChange={handleChangeCourses}
                        selected={selectedOptionCourses}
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
                    <SelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={selectedOptionLesson} /> */}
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
                      <Form.Group >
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
                      <Form.Group >
                        <Form.Label>Answer 5(optional)</Form.Label>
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
                      {["Answer1", "Answer2", "Answer3", "Answer4", "Answer5" ].map((answer, index) => (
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
                      <Button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >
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

export default EditChooseCorrect;
