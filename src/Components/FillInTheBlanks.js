// import React, { useState, useEffect } from "react";
// import { Button, Col, Form, Modal, Row } from "react-bootstrap";
// import DashboardContent from "./DashboardContent";
// import { get, post } from "./rest";
// import { ToastContainer, toast } from "react-toastify";
// import SelectField from "./SelectField";
// import SelectFieldQuiz from "./SelectFieldQuiz";
// import CustomSelectField from "./CustomSelectField";
// import UnitSelectField from "./UnitSelectField";
// import QuillEditor from "./QuillEditor";
// import LessonSelectField from "./LessonSelectField";


// function FillInTheBlanks() {
//   const [formData, setFormData] = useState({
//     question: "",
//     // answer: "",
//     // assessmentQuiz: ""
//   });
//   const [optionsCourses, setOptionsCourse] = useState([]);
//   const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
//   const [selectedOptions, setSelectedOptions] = useState([]);
//   const [optionsModuleCourse, setOptionsModuleCourse] = useState([]); // State for module options
//   const [selectedOptionModule, setSelectedOptionModule] = useState(null); // State for selected module
//   const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
//   const [selectedOptionUnit, setSelectedOptionUnit] = useState(null); // State for selected unit
//   const [optionsLessonUnit, setOptionsLessonUnit] = useState([]); // State for module options
//   const [selectedOptionLesson, setSelectedOptionLesson] = useState(null); // State for selected unit
//   const [selectedAssessment, setSelectedAssessment] = useState(null); // State for selected unit
//   const [existingAssessments, setExistingAssessments] = useState([]); 
//   const [showModal, setShowModal] = useState(false);
//   const [newModuleFormData, setNewModuleFormData] = useState({
//     title: '',
//   });
//   useEffect(() => {
//     fetchCourseOptions();
//   }, []);
//   const fetchExistingAssessments = async (selectedOptionCourses) => {
    
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`assessmentquiz`);
//       const role = localStorage.getItem("roletype");
//       let option ="";
//             if (role === 'organizationadmin') { 
//        option = response.response.filter(cours=> cours.organization && cours.organization === organizationid)
//       } else {
//         debugger
//        option = response.response.filter(cours=> cours.organization && cours.organization === organizationid &&
//         (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
//       }
//       const assessments = option
//         .filter((assessment) => assessment.organization === organizationid && assessment.type === "Standard")
//         .map((assessment) => ({
//           value: assessment.id,
//           label: assessment.title
//         }));
      
//       setExistingAssessments(assessments);
//     } catch (error) {
//       console.error('Error fetching existing assessments:', error);
//     }
    
//   };
//   const fetchExistingSelectedAssessments = async (selectedQuiz) => {
    
//     // toast.success("Quiz created successfully!");
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`assessmentquiz`);
//       const role = localStorage.getItem("roletype");
//       let option ="";
//             if (role === 'organizationadmin') { 
//        option = response.response.filter(cours=> cours.organization && cours.organization === organizationid)
//       } else {
//        option = response.response.filter(cours=> cours.organization && cours.organization === organizationid &&
//         (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
//       }
//       const assessments = option
//       .filter((assessment) => assessment.type === "Standard")
//         .map((assessment) => ({
//           value: assessment.id,
//           label: assessment.title,
//           isselected: assessment.id === selectedQuiz
//         }));
      
//       setExistingAssessments(assessments);
//     } catch (error) {
//       console.error('Error fetching existing assessments:', error);
//     }
    
//   };
//   const fetchCourseOptions = async () => {
//     const organizationid = localStorage.getItem("organizationid");

//     try {
//       const response = await get('courses');
// const role = localStorage.getItem("roletype");
// let option ="";
//       if (role === 'organizationadmin') { 
//  option = response.response.filter(cours=> cours.organization && cours.organization === organizationid)
// } else {
//  option = response.response.filter(cours=> cours.organization && cours.organization === organizationid && 
//   (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
// }
//       const options = option.map(course => ({
//         value: course.id,
//         label: course.course_title
//       }));
//       setOptionsCourse(options);
//     } catch (error) {
//       console.error('Error fetching Courses options:', error);
//     }
//   };
//   const handleChangeCourses = (selectedOptionCourses) => {
//     setSelectedOptionCourses(selectedOptionCourses);
//     setFormData(prevState => ({
//       ...prevState,
//       course: selectedOptionCourses
//     }));
//     fetchCourseModuleOption(selectedOptionCourses); 
    
