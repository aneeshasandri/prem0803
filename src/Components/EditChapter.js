import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { get, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";

function EditChapter() {
  const [formData, setFormData] = useState({ title: "" });
  const [creating, setCreating] = useState(false);
  const [thumbnailURL, setThumbnailURL] = useState('');
  const [id, setId] = useState(null);
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [unitSummary, setUnitSummary] = useState('');
  const [unitDescription, setUnitDescription] = useState('');
  const [unitOrder, setUnitOrder] = useState('');
  const organizationid = localStorage.getItem("organizationid");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await get('courses');
        const authorid = localStorage.getItem("authorid");
        const role = localStorage.getItem("roletype");
        const options = response.response
          .filter(course =>
            role === 'organizationadmin'
              ? course.organization === organizationid || !course.organization
              : (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid)) &&
                (course.organization === organizationid || !course.organization)
          )
          .map(course => ({
            value: course.id,
            label: course.course_title
          }));
        setCourses(options);
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const chapterId = searchParams.get("id");
    setId(chapterId);
    fetchUnits(chapterId);
  }, [location.search]);

  const fetchUnits = async (id) => {
    try {
      const response = await get('coursechapter/' + id);
      setFormData({ title: response.response.title });
      
      setSelectedCourse(response.response.course);
      fetchModules(response.response.course);
      setSelectedModule(response.response.courseModule?.id);
      setUnitSummary(response.response.unit_summary);
      setUnitDescription(response.response.unit_description);
      setUnitOrder(response.response.unit_order || '');
    } catch (error) {
      console.error("Error fetching Units:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const updatedFormData = {
        ...formData,
        updatedBy: localStorage.getItem("authorid"),
        academicYear: localStorage.getItem("academicYear"),
        course: selectedCourse,
        courseModule: selectedModule,
        unit_summary: unitSummary,
        unit_description: unitDescription,
        unit_order: unitOrder,
      };
      
      const responseData = await put("coursechapter/" + id, updatedFormData);

      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/Units";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setCreating(false);
    }
  };
  const fetchModules = async (mod) => {
    try {
      const response = await get(`courseModule?course=${mod}`);
      const moduleOptions = response.response.map(module => ({
        value: module.id,
        label: module.title
      }));
      setModules(moduleOptions);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  }
  const handleChangeCourse = async (selectedOption) => {
    debugger
    setSelectedCourse(selectedOption);
    setSelectedModule(null); // Reset module selection

    // Fetch modules for the selected course
    try {
      const response = await get(`courseModule?course=${selectedOption}`);
      const moduleOptions = response.response.map(module => ({
        value: module.id,
        label: module.title
      }));
      
      setModules(moduleOptions);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  const handleChangeModule = (selectedOption) => {
    setSelectedModule(selectedOption);
  };

  return (
    <DashboardContent pageTitle="Edit Unit">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Edit Unit</h3>
                </div>
              </div>
              <Form onSubmit={handleSubmit} id="EditChapter" className="mt-5">
                <Row>
                  <Col md={4} className="form-group">
                    <Form.Label>Unit Title:</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      className="form-control"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </Col>
                </Row>
                <Row>
          <Col md={4} className="form-group">
            <Form.Label htmlFor="unit_order">Unit Order/Sequence Number:</Form.Label>
            <Form.Control
              type="number"
              id="unit_order"
              className="form-control"
              value={unitOrder}
              onChange={(e) => setUnitOrder(e.target.value)}
              min="1"
              placeholder="Enter sequence number (e.g. 1, 2, 3...)"
            />
          </Col>
        </Row>
                <Row>
                  <Col md={4} className="form-group">
                    <Form.Label>Select Course:</Form.Label>
                    <SelectField 
                      options={courses}
                      value={selectedCourse}
                      placeholder="Select Course" 
                      onChange={handleChangeCourse}
                      selected={selectedCourse}
                      required
                    />
                  </Col>
                  {selectedCourse && (
                    <Col md={4} className="form-group">
                      <Form.Label>Select Module:</Form.Label>
                      <SelectField 
                        options={modules}
                        value={selectedModule}
                        placeholder="Select Module" 
                        onChange={handleChangeModule}
                        selected={selectedModule}
                        required
                      />
                    </Col>
                  )}
                </Row>
                <Row>
                  <Col md={8} className="form-group">
                    <Form.Label>Unit Summary:</Form.Label>
                    <QuillEditor
                      name="unit_summary"
                      value={unitSummary}
                      onChange={setUnitSummary}
                    />
                  </Col>
                  <Col md={8} className="form-group">
                    <Form.Label>Unit Description:</Form.Label>
                    <QuillEditor
                      name="unit_description"
                      value={unitDescription}
                      onChange={setUnitDescription}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col md={4} className="form-group">
                    <Button 
                      type="submit" 
                      disabled={creating} 
                      className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                    >
                      {creating ? 'Updating...' : 'Update Unit'}
                    </Button>
                  </Col>
                </Row>
              </Form>
            </div>
          </div>
        </Col>
      </Row>
      <ToastContainer />
    </DashboardContent>
  );
}

export default EditChapter;
