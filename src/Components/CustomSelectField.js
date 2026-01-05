import React, { useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import Select from 'react-select';

const CustomSelectField = ({ options, onChange, selected, placeholder, handleModuleSubmit, required }) => {
  
  const [newModuleTitle, setNewModuleTitle] = useState('');

  // Update filter based on input change
  const handleInputChange = (selectedOption) => {
    onChange(selectedOption ? selectedOption.value : null); // Set to null if no option is selected
  };
  // Filter options based on filter text
  // const filteredOptions = options.filter((option) =>
  //   option.label && option.label.toLowerCase().includes(filter.toLowerCase())
  // );

  // Handle module submission
  const handleLinkClick = async (e) => {
    e.preventDefault();
    if (newModuleTitle.trim() !== '') {
      handleModuleSubmit(e, newModuleTitle); // Pass filter text to handleModuleSubmit function
      setNewModuleTitle(''); // Clear filter after submission if needed
    } else if (selected) {
      // Handle selecting existing unit (if needed)
      onChange(selected); // Pass the selected value to the parent component
    }
  };
  const handleNewModuleTitleChange = (event) => {
    setNewModuleTitle(event.target.value);
  };
  return (
    <div>
      <Row className='d-flex align-items-center'>
      <Form.Label>
        Module: {required && <span style={{ color: 'red' }}>*</span>}
      </Form.Label>
      <Col md={6}>
        <Select
          options={[{ value: null, label: placeholder }, ...options]}
          // value={options.find(option => option.value === selected)} // Find the selected option by value
          value={options.find(option => option.value === selected) || { value: null, label: placeholder }} // Show placeholder when unselected
          onChange={handleInputChange}
          placeholder={placeholder}
          isSearchable={true}
          required={required}
        />
      </Col>
      <Col>Or</Col>
      <Col md={5}>
        <Row className='d-flex align-items-center'>
          <Col md={10} className='p-0'>
            <Form.Control
              type="text"
              onChange={handleNewModuleTitleChange}
              placeholder="Enter new Module title"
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
    </div>
  );
};

export default CustomSelectField;
