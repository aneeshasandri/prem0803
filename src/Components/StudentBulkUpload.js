import React, { useState } from "react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import { post } from "./rest";
import { ToastContainer, toast } from "react-toastify";
import DashboardContent from "./DashboardContent";

function StudentBulkUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessages, setErrorMessages] = useState([]);
  const [orgInfo, setOrgInfo] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    console.log(" File selected:", selectedFile?.name);
    setFile(selectedFile);
    setErrorMessages([]); // Clear previous errors
  };

  // Function to verify organization exists
  const verifyOrganization = async (organizationId) => {
    try {
      console.log(" Verifying organization ID:", organizationId);
      const response = await fetch(
        `https://api.campusplus360.in/organizations/${organizationId}`,
        {
          method: "GET",
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log(" Organization found:", data);
        setOrgInfo(data);
        return true;
      } else {
        console.error(" Organization not found. Status:", response.status);
        const errorData = await response.json();
        console.error("Error details:", errorData);
        return false;
      }
    } catch (error) {
      console.error(" Error verifying organization:", error);
      return false;
    }
  };

  // Function to add organization ID to CSV
  const addOrganizationIdToCSV = async (file, organizationId) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n');
          
          if (lines.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }

          // Add ALL possible organization field names to header
          const header = lines[0].trim();
          const newHeader = header + ',organizationid,organisation,organization';
          
          // Add organization values to each data row
          const newLines = [newHeader];
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line) { // Skip empty lines
              // Add organizationId 3 times for different field names
              newLines.push(line + ',' + organizationId + ',' + organizationId + ',' + organizationId);
            }
          }
          
          const modifiedCSV = newLines.join('\n');
          console.log("📝 Modified CSV preview:");
          console.log(modifiedCSV.split('\n').slice(0, 3).join('\n'));
          
          // Create new file with modified content
          const blob = new Blob([modifiedCSV], { type: 'text/csv' });
          const modifiedFile = new File([blob], file.name, { type: 'text/csv' });
          
          resolve(modifiedFile);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("=== UPLOAD STARTED ===");
    
    // Validate file selection
    if (!file) {
      toast.error("Please select a CSV file before uploading");
      return;
    }

    // Get organization ID and author ID from localStorage
    const organizationId = localStorage.getItem("organizationid");
    const authorId = localStorage.getItem("authorid");

    // Debug: Log localStorage values
    console.log(" localStorage values:");
    console.log("  - organizationid:", organizationId);
    console.log("  - authorid:", authorId);
    console.log("  - roletype:", localStorage.getItem("roletype"));

    // Validate that organization ID exists and is valid
    if (!organizationId || organizationId === "null" || organizationId === "undefined") {
      console.error(" Organization ID is invalid:", organizationId);
      toast.error("Organization ID not found. Please log in again.");
      return;
    }

    console.log(" Organization ID validated:", organizationId);

    // Skip organization verification since endpoint doesn't exist
    // The organization exists in MongoDB as confirmed by user
    console.log(" Skipping organization verification - using MongoDB ID directly");

    setLoading(true);
    setErrorMessages([]); // Clear previous errors

    try {
      // Modify CSV to include organization ID
      console.log(" Adding organization ID to CSV...");
      const modifiedFile = await addOrganizationIdToCSV(file, organizationId);
      console.log(" CSV modified successfully");

      const formData = new FormData();
      formData.append("file", modifiedFile);
      
      // Still send in FormData as backup
      formData.append("organisationid", organizationId);
      formData.append("organizationid", organizationId);
      
      if (authorId) {
        formData.append("createdBy", authorId);
        formData.append("authorid", authorId);
      }

      // Debug: Log what's being sent
      console.log(" FormData contents being sent:");
      for (let pair of formData.entries()) {
        if (pair[0] === 'file') {
          console.log(`  - ${pair[0]}: ${pair[1].name} (${pair[1].size} bytes)`);
        } else {
          console.log(`  - ${pair[0]}: ${pair[1]}`);
        }
      }

      console.log(" Sending request to API...");
      const response = await fetch(
        "https://api.campusplus360.in/users/bulk-upload",
        {
          method: "POST",
          headers: {
            'organizationid': organizationId,
            'organisationid': organizationId,
          },
          body: formData,
        }
      );

      console.log(" Response received:");
      console.log("  - Status:", response.status);
      console.log("  - Status Text:", response.statusText);

      const data = await response.json();
      console.log(" Response data:", JSON.stringify(data, null, 2));

      if (data.statusCode === 201 || data.statusCode === 200) {
        console.log(" Upload successful");
        if (data.response?.Error && data.response.Error.length > 0) {
          console.warn(" Some records failed:", data.response.Error);
          setErrorMessages(data.response.Error);
          toast.error("Some records failed to upload. See details below.");
        } else {
          console.log("All students uploaded successfully!");
          toast.success("All students uploaded successfully!");
          setErrorMessages([]);
          setFile(null);
          document.getElementById("fileInput").value = "";
        }
      } else {
        console.error(" Upload failed with status:", data.statusCode);
        console.error("Error details:", data);
        const errorMessage = data.message || data.error || "Upload failed";
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error(" Exception occurred:");
      console.error("  - Error message:", error.message);
      console.error("  - Error stack:", error.stack);
      toast.error("Error uploading file: " + error.message);
    } finally {
      setLoading(false);
      console.log("=== UPLOAD ENDED ===");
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
                    disabled={loading}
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
              disabled={loading || !file}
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
              <li><strong>Note:</strong> Organization ID will be automatically added to your file</li>
            </ul>
            
            {orgInfo && (
              <div className="alert alert-info mt-3">
                <strong>Current Organization:</strong> {orgInfo.response?.name || 'Unknown'} 
                <br />
                <strong>ID:</strong> {localStorage.getItem("organizationid")}
              </div>
            )}
          </div>

          {errorMessages && errorMessages.length > 0 && (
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