import React, { useState } from "react";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "bootstrap/dist/css/bootstrap.min.css";
import "../App.css"


function DashboardContent({ children, pageTitle }) {
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    const sidebarContent = document.querySelector(".sidebar-menu-one .sidebar-menu-content");
    setSidebarOpen(current => {
      if (sidebarContent) {
        sidebarContent.style.display = current ? "none" : "block";
      }
      return !current;
    });
  };
  
// Add these styles to your component
const styles = {
  wrapper: {
    transition: "all 0.3s ease",
    backgroundColor: "#f5f5f5",
    minHeight: "100vh"
  },
  sidebarContainer: {
    transition: "width 0.3s ease"
  },

};



  return (
    <div id="wrapper" className="wrapper bg-ash">
      <div className="dashboard-page-one">
        <div className="d-flex">
        <div style={styles.sidebarContainer}>
          <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
          </div>
          <div className="flex-grow-1" style={{overflowX: "auto", maxWidth: "100%"}}>
          <div style={styles.mainContent}>
                    <Header toggleSidebar={toggleSidebar} />
            </div>
            <div className="dashboard-content-one px-5" style={{ minHeight: "85vh", minWidth:"78vw" }}>
                  <div className="breadcrumbs-area">
                    <h3>{pageTitle}</h3>
                    <ul>
                        <li>
                            <a href="/dashboard"><i className="fa-solid fa-house"></i> Home</a>
                        </li>
                        <li>{pageTitle}</li>
                    </ul>
                </div>
                  {children}
            </div>
            <div>
              <Footer />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardContent;
