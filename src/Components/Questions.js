import React, { useState, useEffect } from 'react';
import DashboardContent from './DashboardContent';
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { del, get } from './rest';
import SelectField from './SelectField';
import { useCallback } from 'react';

function Questions() {
    const [assessments, setAssessments] = useState([]);
    const [filteredAssessments, setFilteredAssessments] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [assessmentsPerPage, setAssessmentsPerPage] = useState(6);
    const [searchQuery, setSearchQuery] = useState('');

    const [optionsCourses, setOptionsCourse] = useState([]);
    const [optionsModuleCourse, setOptionsModuleCourse] = useState([]); // State for module options
    const [optionsUnitModule, setOptionsUnitModule] = useState([]); 
    const [optionsAssessment, setOptionsAssessment] = useState([]);
    const [optionsSubjects, setOptionsSubjects] = useState([]);
    const [optionsTopics, setOptionsTopics] = useState([]);
    const [optionsSubTopics, setOptionsSubTopics] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedTopic, setSelectedTopic] = useState('');
    const [selectedSubTopic, setSelectedSubTopic] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedModule, setSelectedModule] = useState('');
    const [selectedUnit, setSelectedUnit] = useState('');
    const [selectedAssessment, setSelectedAssessment] = useState('');
    const [sortConfig, setSortConfig] = useState({
      key: null,
      direction: 'ascending'
    });
    
    const sortData = (key) => {
      let direction = 'ascending';
      if (sortConfig.key === key && sortConfig.direction === 'ascending') {
        direction = 'descending';
      }
      setSortConfig({ key, direction });
    
      const sortedData = [...filteredAssessments].sort((a, b) => {
        let aValue = key === 'quiz' ? a?.assessmentQuiz?.title :
                     key === 'course' ? a?.course?.course_title :
                     key === 'difficultyLevel' ? a[key] :
                     key === 'subject' ? a?.pq_subject_name :
                     key === 'topic' ? a?.pq_topic_name :
                     key === 'subtopic' ? a?.pq_subtopic_name :
                     a[key];
        let bValue = key === 'quiz' ? b?.assessmentQuiz?.title :
                     key === 'course' ? b?.course?.course_title :
                     key === 'difficultyLevel' ? b[key] :
                     key === 'subject' ? b?.pq_subject_name :
                     key === 'topic' ? b?.pq_topic_name :
                     key === 'subtopic' ? b?.pq_subtopic_name :
                     b[key];
    
        if (!aValue) aValue = '';
        if (!bValue) bValue = '';
    
        if (direction === 'ascending') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    
      setFilteredAssessments(sortedData);
    };
    

    var organizationid = localStorage.getItem("organizationid");

   // Fetch course options
      const fetchCourseOptions = async () => {
        try {
          const response = await get('courses');
          const options = response.response
          .filter(course => course.organization === organizationid  )
          .map(course => ({
            value: course.id,
            label: course.course_title
          }));
          // Set course options
          setOptionsCourse(options);
        } catch (error) {
          console.error('Error fetching Courses options:', error);
        }
      };
  
      // Handle change for Courses dropdown
      const handleChangeCourses = (selectedOptionCourses) => {
        setSelectedCourse(selectedOptionCourses);
        fetchAssessments();
        fetchCourseModuleOption(selectedOptionCourses); 
      };
  
      // Fetch module options based on selected course
      const fetchCourseModuleOption = async (selectedOptionCourses) => {
        try {
          const response = await get(`coursemodule?course=${selectedOptionCourses}`);
          // Assuming response is an array of module objects with 'id' and 'title' properties
          const options = response.response.map(module => ({
            value: module.id,
            label: module.title
          }));
          // Set module options
          setOptionsModuleCourse(options);
        } catch (error) {
          console.error("Error fetching Module options:", error);
        }
      };
  
      // Handle change for Modules dropdown
      const handleChangeModule = (selectedOptionModule) => {
        setSelectedModule(selectedOptionModule);
        fetchAssessments();
        fetchCourseUnitOption(selectedOptionModule);
      };
  
      // Fetch unit options based on selected module
      const fetchCourseUnitOption = async (selectedOptionModule) => {
        try {
          const response = await get(`coursechapter?courseModule=${selectedOptionModule}`);
          // Assuming response is an array of unit objects with 'id' and 'title' properties
          const options = response.response.map(unit => ({
            value: unit.id,
            label: unit.title
          }));
          // Set unit options
          setOptionsUnitModule(options);
        } catch (error) {
          console.error("Error fetching Unit options:", error);
        }
      };
  
      // Handle change for Units dropdown
      const handleChangeUnit = (selectedOptionUnit) => {
        setSelectedUnit(selectedOptionUnit);
        fetchAssessments();
      };
  
      // Handle change for Assessments dropdown
      const handleChangeAssessment = (selectedOptionAssessment) => {
        setSelectedAssessment(selectedOptionAssessment);
        fetchAssessments();
      };
      const fetchAssessmentQuiz = async () => {
        try {
          get('assessmentquiz')
            .then(response => {
              var role = localStorage.getItem("roletype");
              var organizationid = localStorage.getItem("organizationid");
              var qundata ='';
              // if (role === 'superadmin') {
              //   qundata = response.response;
              // } else if (role === 'organizationadmin') {
              //   qundata = response.response.filter(admin => admin.organization?.id === organizationid);
              // }
              if(role === 'superadmin'){
                qundata = response.response.filter(qun => qun.role?.roletype === 'superadmin'); 
              } else if (role === 'organizationadmin'){
                qundata = response.response.filter(qun => qun.organization && qun.organization === organizationid);
                // qundata = response.response;
              } else {
                qundata = response.response;
              }
              
              setAssessments(qundata);
              const options = qundata.map(ass => ({
                  value: ass.id,
                  label: ass.title
                }));
                // Set course options
                setOptionsAssessment(options);
              
            })
            .catch(error => console.error('Error fetching data:', error));            
        } catch (error) {
          console.error('Error fetching Assessments:', error);
        }
      };

      const fetchAssessments = useCallback(async () => {
        try {
            const organizationid = localStorage.getItem("organizationid");
            var authorid = localStorage.getItem("authorid");
            const role = localStorage.getItem("roletype");

            const [subjectsResponse, topicsResponse, subtopicsResponse] = await Promise.all([
              get('pqsubject'),
              get('pqtopic'), 
              get('pqsubtopic')
            ]);
    // Create lookup maps
    const subjectMap = new Map(subjectsResponse.response.map(s => [s.id, s.title]));
    const topicMap = new Map(topicsResponse.response.map(t => [t.id, t.title]));
    const subtopicMap = new Map(subtopicsResponse.response.map(st => [st.id, st.title]));

            const queryParams = [];

            if (selectedCourse) {
                queryParams.push(`course=${selectedCourse}`);
            }
            if (selectedModule) {
                queryParams.push(`coursemodule=${selectedModule}`);
            }
            if (selectedUnit) {
                queryParams.push(`coursechapter=${selectedUnit}`);
            }
            if (selectedAssessment) {
                queryParams.push(`assessmentQuiz=${selectedAssessment}`);
            }
            if (selectedSubject) {
              queryParams.push(`pq_subject=${selectedSubject}`);
          }
          if (selectedTopic) {
              queryParams.push(`pq_topic=${selectedTopic}`);
          }
          if (selectedSubTopic) {
              queryParams.push(`pq_subtopic=${selectedSubTopic}`);
          }

            // Construct the query string
            const queryString = queryParams.join('&');
            
            // Fetch assessments with applied filters
            const response = await get(`assessment?${queryString}`);
            
            // Filter the assessments based on role and organization
            let filteredAssessments = response.response;

                // Add names using lookup maps
            filteredAssessments = filteredAssessments.map(assessment => ({
              ...assessment,
              pq_subject_name: subjectMap.get(assessment.pq_subject),
              pq_topic_name: topicMap.get(assessment.pq_topic),
              pq_subtopic_name: subtopicMap.get(assessment.pq_subtopic)
            }));

            if (role === 'superadmin') {
                filteredAssessments = filteredAssessments.filter(qun => qun.role?.slug === 'superadmin');
            } else if (role === 'organizationadmin') {
                filteredAssessments = filteredAssessments.filter(qun => qun.role?.slug !== 'superadmin' 
                  && qun.organization && qun.organization?.id === organizationid);
            } else {
              debugger
              filteredAssessments = filteredAssessments.filter(qun => 
                qun.role?.slug !== 'superadmin' && 
                qun.organization && 
                qun.organization?.id === organizationid && 
                (qun?.updatedBy?.id === authorid || (!qun?.updatedBy && qun?.createdBy?.id === authorid) || qun.role?.slug === "organizationadmin" || qun.rol?.slud === "organizationuser")
              );
              
            }
            filteredAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            // Update state with filtered assessments
                        
            setAssessments(filteredAssessments);
            setFilteredAssessments(filteredAssessments);
        } catch (error) {
            console.error('Error fetching Assessments:', error);
        }
      }, [selectedCourse, selectedModule, selectedUnit, selectedAssessment, selectedSubject, selectedTopic, selectedSubTopic]);    

  // useEffect hook for initial fetch
  useEffect(() => {
    const fetchData = async () => {
        try {
            await fetchAssessmentQuiz();
            await fetchCourseOptions();
            await fetchSubjectOptions();
            await fetchAssessments();
        } catch (error) {
            console.error('Error fetching initial data:', error);
        }
    };
    fetchData();
}, [fetchAssessments]);

// useEffect hook for fetching assessments whenever filters change
useEffect(() => {
    fetchAssessments();
  }, [selectedCourse, selectedModule, selectedUnit, selectedAssessment, selectedSubject, selectedTopic, selectedSubTopic]);

const fetchSubjectOptions = async () => {
  try {
    const response = await get('pqsubject');
    const options = response.response.filter(subject => subject?.organization?.id === organizationid).map(subject => ({
      value: subject.id,
      label: subject.title
    }));
    setOptionsSubjects(options);
  } catch (error) {
    console.error('Error fetching Subject options:', error);
  }
};

const handleChangeSubject = (selectedOptionSubject) => {
  setSelectedSubject(selectedOptionSubject);
  fetchAssessments();
  fetchTopicOptions(selectedOptionSubject);
};

const fetchTopicOptions = async (selectedOptionSubject) => {
  try {
    const response = await get(`pqtopic`);
    const options = response.response.filter(topic => topic?.pq_subject?.id === selectedOptionSubject && topic?.organization === organizationid).map(topic => ({
      value: topic.id,
      label: topic.title
    }));
    setOptionsTopics(options);
  } catch (error) {
    console.error('Error fetching Topic options:', error);
  }
};

const handleChangeTopic = (selectedOptionTopic) => {
  setSelectedTopic(selectedOptionTopic);
  fetchAssessments();
  fetchSubTopicOptions(selectedOptionTopic);
};

const fetchSubTopicOptions = async (selectedOptionTopic) => {
  try {
    const response = await get(`pqsubtopic`);
    const options = response.response.filter(subtopic => subtopic?.pq_topic?.id === selectedOptionTopic && subtopic?.organization === organizationid).map(subtopic => ({
      value: subtopic.id,
      label: subtopic.title
    }));
    setOptionsSubTopics(options);
  } catch (error) {
    console.error('Error fetching SubTopic options:', error);
  }
};

const handleChangeSubTopic = (selectedOptionSubTopic) => {
  setSelectedSubTopic(selectedOptionSubTopic);
  fetchAssessments();
};

    // // Filter assessments based on search query
    // const handleSearch = () => {
    //     filterAssessments(searchQuery);
    //   };
      const handleChange = (e) => {
        setSearchQuery(e.target.value);
    };
    
    useEffect(() => {
      const filterAssessments = () => {
          const filteredQuizs = assessments.filter(quiz => {
              const query = searchQuery.toLowerCase();
              return (
                  quiz?.assessmentQuiz?.title?.toLowerCase().includes(query) ||
                  quiz?.type?.toLowerCase().includes(query) ||
                  quiz?.course?.course_title?.toLowerCase().includes(query) ||
                  quiz?.shortquestion?.toLowerCase().includes(query) ||
                  String(quiz?.difficultyLevel || '').includes(query) ||
                  quiz?.pq_subject_name?.toLowerCase().includes(query) ||
                  quiz?.pq_topic_name?.toLowerCase().includes(query) ||
                  quiz?.pq_subtopic_name?.toLowerCase().includes(query)          
              );
          });
          setFilteredAssessments(filteredQuizs);
          setCurrentPage(1);
      };
  
      filterAssessments();
  }, [searchQuery, assessments]);
  
    const indexOfLastquiz = currentPage * assessmentsPerPage;
    const indexOfFirstquiz = indexOfLastquiz - assessmentsPerPage;
    const currentquizs = filteredAssessments.slice(indexOfFirstquiz, indexOfLastquiz);
    async function handleDelete(Id) {
      try {
        await del(`assessment/${Id}`);
        fetchAssessments();
      } catch (error) {
        console.error('Error deleting Assessments:', error);
      }
    }
    const getPageNumbers = () => {
      const totalPages = Math.ceil(filteredAssessments.length / assessmentsPerPage);
      const pageNumbers = [];
      const maxVisiblePages = 5;
  
      if (totalPages <= maxVisiblePages) {
        for (let i = 1; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);
  
        if (startPage > 1) pageNumbers.push(1, '...');
        for (let i = startPage; i <= endPage; i++) {
          pageNumbers.push(i);
        }
        if (endPage < totalPages) pageNumbers.push('...', totalPages);
      }
      return pageNumbers;
    };
  
    const handlePrevious = () => {
      if (currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    };
  
    const handleNext = () => {
      if (currentPage < Math.ceil(filteredAssessments.length / assessmentsPerPage)) {
        setCurrentPage(currentPage + 1);
      }
    };

    const handleRowsPerPageChange = (e) => {
      setAssessmentsPerPage(Number(e.target.value));
      setCurrentPage(1);
    };
    const stripHTMLAndTrim = (html, length) => {
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = html || ""; // Safely handle null or undefined
      const plainText = tempDiv.textContent || tempDiv.innerText || ""; // Extract plain text
      return plainText.substring(0, length);
    };
    
  return (
    <DashboardContent pageTitle="Question Bank">
  <div>
        <Row className='text-right my-5'>
        <Col md={4} className="form-group">
        <Form.Control 
            type="text" 
            name="name" 
            value={searchQuery} 
            onChange={handleChange} 
            placeholder="Search ..." 
            className="form-control" 
        />
    </Col>
          <Col md={{span:3, offset:5}}>
            <Button type="button" onClick={()=>window.location='/createquestion'} className="fw-btn-fill btn-gradient-yellow">Create Question/Quiz</Button>
            <Button type="button" onClick={()=>window.location='/bulkupload'} className="fw-btn-fill btn-gradient-yellow mt-5">Bulk Upload Question/Quiz</Button>
          </Col>
        </Row>

      {/* <Form onSubmit={handleSubmit} className="mg-b-20"> */}
      <Row className="mb-3">
   
</Row>

        <Row className='mb-3 form-group'>
          <span>Sort By:</span>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsCourses} value={selectedCourse} placeholder="Select Course" onChange={(selectedCourse) => handleChangeCourses(selectedCourse)}>
              {/* Course options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsModuleCourse} value={selectedModule} placeholder="Select Module" onChange={(selectedModule) => handleChangeModule(selectedModule)}>
              {/* Module options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsUnitModule} value={selectedUnit} placeholder="Select Unit" onChange={(selectedUnit) => handleChangeUnit(selectedUnit)}>
              {/* Unit options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsAssessment} value={selectedAssessment} placeholder="Select Assessment" onChange={(selectedAssessment) => handleChangeAssessment(selectedAssessment)}>
              {/* Assessment options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsSubjects} value={selectedSubject} placeholder="Select Subject" onChange={(selectedSubject) => handleChangeSubject(selectedSubject)}>
              {/* Subject options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsTopics} value={selectedTopic} placeholder="Select Topic" onChange={(selectedTopic) => handleChangeTopic(selectedTopic)}>
              {/* Topic options */}
            </SelectField>
          </Col>
          <Col md={3} className="form-group my-2">
            <SelectField options={optionsSubTopics} value={selectedSubTopic} placeholder="Select Sub Topic" onChange={(selectedSubTopic) => handleChangeSubTopic(selectedSubTopic)}>
              {/* Sub Topic options */}
            </SelectField>
          </Col>
        </Row>
        <Row>
        <Col md={{span:1, offset:11}} className="form-group mb-4">
            <Form.Label>Rows</Form.Label>
            <Form.Control as="select" value={assessmentsPerPage} onChange={handleRowsPerPageChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </Form.Control>
          </Col>
        </Row>
        <Row>
        <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th onClick={() => sortData('quiz')} style={{cursor: 'pointer'}}>
              Quiz {sortConfig.key === 'quiz' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('course')} style={{cursor: 'pointer'}}>
              Course {sortConfig.key === 'course' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('question')} style={{cursor: 'pointer'}}>
              Question {sortConfig.key === 'question' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('difficultyLevel')} style={{cursor: 'pointer'}}>
              Difficulty Level {sortConfig.key === 'difficultyLevel' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('type')} style={{cursor: 'pointer'}}>
              Type {sortConfig.key === 'type' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('subject')} style={{cursor: 'pointer'}}>
              Subject {sortConfig.key === 'subject' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('topic')} style={{cursor: 'pointer'}}>
              Topic {sortConfig.key === 'topic' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th onClick={() => sortData('subtopic')} style={{cursor: 'pointer'}}>
              SubTopic {sortConfig.key === 'subtopic' && (sortConfig.direction === 'ascending' ? '↑' : '↓')}
            </th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {currentquizs.map((quiz, index) => (
            <tr key={index}>
              <td>{quiz?.assessmentQuiz && quiz?.assessmentQuiz.title}</td>
              <td>{quiz?.course && quiz?.course.course_title}</td>
              <td>{quiz?.shortquestion && quiz?.shortquestion}</td>
              {/* <td
                dangerouslySetInnerHTML={{
                  __html: stripHTMLAndTrim(quiz?.question, 25),
                }}
              ></td> */}

              <td>{quiz?.difficultyLevel}</td>
              <td>{quiz?.type}</td>
              <td>{quiz?.pq_subject_name || '-'}</td>
              <td>{quiz?.pq_topic_name || '-'}</td>
              <td>{quiz?.pq_subtopic_name || '-'}</td>
              <td>
                { quiz?.pq_subject && quiz?.type === 'multipleChoice' ? (
                  <Button onClick={() => window.location = '/editpracticequestion?id=' + quiz?.id} className="mr-2 secondary-btn">Edit</Button>
                ) : quiz?.pq_subject && quiz?.type === 'chooseTheCorrectAnswer' ? (
                  <Button onClick={() => window.location = '/editpracticechoosequestion?id=' + quiz?.id} className="mr-2 secondary-btn">Edit</Button>
                ) : quiz?.type === 'chooseTheCorrectAnswer' ? (
                  <Button onClick={() => window.location = '/editchooseTheCorrectAnswer?id=' + quiz?.id} className="mr-2 secondary-btn">Edit</Button>
                ) : quiz?.type === 'fillInTheBlanks' ? (
                  <Button onClick={() => window.location = '/editfillintheblank?id=' + quiz?.id} className="mr-2 secondary-btn">Edit</Button>
                ) : quiz?.type === 'multipleChoice' ? (
                  <Button onClick={() => window.location = '/editquestion?id=' + quiz?.id} className="mr-2 secondary-btn">Edit</Button>
                ):(
                  <Button onClick={() => window.location = '/editquestion?id=' + quiz?.id} className="mr-2 secndary-btn">Edit</Button>
                )}
                <Button onClick={() => handleDelete(quiz?.id)} className='ms-4 py-3' variant="danger">Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

          </Row>
        {/* Pagination */}
        <nav className='d-flex justify-content-end my-5 align-items-center'>
        <Button
            className={`btn plain-btn ${currentPage === 1 ? 'disabled' : ''}`}
            onClick={handlePrevious}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <ul className="pagination">
            {getPageNumbers().map((pageNumber, index) => (
              <li
                key={index}
                className={`page-item ${currentPage === pageNumber ? 'active' : ''} ${pageNumber === '...' ? 'disabled' : ''}`}
              >
                {pageNumber === '...' ? (
                  <span className="page-link">...</span>
                ) : (
                  <button onClick={() => setCurrentPage(pageNumber)} className="page-link">{pageNumber}</button>
                )}
              </li>
            ))}
          </ul>
          <Button
            className={`btn plain-btn ${currentPage === Math.ceil(filteredAssessments.length / assessmentsPerPage) ? 'disabled' : ''}`}
            onClick={handleNext}
            disabled={currentPage === Math.ceil(filteredAssessments.length / assessmentsPerPage)}
          >
            Next
          </Button>
        </nav>
      </div>
    </DashboardContent>
  );
}

export default Questions;
