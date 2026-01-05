import React from 'react';
import { Form } from 'react-bootstrap';

function SelectField({ options, onChange, selected, isSearchable, placeholder, required, disabled }) {
  const handleChange = (e) => {
    onChange(e.target.value || null);
  };

  return (
    <Form.Control as="select" disabled={disabled ? disabled : false} onChange={handleChange} value={selected} isSearchable={isSearchable} required={required} >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Form.Control>
  );
}

export default SelectField;
