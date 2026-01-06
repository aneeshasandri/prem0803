import React, { useEffect, useState } from "react";
import DashboardContent from "./DashboardContent";
import { Button, Col, Form, Row } from "react-bootstrap";
import SelectField from "./SelectField";
import { ToastContainer, toast } from "react-toastify";
import YearPicker from "./YearPicker";
import { get, put } from "./rest";
import { useLocation } from "react-router-dom";
import QuillEditor from "./QuillEditor";

function EditDefaultCourse() {
  const [selectedOption, setSelectedOption] = useState(null);
  const [optionsIndustries, setOptionsIndustries] = useState([]);
  const [selectedOptionIndustries, setSelectedOptionIndustries] =
    useState(null);
  const [optionsTypes, setOptionsTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);

  const [formData, setFormData] = useState({
    course_title: "",
    category: "",
    price: "",
    course_description: "",
    course_summary:"",
    // year: "",
    thumbnail: "",
    courseCluster:"",
    role:"",
    document:"",
    academicYear:"",
    isDraft: false, // New checkbox field
    isPublished: false // New checkbox field
    // isAssigned: false
  });

  const [id, setId] = useState(null);
  const location = useLocation();
  const [DefaultCourse, setDefaultCourse] = useState([]);
  // const [selectedYear, setSelectedYear] = useState(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [thumbnailURL, setThumbnailURL] = useState('');
  const [courseSummary, setCourseSummary] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [docURL, setDocURL] = useState('');

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");
    setId(id);
    fetchDefaultCourse(id);
    fetchTypesOptions();
  }, [location.search]);
  useEffect(() => {
    fetchIndustriesOptions();
  }, []);
  const organizationid = localStorage.getItem("organizationid");
  const fetchIndustriesOptions = async () => {
    try {
      const response = await get("categories");
      
      const options = response.response.filter(category => category.organization === organizationid).map((category) => ({
        value: category.id, // Assuming _id is unique and can be used as the value
        label: category.industry, // Using the role property as the label
        isSelected: category.id === formData.category.id
      }));
      setOptionsIndustries(options); // Set optionsIndustries directly from the response
    } catch (error) {
      console.error("Error fetching Industries options:", error);
    }
  };
  const fetchDefaultCourse = async (id) => {
    try {
      get("courses/" + id)
        .then((response) => {
          
          setDefaultCourse(response.response);
          setFormData(response.response);
          setCourseDescription(response.response.course_description);
          setCourseSummary(response.response.course_summary);
          setDocURL(response.response.document);
          setFormData(prevState => ({
            ...prevState,
            isDraft: response.response.isDraft || false,
            isPublished: response.response.isPublished || false
            // isAssigned: response.response.isAssigned || false
          }));
        })
        .catch((error) => console.error("Error fetching data:", error));
    } catch (error) {
      console.error("Error fetching DefaultCourse:", error);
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
    setOptionsTypes(options); // Set optionsTypes directly from the response
};
  // const handleChange = (selectedOption) => {
  //   setSelectedOption(selectedOption);
  // };
 
  const handleChangeIndustries = (selectedOptionIndustries) => {
    setSelectedOptionIndustries(selectedOptionIndustries);
    setFormData((prevState) => ({
      ...prevState,
      category: selectedOptionIndustries,
    }));
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };
  // const handleYearChange = (year) => {
  //   setSelectedYear(year);
  //   setFormData((prevState) => ({
  //     ...prevState,
  //     year: year, // Set selectedYear in formData
  //   }));
  // };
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
        if (response.status === 201) { // Checking for response.ok instead of statusCode === 200
            const data = await response.json(); // Assuming the response is in JSON format
            
            if (data.response.length > 0) {
              const firstObject = data.response[0]; // Accessing the first object in the array
              const url = firstObject.url; // Assuming the URL key is 'url' in the object
              setThumbnailURL(url); // Set the thumbnail URL
              setFormData(prevState => ({
                ...prevState,
                thumbnail: url
              }));
              toast.success('Image Uploaded successfully');
            } 
        } else {
            toast.error('Failed to upload image');
        }
    } catch (error) {
        console.error('Error uploading image:', error);
        toast.error('Failed to upload image');
    } finally {
      setUploading(false); // Set uploading to false when upload completes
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

          // If no index is provided, update the document URL in the main formData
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
    setUploading(false); // Set uploading to false when upload completes
  }
};
const roleid = localStorage.getItem("roleid");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const updatedFormData = {
        ...formData,
        document: docURL,
        course_description: courseDescription,
        course_summary: courseSummary,
        thumbnailURL: thumbnailURL || formData.thumbnail,
        role:roleid || formData.role,
        updatedBy : localStorage.getItem("authorid"),
        academicYear: localStorage.getItem("academicYear")
      };

      const responseData = await put("courses/" + id, updatedFormData);
      
      if (responseData.statusCode === 200) {
        toast.success("Updated Successfully", {
          onClose: () => {
            window.location.href = "/course";
          },
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setCreating(false);
    }
  };
  const handleEditorChange = (name, content) => {
    setFormData((prevState) => ({
      ...prevState,
      [name]: content,
    }));
  };

  const handleChangeType = (selectedOption) => {
    setSelectedType(selectedOption);
    setFormData((prevState) => ({
      ...prevState,
      type: selectedOption,
    }));
  };

  return (
    <DashboardContent pageTitle="Course">
      <Row>
        <Col md={12}>
          <div className="card dashboard-card-ten">
            <div className="card-body">
              <div className="heading-layout1">
                <div className="item-title">
                  <h3>Edit Course</h3>
                </div>
              </div>
              <div className="student-info">
                <Form onSubmit={handleSubmit} id="editCourse" className="mt-5">
                  <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label >
                        Course Title:
                      </Form.Label>
                      <Form.Control
                        type="text"
                        id="course_title"
                        name="course_title"
                        onChange={handleChange}
                        value={formData.course_title}
                        className="form-control"
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Categories:</Form.Label>
                      <SelectField
                        options={optionsIndustries}
                        onChange={handleChangeIndustries}
                        selected={formData.category.id}
                      />
                    </Col>
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label >Image:</Form.Label>
                      <div className="wrapper">
                        <div className="box">
                          <div className="js--image-preview"></div>
                          <div className="upload-options">
                              <Form.Control type="file" id="imgfile" className="image-upload" accept="image/*" onChange={handleThumbnailChange}  />
                              <small>Note: Please upload the thumbnail in <span style={{color:'red'}}>360x160</span> pixels only.</small>
                            <img src={formData.thumbnail} alt="thumnail" width={100}></img>

                          </div>
                        </div>
                      </div>
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label >Document:</Form.Label>
                              <Form.Control type="file" id="docfile" className="doc-upload" accept="doc/*" onChange={handleDocChange} />
                              {docURL && <a href={docURL} target="_blank" rel="noopener noreferrer">View Document</a>}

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
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label >Year:</Form.Label>
                      <br />
                      <YearPicker
                        selected={formData.year}
                        onChange={handleYearChange}
                      />
                    </Col> */}
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Price:</Form.Label>
                      <Form.Control
                        type="number"
                        id="price"
                        name="price"
                        placeholder="Rs."
                        value={formData.price}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Discount Price:</Form.Label>
                      <Form.Control type="number" id="discount" name="discount" placeholder="Rs." onChange={handleChange}
                        value={formData.discount} className="form-control" />
                    </Col>
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Form.Label>Upload Video:</Form.Label>
                    <Form.Control 
                      type="file" 
                      accept="video/*" 
                      onChange={handleFileChange} 
                    />
                    </Col> */}
                    </Row>
                    <Row>
                      <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                        <Form.Label>Type:</Form.Label>
                        <SelectField options={optionsTypes} placeholder="Select Type" onChange={handleChangeType} selected={formData.type} />
                      </Col>
                    </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Draft:</Form.Label>
                      <Form.Check 
                       
                        type="radio" 
                        name="draftorpublish"
                        checked={formData.isDraft} 
                        onChange={(e) => {
                          console.log('Draft checked:', e.target.checked);
                          if (e.target.checked) {
                            setFormData(prevState => ({ ...prevState, isDraft: e.target.checked, isPublished: false }));
                          }
                        }} 
                       />
                    </Col>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Publish:</Form.Label>
                      <Form.Check 
                        type="radio"
                        name="draftorpublish" 
                        checked={formData.isPublished} 
                        onChange={(e) => setFormData(prevState => ({ ...prevState, isPublished: e.target.checked, isDraft: false }))} 
                      />
                    </Col>
                    {/* <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                      <Form.Label>Assigned:</Form.Label>
                      <Form.Check 
                        type="checkbox" 
                        checked={formData.isAssigned} 
                        onChange={(e) => setFormData(prevState => ({ ...prevState, isAssigned: e.target.checked }))} 
                      />
                    </Col> */}
                  </Row>
                    <Row>
                    <Col md={4} xl={4} lg={4} xs={12} className="form-group">
                    <Button type="submit" disabled={uploading} className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" >
                        {uploading ? 'Uploading...' : 'Update Course'}
                        {/* {creating ? 'Updating' : ''} */}
                      </Button>
                      <p>{creating ? 'Updating' : ''}</p>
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

export default EditDefaultCourse;