//     setOptionsUnitModule([]);
//     fetchExistingAssessments(selectedOptionCourses);
//   };
//   const fetchCourseModuleOption = async (selectedOptionCourses) => {
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`coursemodule?course=${selectedOptionCourses}`);
//       const options = response.response
//         .map((module) => {
//           if (module.organization === organizationid) {
//             return {
//               value: module.id,
//               label: module.title,
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
//       setOptionsModuleCourse(options);
//     } catch (error) {
//       console.error("Error fetching Module options:", error);
//     }
//   };
//   const fetchCourseModuleOptionfilter = async (courseId, filter) => {
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`coursemodule?course=${courseId}`);
//       const options = response.response
//         .map((module) => {
//           if (module.organization === organizationid) {
//             return {
//               value: module.id,
//               label: module.title,
//               isselected: module.title === filter
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
//       setOptionsModuleCourse(options);
//       const selectedModule = options.find(module => module.label === filter || module.value === filter);
  
//       if (selectedModule) {
        
//         setSelectedOptionModule(selectedModule.value); 
//         setFormData(prevState => ({
//           ...prevState,
//           coursemodule: selectedModule.value
//         }));
//       }
//     } catch (error) {
//       console.error('Error fetching Module options:', error);
//     }
//   };
  
//   const fetchCourseUnitOptionfilter = async (moduleId, filter) => {
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`coursechapter?courseModule=${moduleId}`);
//       const options = response.response
//         .map((unit) => {
//           if (unit.organization === organizationid) {
//             return {
//               value: unit.id,
//               label: unit.title,
//               isselected: unit.title === filter
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
//       setOptionsUnitModule(options);
      
//       const selectedUnit = options.find(Unit => Unit.label === filter || Unit.value === filter);
  
//       if (selectedUnit) {
//         setSelectedOptionUnit(selectedUnit.value); 
//         setFormData(prevState => ({
//           ...prevState,
//           coursechapter: selectedUnit.value
//         }));
//       }
//     } catch (error) {
//       console.error('Error fetching Unit options:', error);
//     }
//   };
//   const fetchUnitLessonOptionfilter = async (unitId, filter) => {
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`lms?courseChapter=${unitId}`);
//       const options = response.response
//         .map((unit) => {
//           if (unit.organization === organizationid) {
//             return {
//               value: unit.id,
//               label: unit.lesson_title,
//               isselected: unit.lesson_title === filter
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
//       setOptionsLessonUnit(options);
      
//       const selectedLesson = options.find(Unit => Unit.label === filter || Unit.value === filter);
  
//       if (selectedLesson) {
//         setSelectedOptionUnit(selectedLesson?.value); 
//         setFormData(prevState => ({
//           ...prevState,
//           lms: selectedLesson?.value
//         }));
//       }
//     } catch (error) {
//       console.error('Error fetching Unit options:', error);
//     }
//   };
//   // Handle module change
//   const handleChangeModule = (selectedModule) => {
//     // const selectedModule = event.target.value;

//     setSelectedOptionModule(selectedModule);
    
//     setFormData((prevState) => ({
//       ...prevState,
//       coursemodule: selectedModule,
//     }));
    
//     fetchCourseUnitOption(selectedModule)
//   };
//   const authorid = localStorage.getItem("authorid");

//   const fetchCourseUnitOption = async (selectedOptionModule) => {
    
//     try {
//       const organizationid = localStorage.getItem("organizationid");
      
//       const response = await get(`coursechapter?courseModule=${selectedOptionModule}`);
//       const options = response.response
//         .map((unit) => {
//           if (unit.organization === organizationid) {
//             // if (unit.organization === organizationid) {
//             return {
//               value: unit.id,
//               label: unit.title,
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
        
