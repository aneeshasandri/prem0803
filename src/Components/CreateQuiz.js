import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import QuillEditor from "./QuillEditor";
import { toast } from "react-toastify";
import { get, post } from "./rest";
import { useEffect, useState } from "react";
import SelectField from "./SelectField";
import UnitSelectField from "./UnitSelectField";
import CustomSelectField from "./CustomSelectField";
import LessonSelectField from "./LessonSelectField";

const CreateQuiz = ({
    onClose // New prop to handle modal close
  }) => {
    const [showModal, setShowModal] = useState(true);
    const [quizData, setQuizData] = useState({
      title: "",
      description: "",
      averagePassPercentage: "",
      difficultyLevel: "",
      timer: "",
    });
    const authorid = localStorage.getItem("authorid");

    const [optionsCourses, setOptionsCourse] = useState([]);
    const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [optionsModuleCourse, setOptionsModuleCourse] = useState([]);
    const [selectedOptionModule, setSelectedOptionModule] = useState(null);
    const [optionsUnitModule, setOptionsUnitModule] = useState([]);
    const [selectedOptionUnit, setSelectedOptionUnit] = useState(null);
    const [optionsLessonUnit, setOptionsLessonUnit] = useState([]);
    const [selectedOptionLesson, setSelectedOptionLesson] = useState(null);
    useEffect (() => {
        fetchCourseOptions();
    }, []);
    const fetchCourseOptions = async () => {
        const organizationid = localStorage.getItem("organizationid");
        try {
            debugger
          const response = await get("courses");
          debugger
          const role = localStorage.getItem("roletype");
          let option = "";
          if (role === "organizationadmin") {
            debugger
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
        setQuizData((prevState) => ({
          ...prevState,
          course: selectedOptionCourses,
        }));
        fetchCourseModuleOption(selectedOptionCourses);
        setOptionsUnitModule([]);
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
    
      // Handle module change
      const handleChangeModule = (selectedModule) => {
        // const selectedModule = event.target.value;
    
        setSelectedOptionModule(selectedModule);
        setQuizData((prevState) => ({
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
        setQuizData((prevState) => ({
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
        setQuizData((prevState) => ({
          ...prevState,
          lms: selectedLesson,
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
            setQuizData((prevState) => ({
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
            setQuizData((prevState) => ({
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
            coursemodule: selectedOptionModule,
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
    // const handleQuizzSubmit = async (e) => {
    //   e.preventDefault();
    //   debugger
    //   const organizationid = localStorage.getItem("organizationid");
  
    //   try {
    //     const response = await post("assessmentquiz", {
    //       ...quizData,
    //       organization: organizationid,
    //       course: selectedOptionCourses,
    //       coursemodule: selectedOptionModule,
    //       coursechapter: selectedOptionUnit,
    //       lms: selectedOptionLesson,
    //       type: "Standard",
    //       createdBy: localStorage.getItem("authorid")
    //     });
  
    //     if (response.statusCode === 201) {
    //       // handleQuizzSubmit(response.response.assessmentQuiz?.id); // Notify parent component
    //       toast.success("Quiz created successfully!",{
    //         onClose: () => {
    //           window.location.href = "/assessments";
    //         }
    //       });
    //       onClose(); // Close modal after success
    //     } else {
    //       toast.error("Failed to create quiz");
    //     }
    //   } catch (error) {
    //     console.error("Error creating quiz:", error);
    //     toast.error("Failed to create quiz");
    //   }
    // };
   
    const handleQuizzSubmit = async (e) => {
  e.preventDefault();
  const organizationid = localStorage.getItem("organizationid");

  try {
    const response = await post("assessmentquiz", {
      ...quizData,
      organization: organizationid,
      course: selectedOptionCourses,
      coursemodule: selectedOptionModule,
      coursechapter: selectedOptionUnit,
      lms: selectedOptionLesson,
      type: "Standard",
      createdBy: localStorage.getItem("authorid")
    });

    if (response.statusCode === 201) {
      
      setQuizData({
        title: "",
        description: "",
        averagePassPercentage: "",
        difficultyLevel: "",
        timer: "",
      });
      setSelectedOptionCourses(null);
      setSelectedOptionModule(null);
      setSelectedOptionUnit(null);
      setSelectedOptionLesson(null);
      setOptionsModuleCourse([]);
      setOptionsUnitModule([]);
      setOptionsLessonUnit([]);

      
      toast.success("Quiz created successfully!", {
        onClose: () => {
          window.location.href = "/assessments";
        }
      });
      
      
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      toast.error("Failed to create quiz");
    }
  } catch (error) {
    console.error("Error creating quiz:", error);
    toast.error("Failed to create quiz");
  }
};
    const handleCloseModal = () => {
      setShowModal(false);
      onClose(); // Trigger parent close handler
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
          setQuizData(prevState => ({
            ...prevState,
            lms: selectedLesson?.value
          }));
        }
      } catch (error) {
        console.error('Error fetching Unit options:', error);
      }
    };
    return (
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header className="d-flex justify-content-between">
          <Modal.Title>Create New Quiz</Modal.Title>
          <Button
            variant="link"
            onClick={handleCloseModal}
            style={{ border: "none", boxShadow: "none" }}
          >
            <i className="fa fa-close"></i>
          </Button>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleQuizzSubmit}>
          <Row>
                <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                  <Form.Label>Course:</Form.Label>
                  <SelectField
                    options={optionsCourses}
                    placeholder="Select Course"
                    onChange={handleChangeCourses}
                  />
                </Col>
              </Row>
                {selectedOptionCourses && ( // Render module select box only if course is selected
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* <Form.Label>Module:</Form.Label> */}
                    <CustomSelectField
                      options={optionsModuleCourse}
                      placeholder="Select Module"
                      onChange={handleChangeModule}
                      isSearchable
                      selected={quizData.coursemodule}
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
                      selected={quizData.coursechapter}
                      handleUnitSubmit={handleUnitSubmit}
                    />
                  </Col>
                )}
                {selectedOptionUnit && ( // Render unit select box only if module is selected */} */}
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    {/* <Form.Label>Lesson:</Form.Label>
                    <SelectField
                      options={optionsLessonUnit}
                      placeholder="Select Lesson"
                      onChange={handleChangeLesson}
                    /> */}
                    <LessonSelectField options={optionsLessonUnit} placeholder="Select Lesson" onChange={handleChangeLesson} selected={quizData.lms} isSearchable handleLessonSubmit={handleLessonSubmit}></LessonSelectField>

                    {/* <UnitSelectField  options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} selected={quizData.coursechapter} isSearchable handleUnitSubmit={handleUnitSubmit}/> */}
                  </Col>
                )}
              <Form.Group className="form-group">
                <Form.Label>Quiz Title</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter quiz title"
                  value={quizData.title}
                  onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                  required
                />
              </Form.Group>
            
              <Form.Group className="form-group">
                <Form.Label>Quiz Description</Form.Label>
                <QuillEditor
                  value={quizData.description}
                  onChange={(content) => setQuizData({ ...quizData, description: content })}
                  required
                />
              </Form.Group>
              <Row>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Form.Group  className="form-group">
              <Form.Label>Average Pass Percentage</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter average pass percentage"
                value={quizData.averagePassPercentage}
                onChange={(e) =>
                  setQuizData({
                    ...quizData,
                    averagePassPercentage: e.target.value,
                  })
                }
                required
              />
            </Form.Group>
              </Col>
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Form.Group className="form-group">
              <Form.Label>Difficulty Level</Form.Label>
              <Form.Control
                as="select"
                value={quizData.difficultyLevel}
                onChange={(e) =>
                  setQuizData({
                    ...quizData,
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
              <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Form.Group className="form-group">
              <Form.Label>Timer (in minutes)</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter quiz timer"
                value={quizData.timer}
                onChange={(e) => setQuizData({ ...quizData, timer: e.target.value })}
                required
              />
            </Form.Group>
              </Col>
            </Row>
            <Button variant="primary" type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
              Create Quiz
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    );
  };
  
  export default CreateQuiz;
  