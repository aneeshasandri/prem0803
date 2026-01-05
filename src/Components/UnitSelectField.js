import React, { useState } from 'react';
import { Col, Row, Form, Button } from 'react-bootstrap';
import Select from 'react-select';

const UnitSelectField = ({ options, onChange, selected, placeholder, handleUnitSubmit, required }) => {
  const [newUnitTitle, setNewUnitTitle] = useState('');

  const handleChangeUnit = (selectedOption) => {
    onChange(selectedOption ? selectedOption.value : null); // Set to null if no option is selected
  };

  const handleLinkClick = async (e) => {
    e.preventDefault();
    if (newUnitTitle.trim() !== '') {
      handleUnitSubmit(e, newUnitTitle);
      setNewUnitTitle('');
      onChange(null); 
    } else if (selected) {
      // Handle selecting existing unit (if needed)
      onChange(selected); // Pass the selected value to the parent component
    }
  };

  const handleNewUnitTitleChange = (event) => {
    setNewUnitTitle(event.target.value);
  };

  return (
    <Row className='d-flex align-items-center'>
      <Form.Label>
        Unit: {required && <span style={{ color: 'red' }}>*</span>}
      </Form.Label>

      <Col md={6}>
     
        <Select
          options={[{ value: null, label: placeholder }, ...options]} // Add null option as the placeholder
          value={options.find(option => option.value === selected) || { value: null, label: placeholder }} // Show placeholder when unselected
          onChange={handleChangeUnit}
          placeholder={placeholder}
          isSearchable={true}
          required={required}
          className={required ? 'required-select' : ''}
        />
      </Col>
      <Col>Or</Col>
      <Col md={5}>
        <Row className='d-flex align-items-center'>
          <Col md={10} className='p-0'>
            <Form.Control
              type="text"
              value={newUnitTitle}
              onChange={handleNewUnitTitleChange}
              placeholder="Enter new unit title"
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
  );
};

export default UnitSelectField;
