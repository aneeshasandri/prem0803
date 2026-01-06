import React, { useEffect, useState } from 'react';
import DashboardContent from './DashboardContent';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import { get, post } from './rest';
import SelectField from './SelectField';
import QuillEditor from './QuillEditor';

function CreateDefaultCourse() {
  const [formData, setFormData] = useState({});
  const [optionsIndustries, setOptionsIndustries] = useState([]);
  const [optionsTypes, setOptionsTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedOptionIndustries, setSelectedOptionIndustries] = useState(null);
  const [thumbnailURL, setThumbnailURL] = useState('');
  const [uploading, setUploading] = useState(false);
  const [courseSummary, setCourseSummary] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [docURL, setDocURL] = useState('');
  const [creating, setCreating] = useState(false);
  const [isDraft, setIsDraft] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  
  const organizationid = localStorage.getItem("organizationid");
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    const roleid = localStorage.getItem("roleid");
    const roletype = localStorage.getItem("roletype");
    const organizationid = localStorage.getItem("organizationid");
    const authorid = localStorage.getItem("authorid");
    var CourseCluster = '';
    
    if (roletype === 'superadmin'){
      CourseCluster = '65eef8496cbe0baacc3aab6f';
    } else {
      CourseCluster = '65eef8586cbe0baacc3aae21';
      formData.organization = organizationid;
    }
    
    try {
      const form = e.target;
      const formData = new FormData(form);
  
      // Convert FormData to JSON object
      const formDataJSON = {};
      formData.forEach((value, key) => {
        formDataJSON[key] = value;
      });
      
      if (roletype !== 'superadmin'){      
        formDataJSON.organization = organizationid;
      }
      
      // Add additional data to formDataJSON if needed
      formDataJSON.course_summary = courseSummary;
      formDataJSON.course_description = courseDescription;
      formDataJSON.category = selectedOptionIndustries;
      formDataJSON.thumbnail = thumbnailURL;
      formDataJSON.CourseCluster = CourseCluster;
      formDataJSON.role = roleid;
      formDataJSON.createdBy = authorid;
      formDataJSON.document = docURL;
      formDataJSON.type = selectedType;
      formDataJSON.academicYear = localStorage.getItem("academicYear");
      formDataJSON.isDraft = isDraft;
      formDataJSON.isPublished = isPublished;
      
      // Set status based on publish/draft selection
      // When published is true, set status to true so it shows in calendar
      formDataJSON.status = isPublished;
      
      const responseData = await post('courses', formDataJSON);
  
      if (responseData.statusCode === 201) {
        toast.success("Created Successfully", {
          onClose: () => {
            window.location.href = '/course';
          },
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to create course');
    } finally {
      setCreating(false);
    }
  };
  
  const handleThumbnailChange = async (event) => {
    setUploading(true);
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('files', file);
    formData.append('path', 'prod/default/courses/thumbnail'); 
    
    try {
      const response = await fetch('http://sigmaai.campusplus360.in/api/upload', {
        method: 'POST',
        body: formData,
      }); 
      
      if (response.status === 201) { 
        const data = await response.json(); 
        
        if (data.response.length > 0) {
          const firstObject = data.response[0]; 
          const url = firstObject.url;
          setThumbnailURL(url); 
          toast.success('Image Uploaded successfully');
        } 
      } else {
        toast.error('Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false); 
    }
  };

  const handleDocChange = async (event) => {
    setUploading(true);
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('files', file);
    formData.append('path', 'prod/default/course/Documents');
  
    try {
      const response = await fetch('http://sigmaai.campusplus360.in/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (response.status === 201) {
        const data = await response.json();
        if (data.response.length > 0) {
          const firstObject = data.response[0];
          const url = firstObject.url;
          setDocURL(url);
          toast.success('Document Uploaded successfully');
        }
      } else {
        toast.error('Failed to upload');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    fetchIndustriesOptions();  
    fetchTypesOptions();
  }, []);
  
  const fetchIndustriesOptions = async () => {
    try {
      const response = await get('categories');
      
      const options = response.response.filter(category => category.organization === organizationid).map(category => ({
        value: category.id,
        label: category.industry
      }));
      setOptionsIndustries(options);
    } catch (error) {
      console.error('Error fetching Industries options:', error);
    }
  };

  const fetchTypesOptions = async () => {
    const options = [
      {
        value: 'Quiz',
        label: 'Quiz'
      },
      {
        value: 'Course',
        label: 'Course'
      }
    ];
    setOptionsTypes(options);
  };

  const handleChangeType = (selectedOptionTypes) => {
    setSelectedType(selectedOptionTypes);
  };

  const handleChangeIndustries = (selectedOptionIndustries) => {
    setSelectedOptionIndustries(selectedOptionIndustries);
    setFormData(prevState => ({
      ...prevState,
      category: selectedOptionIndustries.value 
    }));
  };

  return (
    <DashboardContent pageTitle="Create Course">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Create Course</h3>
                </div>
              </div>
              <div className="student-info">
                <Form onSubmit={handleSubmit} id="createDefaultCourse" className="mt-5">
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Course Title:</Form.Label>
                      <Form.Control type="text" id="course_title" name="course_title" className="form-control" required />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Categories:</Form.Label>
                      <SelectField options={optionsIndustries} placeholder="Select Category" onChange={handleChangeIndustries} />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Image:</Form.Label>
                      <div className="wrapper">
                        <div className="box">
                          <div className="js--image-preview"></div>
                          <div className="upload-options">
                            <Form.Control type="file" id="imgfile" className="image-upload" accept="image/*" onChange={handleThumbnailChange} required />
                          </div>
                          <small>Note: Please upload the thumbnail in <span style={{color:'red'}}>360x160</span> pixels only and between <span style={{color:'red'}}>50-100kb</span>.</small>
                        </div>
                      </div>
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Document:</Form.Label>
                      <Form.Control type="file" id="docfile" className="doc-upload" accept="doc/*" onChange={handleDocChange} />
                      <small>Note: Please upload the Document in below<span style={{color:'red'}}> 2mb</span> size only.</small>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={8} className="form-group">
                      <Form.Label>Course Summary:</Form.Label>
                      <QuillEditor
                        name="course_summary"
                        value={courseSummary}
                        onChange={(content) => setCourseSummary(content)}
                      />
                    </Col>
                    <Col md={8} className="form-group">
                      <Form.Label>Course Description:</Form.Label>
                      <QuillEditor
                        name="course_description"
                        value={courseDescription}
                        onChange={(content) => setCourseDescription(content)}
                      />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Price:</Form.Label>
                      <Form.Control type="number" id="price" name="price" placeholder='Rs.' 
                      className="form-control" required />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Discount Price:</Form.Label>
                      <Form.Control type="number" id="discount" name="discount" placeholder='Rs.' className="form-control" />
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Type:</Form.Label>
                      <SelectField options={optionsTypes} placeholder="Select Type" 
                      onChange={handleChangeType} required />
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
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Button type="submit" disabled={uploading || creating} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                        {uploading || creating ? 'Uploading...' : 'Create Course'}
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

export default CreateDefaultCourse;