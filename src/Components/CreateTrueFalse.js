import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { get, post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";
import CustomSelectField from "./CustomSelectField";

function CreateTrueFalse() {
  const [formData, setFormData] = useState({
    question: "",
    True: "",
    answer2: "",
    answer3: "",
    answer4: "",
    correctanswer:""
  });
  const [selectedOption, setSelectedOption] = useState(null);
  const [optionsCourses, setOptionsCourse] = useState([]);
  const [selectedOptionCourses, setSelectedOptionCourses] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [optionsModuleCourse, setOptionsModuleCourse] = useState([]); // State for module options
  const [selectedOptionModule, setSelectedOptionModule] = useState(null); // State for selected module
  const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
  const [selectedOptionUnit, setSelectedOptionUnit] = useState(null); // State for selected unit

  useEffect(() => {
    fetchCourseOptions();
  }, []);
  const fetchCourseOptions = async () => {
    try {
      const response = await get('courses');
      const options = response.response.map(course => ({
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

  // Handle module change
  const handleChangeModule = (selectedModule) => {
    // const selectedModule = event.target.value;

    setSelectedOptionModule(selectedModule);
    setFormData((prevState) => ({
      ...prevState,
      coursemodule: selectedModule,
    }));
    fetchCourseUnitOption(selectedModule)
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
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleEditorChange = (name, content) => {
    setFormData((prevState) => ({
      ...prevState,
      [name]: content,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const roleid = localStorage.getItem("roleid");
    const roletype = localStorage.getItem("roletype");
    formData.type = 'multipleChoice';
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
        correctanswer: selectedOption,
        assessmentCluster: assessmentCluster,
        courseCluster: CourseCluster,
        role:roleid
      };
      
      const responseData = await post("assessment", formDataWithAnswer);
      if (responseData.statusCode === 201) {
        toast.success("Created Successfully", {
          onClose: () => {
            window.location.href = "/questionbank";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };
  const handleModuleSubmit = async (e, filter) => {
    e.preventDefault();
    
    try {
      
      const response = await post('/coursemodule', { title: filter });
      if (response.statusCode === 201) {
        toast.success('New module added successfully');
        
        // setSelectedOptionModule({
        //   value: filter,
        //   label: filter,
        // });
        // 
        // fetchCourseModuleOptions().then(() => {
        //   // Set the selected module to the newly added module
        //   setSelectedOptionModule({
        //     value: response.response.id,
        //     label: filter,
        //   });
        // });

        fetchCourseModuleOption(filter);
      } else {
        toast.error('Failed to add new module');
      }
    } catch (error) {
      console.error('Error adding new module:', error);
      toast.error('Failed to add new module');
    }
  };

  return (
    <DashboardContent pageTitle="Create Question - Multiple Choice">
      <Row>
        <Col md={12}>
              
              <div className="student-info hidecheckox">
                <Form onSubmit={handleSubmit} id="createQuestion" className="mt-5">
                  <Row>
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
                    <Col md={6} xl={6} lg={6} xs={12}>
                      <Form.Label></Form.Label>
                      <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Answer 1"
                          name="Answers"
                          id="True"
                          checked={selectedOption === "True"}
                          onChange={() => setSelectedOption("True")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 2"
                          name="Answers"
                          id="Answer2"
                          checked={selectedOption === "Answer2"}
                          onChange={() => setSelectedOption("Answer2")}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="mt-4">
                      <Form.Label>Correct Answer</Form.Label>
                      <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Answer 1"
                          name="Answers"
                          id="True"
                          checked={selectedOption === "True"}
                          onChange={() => setSelectedOption("True")}
                        />
                        <Form.Check
                          type="radio"
                          label="Answer 2"
                          name="Answers"
                          id="Answer2"
                          checked={selectedOption === "Answer2"}
                          onChange={() => setSelectedOption("Answer2")}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Form.Label>Course:</Form.Label>
                      <SelectField options={optionsCourses} placeholder="Select Course" onChange={handleChangeCourses} />
                    </Col>
                    {selectedOptionCourses && ( // Render module select box only if course is selected
                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                        {/* <Form.Label>Module:</Form.Label> */}
                        <CustomSelectField options={optionsModuleCourse} onChange={handleChangeModule} isSearchable handleModuleSubmit={handleModuleSubmit}/>

                    </Col>
                     )}  
                     {selectedOptionModule && ( // Render unit select box only if module is selected */} */}
                  <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                    <Form.Label>Unit:</Form.Label>
                    <SelectField options={optionsUnitModule} placeholder="Select Unit" onChange={handleChangeUnit} />
                  </Col>
                 )} 

                    <Col md={6} xl={6} lg={6} xs={12} className="form-group">
                      <Button
                        type="submit"
                        className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >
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

export default CreateTrueFalse;
