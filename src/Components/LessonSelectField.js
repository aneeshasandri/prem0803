import React, { useState } from 'react';
import { Col, Row, Form, Button } from 'react-bootstrap';
import Select from 'react-select';

const LessonSelectField = ({ options, onChange, selected, placeholder, handleLessonSubmit, required }) => {
  const [newLessonTitle, setNewLessonTitle] = useState('');

  const handleChangeLesson = (selectedOption) => {
    onChange(selectedOption.value); // Pass the selected value to the parent component
  };

  const handleLinkClick = async (e) => {
    e.preventDefault();
    if (newLessonTitle.trim() !== '') {
        handleLessonSubmit(e, newLessonTitle);
      setNewLessonTitle('');
      onChange(null); 
    } else if (selected) {
      // Handle selecting existing Lesson (if needed)
      onChange(selected); // Pass the selected value to the parent component
    }
  };

  const handleNewLessonTitleChange = (event) => {
    setNewLessonTitle(event.target.value);
  };

  return (
    <>
    <Form.Label>
        Lesson: {required && <span style={{ color: 'red' }}>*</span>}
      </Form.Label>
    
    <Row className='d-flex align-items-center'>
      <Col md={6}>
     
        <Select
          options={options}
          value={options.find(option => option.value === selected || null)} // Find the selected option by value
          onChange={handleChangeLesson}
          placeholder={placeholder}
          isSearchable={true}
          required={required}
          className={required ? 'required-select' : ''}
        />
      </Col>
      <Col md={1} className='p-0'>Or</Col>
      <Col md={5}>
        <Row className='d-flex align-items-center'>
          <Col md={10} className='p-0'>
            <Form.Control
              type="text"
              value={newLessonTitle}
              onChange={handleNewLessonTitleChange}
              placeholder="Enter new Lesson title"
            />
          </Col>
          <Col md={2} className='p-0'>
            <Button onClick={handleLinkClick} className='secondary-btn px-3 py-2'>
              <i className="fa fa-arrow-right" aria-hidden="true"></i>
            </Button>
          </Col>
        </Row>
      </Col>
    </Row>
    </>
  );
};

export default LessonSelectField;
