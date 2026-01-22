import React, { useEffect, useState } from "react";
import { Button, Upload, Table, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import Papa from "papaparse"; // For parsing CSV files
import { Col, Row, Spinner } from "react-bootstrap";
import { get, post } from "./rest";
import { Form } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx"; // For parsing Excel files

import DashboardContent from "./DashboardContent";
import SelectField from "./SelectField";
// Removed erroneous usage of 'link' variable

const BulkUpload = () => {
  const [fileList, setFileList] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedQuestions, setUploadedQuestions] = useState([]);

  const [formData, setFormData] = useState({
    question: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    correctanswer: [],
    course: null,
    coursemodule: null,
    coursechapter: null,
    pq_subject: null,
    pq_topic: null,
    pq_subtopic: null,
    assessmentQuiz: null,
  });

  const [optionsCourses, setOptionsCourses] = useState([]);
  const [optionsModule, setOptionsModule] = useState([]);
  const [optionsUnit, setOptionsUnit] = useState([]);
  const [optionsSubject, setOptionsSubject] = useState([]);
  const [optionsTopic, setOptionsTopic] = useState([]);
  const [optionsSubTopic, setOptionsSubTopic] = useState([]);
  const [existingAssessments, setExistingAssessments] = useState([]);

  useEffect(() => {
    fetchCourseOptions();
    fetchExistingAssessments();
    fetchSubjects();
  }, []);

  const authorid = localStorage.getItem("authorid");
  const fetchExistingAssessments = async () => {
    try {
      const organizationid = localStorage.getItem("organizationid");
      const response = await get("assessmentquiz");
      let role = localStorage.getItem("roletype");
      role = role.toLocaleLowerCase();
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
            (cours.updatedBy?.id === authorid ||
              (!cours.updatedBy && cours.createdBy?.id === authorid))
        );
      }
      const assessments = option
        .filter(
          (assessment) =>
            assessment.organization === organizationid &&
            assessment.type === "Standard"
        )
        .map((assessment) => ({
          value: assessment.id,
          label: assessment.title,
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
      const options = response.response
        .filter((course) => course.organization === organizationid)
        .map((course) => ({
          value: course.id,
          label: course.course_title,
        }));
      setOptionsCourses(options);
    } catch (error) {
      console.error("Error fetching course options:", error);
    }
  };

  const handleCourseChange = (selectedOption) => {
    setFormData((prevState) => ({ ...prevState, course: selectedOption }));
    fetchModuleOptions(selectedOption);
  };

  const fetchModuleOptions = async (courseId) => {
    try {
      const response = await get(`coursemodule?course=${courseId}`);
      const options = response.response.map((module) => ({
        value: module.id,
        label: module.title,
      }));
      setOptionsModule(options);
    } catch (error) {
      console.error("Error fetching module options:", error);
    }
  };

  const handleModuleChange = (selectedOption) => {
    setFormData((prevState) => ({
      ...prevState,
      coursemodule: selectedOption,
    }));
    fetchUnitOptions(selectedOption);
  };

  const fetchUnitOptions = async (moduleId) => {
    try {
      const response = await get(`coursechapter?courseModule=${moduleId}`);
      const options = response.response.map((unit) => ({
        value: unit.id,
        label: unit.title,
      }));
      setOptionsUnit(options);
    } catch (error) {
      console.error("Error fetching unit options:", error);
    }
  };

  const handleUnitChange = (selectedOption) => {
    setFormData((prevState) => ({
      ...prevState,
      coursechapter: selectedOption,
    }));
    // fetchLessonOptions(selectedOption);
  };

  const fetchSubjects = async () => {
    try {
      const response = await get("pqsubject");
      const options = response.response.map((subject) => ({
        value: subject.id,
        label: subject.title,
      }));
      setOptionsSubject(options);
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const handleSubjectChange = (selectedOption) => {
    setFormData((prevState) => ({ ...prevState, pq_subject: selectedOption }));
    fetchTopicOptions(selectedOption);
  };

  const fetchTopicOptions = async (subjectId) => {
    try {
      const response = await get(`pqtopic`);
      debugger;
      const options = response.response
        .filter((topic) => topic.pq_subject?.id === subjectId)
        .map((topic) => ({
          value: topic.id,
          label: topic.title,
        }));
      setOptionsTopic(options);
    } catch (error) {
      console.error("Error fetching topics:", error);
    }
  };

  const handleTopicChange = (selectedOption) => {
    setFormData((prevState) => ({ ...prevState, pq_topic: selectedOption }));
    fetchSubTopicOptions(selectedOption);
  };

  const fetchSubTopicOptions = async (topicId) => {
    try {
      const response = await get(`pqsubtopic?topic=${topicId}`);
      const options = response.response
        .filter((subtopic) => subtopic.pq_topic?.id === topicId)
        .map((subtopic) => ({
          value: subtopic.id,
          label: subtopic.title,
        }));
      setOptionsSubTopic(options);
    } catch (error) {
      console.error("Error fetching subtopics:", error);
    }
  };

  const handleSubTopicChange = (selectedOption) => {
    setFormData((prevState) => ({ ...prevState, pq_subtopic: selectedOption }));
  };

  const handleAssessmentChange = (selectedOption) => {
    setFormData((prevState) => ({
      ...prevState,
      assessmentQuiz: selectedOption,
    }));
  };

  const handleUpload = (file) => {
    const fileExtension = file.name.split(".").pop().toLowerCase();
    const reader = new FileReader();

    reader.onload = (event) => {
      const data = event.target.result;

      if (fileExtension === "csv") {
        Papa.parse(data, {
          header: true,
          complete: (result) => {
            let questins = result.data.filter((data) => data.shortquestion != "");
            setQuestions(questins);
            message.success("CSV file uploaded and parsed successfully!");
          },
          error: () => {
            message.error("Failed to parse the CSV file.");
          },
        });
      } else if (fileExtension === "xlsx") {
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        setQuestions(jsonData);
        message.success("Excel file uploaded and parsed successfully!");
      } else {
        message.error(
          "Unsupported file format. Please upload a CSV or Excel file."
        );
      }
    };

    if (fileExtension === "csv") {
      reader.readAsText(file);
    } else if (fileExtension === "xlsx") {
      reader.readAsBinaryString(file);
    }

    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    const statusList = [];

    try {
      for (let question of questions) {
        const formDataWithAnswer = {
          ...formData,
          organization: localStorage.getItem("organizationid"),
          shortquestion: question.shortquestion,
          question: question.question,
          explanation: question.explanation,
          answer1: question.answer1,
          answer2: question.answer2,
          answer3: question.answer3,
          answer4: question.answer4,
          answer5: question.answer5,
          ...(formData.type === "multipleChoice" && {
            // correct_answer: question.correct_answer,
            correctanswer: [question.correct_answer],
          }),
          ...(formData.type === "chooseTheCorrectAnswer" && {
            correctanswer: question.correctanswer,
          }),
          createdBy: localStorage.getItem("authorid"),
        };

        // API Call
        const responseData = await post("assessment", formDataWithAnswer);

        // Update Status
        if (responseData.statusCode === 201) {
          statusList.push({ question: question.question, status: "Success" });
        } else {
          statusList.push({ question: question.question, status: "Error" });
        }
      }

      setUploadedQuestions(statusList);
      setQuestions([]);
      setFormData({ ...formData }); // Reset the form
      toast.success("Questions uploaded successfully!");
    } catch (error) {
      toast.error("Error submitting questions.");
      console.error("Error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <DashboardContent pageTitle="Bulk Upload Questions">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <h3>Bulk Upload Questions</h3>
              <Row>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsCourses}
                    onChange={handleCourseChange}
                    placeholder="Select Course"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsModule}
                    onChange={handleModuleChange}
                    placeholder="Select Module"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsUnit}
                    onChange={handleUnitChange}
                    placeholder="Select Unit"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsSubject}
                    onChange={handleSubjectChange}
                    placeholder="Select Subject"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsTopic}
                    onChange={handleTopicChange}
                    placeholder="Select Topic"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={optionsSubTopic}
                    onChange={handleSubTopicChange}
                    placeholder="Select Subtopic"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={existingAssessments}
                    onChange={handleAssessmentChange}
                    placeholder="Select Assessment"
                  />
                </Col>
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={[...Array(11).keys()].map((i) => ({
                      value: i,
                      label: i,
                    }))}
                    onChange={(value) =>
                      setFormData((prevState) => ({
                        ...prevState,
                        difficultyLevel: value,
                      }))
                    }
                    placeholder="Select Difficulty Level"
                  />
                </Col>

                {/* Add Question Type SelectBox */}
                <Col md={4} lg={4} className="form-group my-3">
                  <SelectField
                    className="form-control"
                    options={[
                      { value: "multipleChoice", label: "Multiple Choice" },
                      { value: "fillInTheBlanks", label: "Fill in the Blanks" },
                      {
                        value: "chooseTheCorrectAnswer",
                        label: "Choose the Correct Answer",
                      },
                    ]}
                    onChange={(value) =>
                      setFormData((prevState) => ({
                        ...prevState,
                        type: value,
                      }))
                    }
                    placeholder="Select Question Type"
                  />
                </Col>
              </Row>
              <Row>
                <Col md={4} lg={4} className="form-group my-3">
              <Upload beforeUpload={handleUpload} fileList={fileList}>
                <Button icon={<UploadOutlined />}>Upload CSV or Excel</Button>
              </Upload>
              </Col>
              <Col md={4} lg={4} className="form-group my-3">

              <Button
                className="mb-3"
                type="primary"
                onClick={() => {
                  
                  // Download sample file from the public folder
                  const link = document.createElement("a");
                  link.href = "/sample.csv"; // Make sure sample.csv is in your public folder
                  link.download = "sample.csv";
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
              >
                Download Sample File
              </Button>
              </Col>
              </Row>
              <Table
                className="mt-3"
                dataSource={questions}
                columns={[
                  {
                    title: "Short Question",
                    dataIndex: "shortquestion",
                    key: "shortquestion",
                  },
                  { title: "Question", dataIndex: "question", key: "question" },
                  { title: "Answer 1", dataIndex: "answer1", key: "answer1" },
                  { title: "Answer 2", dataIndex: "answer2", key: "answer2" },
                  { title: "Answer 3", dataIndex: "answer3", key: "answer3" },
                  { title: "Answer 4", dataIndex: "answer4", key: "answer4" },
                  { title: "Answer 5", dataIndex: "answer5", key: "answer5" },
                  {
                    title: "Correct Answer",
                    dataIndex: formData.type === "multipleChoice" ? "correct_answer" : "correctanswer",
                    key: "answer",
                    render: (text, record) => {
                      switch (formData.type) {
                        case "multipleChoice":
                          return record.correct_answer;
                        case "chooseTheCorrectAnswer":
                          return record.correctanswer;
                        default:
                          return text;
                      }
                    }
                  },
                  {
                    title: "Explanation",
                    dataIndex: "explanation",
                    key: "explanation",
                  },
                ]}
                scroll={{ x: "max-content" }} // Add this line for scroll and max-content width
                bordered
                pagination={false} // Optional: Disable pagination if you want all rows visible at once
                responsive
              />
              <Button onClick={handleSubmit} className="pt-2 mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                Submit
              </Button>
              {isUploading && (
                <div className="uploading-status">
                  <Spinner animation="border" />
                  <span>Uploading questions...</span>
                </div>
              )}

              {uploadedQuestions.length > 0 && (
                <div className="results-section">
                  <h3>Upload Results</h3>
                  <Table
                    className="mt-3"
                    dataSource={uploadedQuestions}
                    columns={[
                        {
                            title: "Status",
                            dataIndex: "status",
                            key: "status",
                            render: (status) => (
                              <span
                                style={{
                                  color: status === "Success" ? "green" : "red",
                                }}
                              >
                                {status}
                              </span>
                            ),
                          },
                      {
                        title: "Question",
                        dataIndex: "question",
                        key: "question",
                      },
                      
                    ]}
                    scroll={{ x: "max-content" }} // Add this line for scroll and max-content width
                    bordered
                    pagination={false} // Optional: Disable pagination if you want all rows visible at once
                    responsive
                  />
                </div>
              )}
            </div>
          </div>
        </Col>
      </Row>
    </DashboardContent>
  );
};

export default BulkUpload;
