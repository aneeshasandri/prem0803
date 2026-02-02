import { useState, useEffect } from "react";
import DashboardContent from "./DashboardContent";
import { Col, Row } from "react-bootstrap";
import { toast, ToastContainer } from "react-toastify";

function AcademicYear() {
  const currentYear = new Date().getFullYear(); // Get current year
  const [year, setYear] = useState(currentYear); // Set year with default value

  // UseEffect to load the year from localStorage or set the default to current year
  useEffect(() => {
    const savedYear = localStorage.getItem("academicYear");
    debugger
    if (savedYear) {
      setYear(savedYear);
    } else {
      setYear(currentYear);
      localStorage.setItem("academicYear", year);
    }
  }, [currentYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("academicYear", year); // Save the selected year
      toast.success(`Academic year ${year} saved successfully!`,{
        onClose: () => {
          window.location.href = "/dashboard"
        }
      });
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error saving academic year.");
    }
  };

  return (
    <DashboardContent pageTitle="Academic Year">
      <Row>
        <div className="card dashboard-card-ten">
          <div className="card-body">
            <div className="heading-layout1">
              <div className="item-title">
                {/* <h3>Edit Academic Year</h3> */}
                <h3>Academic Year</h3>
              </div>
            </div>
            <div className="student-info">
              <form onSubmit={handleSubmit} id="edit" className="">
                <Col md={4}>
                  <div className="form-group">
                    <label htmlFor="year">Year</label>
                    {/* <input
                      type="number"
                      className="form-control"
                      id="year"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                    />*/}
                    <input
  type="number"
  className="form-control"
  id="year"
  value={year}
  onChange={(e) => setYear(e.target.value)}
  readOnly
  disabled
  style={{ backgroundColor: '#e9ecef', cursor: 'not-allowed' }}
/>

                  </div>
                  {/* <button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark">
                    Save Year
                  </button> */}
                  <button type="submit" className="mt-5 btn-fill-lg btn-gradient-yellow btn-hover-bluedark" style={{ display: 'none' }}>
  Save Year
</button>
                </Col>
              </form>
            </div>
          </div>
        </div>
      </Row>
      <ToastContainer />
    </DashboardContent>
  );
}

export default AcademicYear;