//       setOptionsUnitModule(options);
//     } catch (error) {
//       console.error("Error fetching Unit options:", error);
//     }
//   };
//   // Handle unit change
//   const handleChangeUnit = (selectedUnit) => {
//     // const selectedUnit = event.value;

//     setSelectedOptionUnit(selectedUnit);
//     setFormData((prevState) => ({
//       ...prevState,
//       coursechapter: selectedUnit,
//     }));
//     fetchCourseLessonOption(selectedUnit);
//   };
//   const fetchCourseLessonOption = async (selectedOptionUnit) => {
//     try {
//       const organizationid = localStorage.getItem("organizationid");
//       const response = await get(`lms?courseChapter=${selectedOptionUnit}`);
//       debugger
//       const options = response.response
//         .map((lesson) => {
          
//           if (lesson.organization === organizationid) {
//             return {
//               value: lesson.id,
//               label: lesson.lesson_title,
//             };
//           }
//           return null;
//         })
//         .filter(Boolean);
//       setOptionsLessonUnit(options);
//     } catch (error) {
//       console.error("Error fetching Module options:", error);
//     }
//   };
//   const handleChangeLesson = (selectedLesson) => {
    
//     // const selectedLesson = event.target.value;

//     setSelectedOptionLesson(selectedLesson);
//     setFormData((prevState) => ({
//       ...prevState,
//       lms: selectedLesson,
//     }));
//   };
//   const handleAssessmentChange = (selectedAssessment, event) => {
//     if (event) {
//         event.stopPropagation(); // Stop event propagation
//     }
//     setSelectedAssessment(selectedAssessment.value);
//     setFormData((prevState) => ({
//         ...prevState,
//         assessmentQuiz: selectedAssessment.value,
//     }));
//   };

//   const handleModuleSubmit = async (e, filter) => {
//     e.preventDefault();
//     const organizationid = localStorage.getItem("organizationid");
//     // const courseId = selectedOptionCourses?.value;
//     if (!selectedOptionCourses) {
//       toast.error('Please select a course before creating a module');
//       return;
//     }
    
//     try {
      
//       const response = await post('coursemodule', { title: filter, organization: organizationid, course: selectedOptionCourses });
//       if (response.statusCode === 201) {
//         toast.success('New module added successfully', {
//           onClose: () => {
//             fetchCourseModuleOptionfilter(selectedOptionCourses, filter);
//             setNewModuleFormData({
//               title: '',
//             });
//           setSelectedOptionUnit(null);
// handleChangeUnit(selectedOptionUnit);
//           }
//         });
//       } else {
//         toast.error('Failed to add new module');
//       }
//     } catch (error) {
//       console.error('Error adding new module:', error);
//       toast.error('Failed to add new module');
//     }
//   };
//   const handleUnitSubmit = async (e, filter) => {
//     e.preventDefault();
//     const organizationid = localStorage.getItem("organizationid");
//     // const moduleId = selectedOptionModule?.value;
//     if (!selectedOptionModule) {
//       toast.error('Please select a Module before creating a Unit');
//       return;
//     }
    
//     try {
      
//       const response = await post('/coursechapter', { title: filter, organization: organizationid,courseModule: selectedOptionModule  });
//       if (response.statusCode === 201) {
//         toast.success('New Unit added successfully',{
//           onClose: () => {
//             fetchCourseUnitOptionfilter(selectedOptionModule, filter);
//           }
//         });
 
        
//       } else {
//         toast.error('Failed to add new Unit');
//       }
//     } catch (error) {
//       console.error('Error adding new Unit:', error);
//       toast.error('Failed to add new Unit');
//     }
//   };
//   const handleLessonSubmit = async (e, filter) => {
//     e.preventDefault();
//     const organizationid = localStorage.getItem("organizationid");
//     // const moduleId = selectedOptionModule?.value;
//     if (!selectedOptionUnit) {
//       toast.error('Please select a Unit before creating a Lesson');
//       return;
//     }
    
