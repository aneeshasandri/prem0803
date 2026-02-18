import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { get, put } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import QuillEditor from "./QuillEditor";
import SelectField from "./SelectField";

function EditModule() {
  const [formData, setFormData] = useState({
   courseModule: "",
    thumbnail: "",
  });
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [thumbnailURL, setThumbnailURL] = useState('');
  const [moduleSummary, setModuleSummary] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');
  const [moduleOrder, setModuleOrder] = useState(''); 
  const organizationid = localStorage.getItem("organizationid");
  const [Modules, setModules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [id, setId] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchModules(id);
  }, [location.search]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await get('courses');
        let options = [];
        const authorid = localStorage.getItem("authorid");
        const role = localStorage.getItem("roletype");

        if (role === 'organizationadmin') {   
          options = response.response.filter(course => course.organization === organizationid || !course.organization)
            .map(course => ({
              value: course.id,
              label: course.course_title
            }));
        } else {
          options = response.response.filter(course => 
            (course.updatedBy?.id === authorid || (!course.updatedBy && course.createdBy?.id === authorid)) &&
            (course.organization === organizationid)
          ).map(course => ({
            value: course.id,
            label: course.course_title
          }));
        }
        setCourses(options);
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  const fetchModules = async (id) => {
    try {
        const response = await get('coursemodule/' + id);
        setModules(response.response);
        setSelectedCourse(response.response.course?.id);
        setModuleSummary(response.response.module_summary);
        setModuleDescription(response.response.module_description);
        setModuleOrder(response.response.module_order || '');  
        setFormData(response.response);
    } catch (error) {
      console.error("Error fetching Modules:", error);
    }
  };

  const [response, setResponse] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleChangeCourse = (selectedOption) => {
    setSelectedCourse(selectedOption);
    setFormData((prevState) => ({
      ...prevState,
      course: selectedOption,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    const updatedFormData = {
      ...formData,
      updatedBy : localStorage.getItem("authorid"),
      academicYear: localStorage.getItem("academicYear"),
      module_summary: moduleSummary,
      module_description: moduleDescription,
      module_order: moduleOrder,                          
    };
    try {
      const responseData = await put("coursemodule/" + id, updatedFormData);
      setResponse(responseData);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/modules";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardContent pageTitle="Edit Module">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Edit Module</h3>
                </div>
              </div>
              <div className="student-info">
                <Form
                  onSubmit={handleSubmit}
                  id="editModule"
                  className="mt-5"
                >
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label htmlFor="module">
                        Module Title:
                      </Form.Label>
                      <Form.Control
                        type="text"
                        id="module"
                        name="title"
                        className="form-control"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Select Course:</Form.Label>
                      <SelectField 
                        options={courses}
                        value={selectedCourse}
                        placeholder="Select Course" 
                        selected={selectedCourse}
                        onChange={handleChangeCourse}
                        required
                      />
                    </Col>
                  </Row>

                  <Row>
                    <Col md={8} className="form-group">
                      <Form.Label>Module Summary:</Form.Label>
                      <QuillEditor
                        name="module_summary"
                        value={moduleSummary}
                        onChange={(content) => setModuleSummary(content)}
                      />
                    </Col>
                    <Col md={8} className="form-group">
                      <Form.Label>Module Description:</Form.Label>
                      <QuillEditor
                        name="module_description"
                        value={moduleDescription}
                        onChange={(content) => setModuleDescription(content)}
                      />
                    </Col>
                  </Row>

                  {/* ✅ NEW: Step 4 - Module Order field added after Description, before button */}
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label htmlFor="module_order">
                        Module Order/Sequence Number:
                      </Form.Label>
                      <Form.Control
                        type="number"
                        id="module_order"
                        name="module_order"
                        className="form-control"
                        value={moduleOrder}
                        onChange={(e) => setModuleOrder(e.target.value)}
                        min="1"
                        placeholder="Enter sequence number (e.g. 1, 2, 3...)"
                      />
                    </Col>
                  </Row>

                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Button type="submit" disabled={uploading} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                        {uploading ? 'Uploading...' : 'Update Module'}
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

export default EditModule;