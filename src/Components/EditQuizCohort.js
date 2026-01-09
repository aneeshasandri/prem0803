import React, { useState, useEffect } from "react";
import { del, get, put } from "./rest";
import DashboardContent from "./DashboardContent";
import { Button, Card, Col, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import { useLocation } from "react-router-dom";

function EditQuizCohort() {
  const [id, setId] = useState(null);
  const [stid, setStId] = useState(null);
  const location = useLocation();
  const [formData, setFormData] = useState({
    quiz: "",
    user: ""
  });
  const [enrollment, setEnrollment] = useState("");
  const [quizList, setQuizList] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const organizationid = localStorage.getItem("organizationid");
  const authorid = localStorage.getItem("authorid");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    const stid = searchParams.get("stid");
    setId(id);
    setStId(stid);
    fetchQuizEnrollment(id);
    fetchStudents(stid);
  }, [location.search]);
 
  const fetchQuizList = (selectedQuiz) => {
    get("assessmentquiz")
      .then((response) => {
        const role = localStorage.getItem("roletype");
        let options = "";
        
        if (role === 'organizationadmin') {
          options = response.response
            .filter(quiz => quiz.organization && quiz.organization === organizationid && quiz.isPublished === true)
            .map(quiz => ({
              value: quiz.id,
              label: quiz.title,
              isselected: quiz.id === selectedQuiz
            }));
        } else {
          options = response.response
            .filter(quiz => 
              quiz.organization && 
              quiz.organization === organizationid && 
              quiz.isPublished === true &&
              (quiz.updatedBy?.id === authorid || (!quiz.updatedBy && quiz.createdBy?.id === authorid))
            )
            .map(quiz => ({
              value: quiz.id,
              label: quiz.title,
              isselected: quiz.id === selectedQuiz
            }));
        }
        
        setQuizList(options);
        setSelectedQuiz(selectedQuiz);
      })
      .catch((error) => console.error("Error fetching quiz list:", error));
  };

  const fetchQuizEnrollment = async (id) => {
    try {
      const response = await get('userquizenrollment/' + id);
      setEnrollment(response.response);
      setFormData(response.response);
      fetchQuizList(response.response.quiz?.id);
    } catch (error) {
      console.error("Error fetching quiz enrollment:", error);
    }
  };

  const fetchStudents = async (stid) => {
    try {
      const response = await get("users");
      const studentsData = response.response.filter(
        (emp) => emp.role.roletype === "Student" && emp.organization?.id === organizationid
      );
      const options = studentsData.map(stu => ({
        value: stu.id,
        label: `${stu.firstname} ${stu.lastname}`,
        isselected: stu.id === stid
      }));
      setStudents(options);
      setSelectedStudent(stid);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  const handleQuizSelect = (event) => {
    setSelectedQuiz(event);
  };
  
  const handleStudentSelect = (event) => {
    setSelectedStudent(event);
  };

  const handleCohortSubmit = async () => {
    try {
      const response = await put("userquizenrollment/" + id, {
        quiz: selectedQuiz,
        user: selectedStudent,
        organization: organizationid,
        updatedBy: authorid
      });

      if (response.statusCode === 200) {
        toast.success('Quiz enrollment updated successfully', {
          onClose: () => {
            window.location.href = '/quizcohort?id=' + stid;
          }
        });
      }
    } catch (error) {
      console.error("Error updating quiz enrollment:", error);
      toast.error("Error updating quiz enrollment");
    }
  };

  return (
    <DashboardContent pageTitle="Edit Quiz Cohort">
      <div className="card dashboard-card-ten mb-5">
        <div className="card-body">
          <div className="heading-layout1">
            <div className="item-title">
              <h3>Edit Student Quiz Assignment</h3>
            </div>
          </div>
          <div className="form-group">
            <label>Select Quiz:</label>
            <SelectField
              id="quiz"
              options={quizList}
              placeholder="Select Quiz"
              onChange={handleQuizSelect}
              selected={selectedQuiz}
              value={selectedQuiz}
            />
          </div>
          
          <div className="form-group">
            <label>Select Student:</label>
            <SelectField
              id="student"
              options={students}
              placeholder="Select Student"
              onChange={handleStudentSelect}
              value={selectedStudent}
              selected={stid}
            />
          </div>
          
          <button 
            onClick={handleCohortSubmit} 
            className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
          >
            Update Assignment
          </button>
        </div>
      </div>
      <ToastContainer />
    </DashboardContent>
  );
}

export default EditQuizCohort;