//     try {
      
//       const response = await post('/lms', { lesson_title: filter, organization: organizationid, course: selectedOptionCourses, courseModule: selectedOptionModule, courseChapter: selectedOptionUnit  });
//       if (response.statusCode === 201) {
//         toast.success('New Lesson added successfully',{
//           onClose: () => {
//             debugger
//             fetchUnitLessonOptionfilter(selectedOptionUnit, filter);
//           }
//         });
 
        
//       } else {
//         toast.error('Failed to add new Unit');
//       }
//     } catch (error) {
//       console.error('Error adding new Unit:', error);
//       toast.error('Failed to add new Unit');
//     }
//   };
//   const handleQuizSubmit = (selectedQuiz) => {
    
//     fetchExistingSelectedAssessments(selectedQuiz);
//   };
//   const [checkTimeout, setCheckTimeout] = useState(null);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
    
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
  
//     if (name === 'shortquestion' && value) {
//       // Clear any existing timeout
//       if (checkTimeout) clearTimeout(checkTimeout);
      
//       // Set new timeout
//       const newTimeout = setTimeout(async () => {
//         const response = await get('assessment');
//         const existingQuestions = response.response.filter(question => question.organization?.id === localStorage.getItem('organizationid'));
        
//         const isDuplicate = existingQuestions.some(
//           question => question.shortquestion?.toLowerCase() === value.toLowerCase()
//         );
  
//         if (isDuplicate) {
//           toast.error('This short question already exists. Please use a unique question.');
//         }
//       }, 500); // Wait 500ms after user stops typing
  
