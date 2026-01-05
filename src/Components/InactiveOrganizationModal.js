import React from 'react';
import { Modal, Button } from 'react-bootstrap';

const InactiveOrganizationModal = ({ show, handleClose, handleLogout }) => {
  const handleUpgrade = () => {
    window.location.href = '/upgrade';
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header className='d-flex justify-content-between'>
        <Modal.Title>Organization Inactive</Modal.Title>
        <Button variant="link" onClick={handleClose} style={{ border: 'none', boxShadow: 'none' }}>
            <i className='fa fa-close'></i>
          </Button>
      </Modal.Header>
      <Modal.Body>Your organization is currently inactive. Please try again later or logout.</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" className='plain-btn' onClick={handleClose}>
          Try Again
        </Button>
       { localStorage.getItem("roletype") === 'organizationadmin' && <Button className="secondary-btn" onClick={handleUpgrade}>
          Upgrade / Renewal
        </Button>}
        <Button variant="primary" className="secondary-btn" onClick={handleLogout}>
          Logout
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default InactiveOrganizationModal;
