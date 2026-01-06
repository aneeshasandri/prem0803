import React, { useState } from "react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import { post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import DashboardContent from "./DashboardContent";

function StudentBulkUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessages, setErrorMessages] = useState();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
  };

  // Replace the handleSubmit function with this:
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a CSV file before uploading");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        "http://sigmaai.campusplus360.in/api/users/bulk-upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (data.statusCode === 201) {
        if (data.response.Error) {
          debugger;
          setErrorMessages(data.response.Error);
          toast.error("Some records failed to upload. See details below.");
        } else {
          toast.success("All students uploaded successfully!");
          setFile(null);
          setErrorMessages([]);
          document.getElementById("fileInput").value = "";
        }
        // toast.success('Students uploaded successfully!');
        setFile(null);
        document.getElementById("fileInput").value = "";
      } else {
        toast.error(data.message || "Upload failed");
      }
    } catch (error) {
      toast.error("Error uploading file: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent pageTitle="Student Bulk Upload">
      <div className="container mt-4">
        <div className="card p-4 mt-3">
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={4} className="form-group">
                <Form.Group className="mb-3">
                  <Form.Label>Upload CSV File</Form.Label>
                  <Form.Control
                    id="fileInput"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                  />
                  <Form.Text className="text-muted">
                    Please upload a CSV file with the following columns:
                    firstname, lastname, email, phoneNumber, city, state
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <Button
              variant="primary"
              type="submit"
              className="my-4 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
            >
              {loading ? "Uploading..." : "Upload Students"}
            </Button>
          </Form>

          <div className="mt-4">
            <h5>CSV Format Guidelines:</h5>
            <ul>
              <li>File must be in CSV format</li>
              <li>
                Required columns: firstname, lastname, email, phoneNumber, city,
                state
              </li>
              <li>Email addresses must be unique</li>
              <li>Phone numbers should be in valid format</li>
            </ul>
          </div>

          {errorMessages?.length > 0 && (
            <div className="mt-4">
              <h5>Upload Error Results:</h5>
              <div className="alert alert-warning">
                <table className="table table-bordered">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorMessages.map((error, index) => (
                      <tr key={index}>
                        <td>
                          {error.firstname} {error.lastname}
                        </td>
                        <td>{error.email}</td>
                        <td>{error.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <ToastContainer position="top-right" />
      </div>
    </DashboardContent>
  );
}

export default StudentBulkUpload;