//       setCheckTimeout(newTimeout);
//     }
//   };
//   const handleEditorChange = (name, content) => {
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: content,
//     }));
//   };
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!selectedAssessment) {
//       toast.error('Please Select a Quiz before submitting.');
//       return;
//     }
//     try {
//       const roleid = localStorage.getItem("roleid");
//       const roletype = localStorage.getItem("roletype");
//       const organizationid = localStorage.getItem("organizationid");
//       formData.type = 'fillInTheBlanks';
//       var CourseCluster = '';
//       var assessmentCluster='';
//       if (roletype === 'superadmin'){
//         CourseCluster = '65eef8496cbe0baacc3aab6f';
//         assessmentCluster ='6607a835f89bfe1c7d5f0807';
//       } else {
//         CourseCluster = '65eef8586cbe0baacc3aae21';
//         assessmentCluster ='6607a83df89bfe1c7d5f0809';
//         formData.organization = organizationid;
//       }
//       const formDataWithAnswer = {
//         ...formData,
//         // question: `${formData.question} ___${formData.answer}___`, // Add the blank symbol within the question
//         assessmentCluster: assessmentCluster,
//         courseCluster: CourseCluster,
//         role: roleid,
//         createdBy: localStorage.getItem("authorid"), 
//       };
      
//       const responseData = await post("assessment", formDataWithAnswer);
//       if (responseData.statusCode === 201) {
//         toast.success("Created Successfully", {
//           onClose: () => {
//             // window.location.href = "/questionbank";
//             setFormData((prevState) => ({
//               ...prevState,
//               question: '',
//               difficultyLevel: '',
//               explanation: ""
//             }));
//           },
//         });
//       }
//     } catch (error) {
//       console.error("Error submitting form:", error);
//     }
//   };

//   return (
//     <DashboardContent pageTitle="Create Question - Fill In the Blanks">
//       <Row>
//         <Col md={12}>
//           <div className="student-info hidecheckox">
//             <Form id="createQuestion" className="mt-5">
//               <Row>
//               <Col md={4} xl={4} lg={4} xs={12} className="form-group">
//                       <Form.Label>Course:</Form.Label>
//                       <SelectField options={optionsCourses} placeholder="Select Course" onChange={handleChangeCourses} />
//                     </Col>
//                     </Row>
//                     <Row>
//                     {selectedOptionCourses && ( // Render module select box only if course is selected
//                     <Col md={6} xl={6} lg={6} xs={12} className="form-group">
//                         {/* <Form.Label>Module:</Form.Label> */}
//                         <CustomSelectField options={optionsModuleCourse} placeholder="Select Module" onChange={handleChangeModule} selected={formData.coursemodule} isSearchable handleModuleSubmit={handleModuleSubmit} />

//                     </Col>
//                      )}  
//                      {selectedOptionModule && ( // Render unit select box only if module is selected */} */}
//                   <Col md={6} xl={6} lg={6} xs={12} className="form-group">
//                     {/* <Form.Label>Unit:</Form.Label> */}
//                     {/* <SelectField options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} /> */}
//                     <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={formData.coursechapter} isSearchable handleUnitSubmit={handleUnitSubmit} />
//                   </Col>
//                  )}
//                    {selectedOptionUnit && ( // Render unit select box only if module is selected */} */}
//                   <Col md={6} xl={6} lg={6} xs={12} className="form-group">
//                     {/* <Form.Label>Lesson:</Form.Label> */}
//                     <LessonSelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={formData.lms} isSearchable handleLessonSubmit={handleLessonSubmit}></LessonSelectField>

//                     {/* <SelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} /> */}
//                     {/* <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={formData.coursechapter} isSearchable handleUnitSubmit={handleUnitSubmit}/> */}
//                   </Col>
//                  )} 
//                  {selectedOptionCourses && 
//                   <Col md={12} xl={12} lg={12} xs={12} className="form-group">
//                     <Form.Label>Assessment Title:</Form.Label>
//                     <SelectFieldQuiz
//                         options={existingAssessments}
//                         value={selectedAssessment}
//                         selectedAssessment={selectedAssessment}
//                         handleAssessmentChange={handleAssessmentChange}
//                         isSearchable
//                         selectedOptionCourses={selectedOptionCourses}
//                         selectedOptionModule={selectedOptionModule}
//                         selectedOptionUnit={selectedOptionUnit}
//                         selectedOptionLesson={selectedOptionLesson}
//                         handleQuizSubmit={handleQuizSubmit}
//                         placeholder="Select a Quiz"
//                         />
//                     </Col>
//                  } 
//                  <Col md={12} className="form-group">
//                   <Form.Group controlId="question">
//                     <Form.Label>Short Question</Form.Label>
//                     <Form.Control className="form-control" name="shortquestion" placeholder="Enter Short Form of Question" type="text" value={formData.shortquestion} onChange={handleChange} />
//                   </Form.Group>
//                 </Col>
//                 <Col md={12} className="form-group">
//                   <Form.Group controlId="question">
//                     <Form.Label>Question</Form.Label>
//                     {/* <Form.Control
//                       as="textarea"
//                       rows={3}
//                       name="question"
//                       value={formData.question}
//                       placeholder="Enter the question with a blank (e.g., The capital of France is ___)"
//                       onChange={handleChange}
//                     /> */}
//                     <QuillEditor
//                           name="question"
//                           value={formData.question}
//                           placeholder="Enter the question with a blank (e.g., The capital of France is ___)"
//                           onChange={(content) =>
//                             handleEditorChange("question", content)
//                           }
//                         />
//                   </Form.Group>
//                 </Col>
//                 <Col md={4} xl={4} lg={4} xs={12} className="form-group">
//                   <Form.Group className="form-group">
//                   <Form.Label>Difficulty Level</Form.Label>
//                   <Form.Control
//                     as="select"
//                     value={formData.difficultyLevel}
//                     onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
//                     required
//                   >
//                     <option value="">Select Difficulty Level</option>
//                     {[...Array(11).keys()].map((level) => (
//                       <option key={level} value={level}>
//                         {level}
//                       </option>
//                     ))}
//                   </Form.Control>
//                 </Form.Group>
//                 </Col>
//                 {/* <Col md={6} className="form-group">
//                   <Form.Label>Answer</Form.Label>
//                   <Form.Control
//                     type="text"
//                     placeholder="Enter the answer for the blank"
//                     name="answer"
//                     value={formData.answer}
//                     onChange={handleChange}
//                   />
//                 </Col> */}
//                             <Col md={12} xl={12} lg={12} xs={12} className="form-group">
//                       <Form.Group controlId="explanation">
//                         <Form.Label>Explanation</Form.Label>
//                         <QuillEditor
//                           name="explanation"
//                           value={formData.explanation}
//                           onChange={(content) =>
//                             handleEditorChange("explanation", content)
//                           }
//                         />
//                       </Form.Group>
//                     </Col>
//                 </Row>
//                 <Row>
//                 <Col md={6} className="form-group">
//                   <Button
//                    onClick={handleSubmit}
//                     type="submit"
//                     className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
//                   >
//                     Create Question
//                   </Button>
//                 </Col>
//               </Row>
//             </Form>
//           </div>
//         </Col>
//       </Row>
      
//       {/* <Modal show={showModal} onHide={() => setShowModal(false)}>
//         <Modal.Header >
//           <Modal.Title>Create New Quiz</Modal.Title>
//           <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
//             <i className='fa fa-close'></i>
//           </Button>
//         </Modal.Header>
//         <Modal.Body>
//           <SelectFieldQuiz onQuizCreated={fetchExistingAssessments} />
//         </Modal.Body>
//       </Modal> */}
//       <ToastContainer />
//     </DashboardContent>
//   );
// }

// export default FillInTheBlanks;

import React, { useState, useEffect } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { get, post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import SelectField from "./SelectField";
import SelectFieldQuiz from "./SelectFieldQuiz";
import CustomSelectField from "./CustomSelectField";
import UnitSelectField from "./UnitSelectField";
import QuillEditor from "./QuillEditor";
import LessonSelectField from "./LessonSelectField";


function FillInTheBlanks() {
  const [formData, setFormData] = useState({
    question: "",
    shortquestion: "",
    difficultyLevel: "",
    explanation: "",
    questionMarks: "",
  });
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
  const [selectedOptionModule, setSelectedOptionModule] = useState(null);
  const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
  const [optionsLessonUnit, setOptionsLessonUnit] = useState([]);
  const [selectedOptionLesson, setSelectedOptionLesson] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [existingAssessments, setExistingAssessments] = useState([]); 
  const [showModal, setShowModal] = useState(false);
  const [newModuleFormData, setNewModuleFormData] = useState({
    title: '',
  });
  const [isDraft, setIsDraft] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [checkTimeout, setCheckTimeout] = useState(null);
  
  const authorid = localStorage.getItem("authorid");

  useEffect(() => {
    fetchCourseOptions();
  }, []);

  const fetchExistingAssessments = async (selectedOptionCourses) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`assessmentquiz`);
      const role = localStorage.getItem("roletype");
      let option = "";
      if (role === 'organizationadmin') { 
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid)
      } else {
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid &&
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

  const fetchExistingSelectedAssessments = async (selectedQuiz) => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get(`assessmentquiz`);
      const role = localStorage.getItem("roletype");
      let option = "";
      if (role === 'organizationadmin') { 
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid)
      } else {
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid &&
          (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
      }
      const assessments = option
        .filter((assessment) => assessment.type === "Standard")
        .map((assessment) => ({
          value: assessment.id,
          label: assessment.title,
          isselected: assessment.id === selectedQuiz
        }));
      
      setExistingAssessments(assessments);
    } catch (error) {
      console.error('Error fetching existing assessments:', error);
    }
  };

  const fetchCourseOptions = async () => {
    const organizationid = localStorage.getItem("organizationid");

    try {
      const response = await get('courses');
      const role = localStorage.getItem("roletype");
      let option = "";
      if (role === 'organizationadmin') { 
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid)
      } else {
        option = response.response.filter(cours => cours.organization && cours.organization === organizationid && 
          (cours.updatedBy?.id === authorid || (!cours.updatedBy && cours.createdBy?.id === authorid)))
      }
      const options = option.map(course => ({
        value: course.id,
        label: course.course_title
      }));
      setOptionsCourse(options);
    } catch (error) {
      console.error('Error fetching Courses options:', error);
    }
  };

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
      console.error('Error fetching Lesson options:', error);
    }
  };

  const handleChangeModule = (selectedModule) => {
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
      console.error("Error fetching Lesson options:", error);
    }
  };

  const handleChangeLesson = (selectedLesson) => {
    setSelectedOptionLesson(selectedLesson);
    setFormData((prevState) => ({
      ...prevState,
      lms: selectedLesson,
    }));
  };

  const handleAssessmentChange = (selectedAssessment, event) => {
    if (event) {
      event.stopPropagation();
    }
    setSelectedAssessment(selectedAssessment.value);
    setFormData((prevState) => ({
      ...prevState,
      assessmentQuiz: selectedAssessment.value,
    }));
  };

  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    if (!selectedOptionCourses) {
      toast.error('Please select a course before creating a module');
      return;
    }
    
    try {
      const response = await post('coursemodule', { 
        title: filter, 
        organization: organizationid, 
        course: selectedOptionCourses,
        academicYear: localStorage.getItem("academicYear")
      });
      if (response.statusCode === 201) {
        toast.success('New module added successfully', {
          onClose: () => {
            fetchCourseModuleOptionfilter(selectedOptionCourses, filter);
            setNewModuleFormData({ title: '' });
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
    if (!selectedOptionModule) {
      toast.error('Please select a Module before creating a Unit');
      return;
    }
    
    try {
      const response = await post('/coursechapter', { 
        title: filter, 
        organization: organizationid,
        courseModule: selectedOptionModule,
        academicYear: localStorage.getItem("academicYear")
      });
      if (response.statusCode === 201) {
        toast.success('New Unit added successfully', {
          onClose: () => {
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

  const handleLessonSubmit = async (e, filter) => {
    e.preventDefault();
    const organizationid = localStorage.getItem("organizationid");
    if (!selectedOptionUnit) {
      toast.error('Please select a Unit before creating a Lesson');
      return;
    }
    
    try {
      const response = await post('/lms', { 
        lesson_title: filter, 
        organization: organizationid, 
        course: selectedOptionCourses, 
        courseModule: selectedOptionModule, 
        courseChapter: selectedOptionUnit,
        academicYear: localStorage.getItem("academicYear")
      });
      if (response.statusCode === 201) {
        toast.success('New Lesson added successfully', {
          onClose: () => {
            fetchUnitLessonOptionfilter(selectedOptionUnit, filter);
          }
        });
      } else {
        toast.error('Failed to add new Lesson');
      }
    } catch (error) {
      console.error('Error adding new Lesson:', error);
      toast.error('Failed to add new Lesson');
    }
  };

  const handleQuizSubmit = (selectedQuiz) => {
    fetchExistingSelectedAssessments(selectedQuiz);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  
    if (name === 'shortquestion' && value) {
      if (checkTimeout) clearTimeout(checkTimeout);
      
      const newTimeout = setTimeout(async () => {
        const response = await get('assessment');
        const existingQuestions = response.response.filter(question => question.organization?.id === localStorage.getItem('organizationid'));
        
        const isDuplicate = existingQuestions.some(
          question => question.shortquestion?.toLowerCase() === value.toLowerCase()
        );
  
        if (isDuplicate) {
          toast.error('This short question already exists. Please use a unique question.');
        }
      }, 500);
  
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
    
    if (!selectedAssessment) {
      toast.error('Please Select a Quiz before submitting.');
      return;
    }

    if (!isDraft && !isPublished) {
      toast.error('Please select either Draft or Publish before submitting.');
      return;
    }

    if (!formData.questionMarks || Number(formData.questionMarks) < 1) {
      toast.error('Please enter valid marks for this question (minimum 1).');
      return;
    }
    
    try {
      const roleid = localStorage.getItem("roleid");
      const roletype = localStorage.getItem("roletype");
      const organizationid = localStorage.getItem("organizationid");

      var CourseCluster = '';
      var assessmentCluster = '';
      
      if (roletype === 'superadmin') {
        CourseCluster = '65eef8496cbe0baacc3aab6f';
        assessmentCluster = '6607a835f89bfe1c7d5f0807';
      } else {
        CourseCluster = '65eef8586cbe0baacc3aae21';
        assessmentCluster = '6607a83df89bfe1c7d5f0809';
      }
      
      const formDataWithAnswer = {
        ...formData,
        type: 'fillInTheBlanks',
        organization: organizationid,
        assessmentCluster: assessmentCluster,
        courseCluster: CourseCluster,
        role: roleid,
        createdBy: authorid,
        academicYear: localStorage.getItem("academicYear"),
        isDraft: isDraft,
        isPublished: isPublished,
        status: isPublished,
        questionMarks: Number(formData.questionMarks),
      };
      
      const responseData = await post("assessment", formDataWithAnswer);
      
      if (responseData.statusCode === 201) {
  toast.success("Created Successfully", {
    onClose: () => {
      setFormData({
        question: '',
        shortquestion: '',
        difficultyLevel: '',
        explanation: '',
        questionMarks: '',
      });
      setIsDraft(false);
      setIsPublished(false);
    },
  });
}
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Failed to create question");
    }
  };

  return (
    <DashboardContent pageTitle="Create Question - Fill In the Blanks">
      <Row>
        <Col md={12}>
          <div className="student-info hidecheckox">
            <Form id="createQuestion" className="mt-5">
              <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Course:</Form.Label>
                  <SelectField options={optionsCourses} placeholder="Select Course" onChange={handleChangeCourses} />
                </Col>
              </Row>
              <Row>
                {selectedOptionCourses && (
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <CustomSelectField 
                      options={optionsModuleCourse} 
                      placeholder="Select Module" 
                      onChange={handleChangeModule} 
                      selected={formData.coursemodule} 
                      isSearchable 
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
                      selected={formData.coursechapter} 
                      isSearchable 
                      handleUnitSubmit={handleUnitSubmit} 
                    />
                  </Col>
                )}
                {selectedOptionUnit && (
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <LessonSelectField 
                      options={optionsLessonUnit} 
                      placeholder="Select Lesson" 
                      onChange={handleChangeLesson} 
                      selected={formData.lms} 
                      isSearchable 
                      handleLessonSubmit={handleLessonSubmit}
                    />
                  </Col>
                )} 
                {selectedOptionCourses && (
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
                )} 
                <Col md={12} className="form-group">
                  <Form.Group controlId="shortquestion">
                    <Form.Label>Short Question</Form.Label>
                    <Form.Control 
                      className="form-control" 
                      name="shortquestion" 
                      placeholder="Enter Short Form of Question" 
                      type="text" 
                      value={formData.shortquestion} 
                      onChange={handleChange} 
                    />
                  </Form.Group>
                </Col>
                <Col md={12} className="form-group">
                  <Form.Group controlId="question">
                    <Form.Label>Question</Form.Label>
                    <QuillEditor
                      name="question"
                      value={formData.question}
                      placeholder="Enter the question with a blank (e.g., The capital of France is ___)"
                      onChange={(content) => handleEditorChange("question", content)}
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
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Group controlId="questionMarks">
                    <Form.Label>Question Marks <span style={{ color: 'red' }}>*</span></Form.Label>
                    <Form.Control
                      type="number"
                      name="questionMarks"
                      className="form-control"
                      value={formData.questionMarks}
                      onChange={handleChange}
                      min="1"
                      placeholder="e.g. 5"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={12} xl={12} lg={12} xs={12} className="form-group">
                  <Form.Group controlId="explanation">
                    <Form.Label>Explanation</Form.Label>
                    <QuillEditor
                      name="explanation"
                      value={formData.explanation}
                      onChange={(content) => handleEditorChange("explanation", content)}
                    />
                  </Form.Group>
                </Col>
              </Row>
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
                <Col md={6} className="form-group">
                  <Button
                    onClick={handleSubmit}
                    type="submit"
                    className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                  >
                    Create Question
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

export default FillInTheBlanks;
