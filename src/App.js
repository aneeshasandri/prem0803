import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import LoginSuperAdmin from "./Components/LoginSuperAdmin";
// ... all your imports remain same ...
import Alumni from "./Components/Alumni";

function App() {
  const [isOrganizationActive, setIsOrganizationActive] = useState(true);
  const [organizationName, setOrganizationName] = useState('');
  const [organizationLoaded, setOrganizationLoaded] = useState(false); // ✅ Add this
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const savedYear = localStorage.getItem("academicYear");
    if (savedYear) {
    } else {
      localStorage.setItem("academicYear", currentYear);
    }
  }, [currentYear]);

  // ✅ Organization ID setup - ONLY run once on initial load
  useEffect(() => {
    async function setOrganizationIdFromURL() {
      const currentURL = window.location.href;
      
      // ✅ For localhost - set default org (change this as needed for testing)
      if(currentURL.includes("localhost:3000") || currentURL.includes("localhost:3001")) {
        const existingOrgId = localStorage.getItem("organizationid");
        
        // ✅ Only set if not already set (important!)
        if (!existingOrgId || existingOrgId === "undefined" || existingOrgId === null) {
          localStorage.setItem("organizationid", "6666934c93cc381129ed8d75"); // Default for localhost
          console.log("Localhost: Set default organization ID");
        }
        
        setOrganizationLoaded(true);
        return;
      }
      
      try {
        const response = await get("/organization"); 
        const organizations = response.response;
        
        // ✅ Find matching organization by URL
        const matchingOrganization = organizations.find(org => 
          currentURL.includes(org.domainurl)
        );
        
        console.log("Matching Organization:", matchingOrganization);
        
        if (matchingOrganization) {
          const existingOrgId = localStorage.getItem("organizationid");
          
          // ✅ CRITICAL: Only set if:
          // 1. No org ID exists, OR
          // 2. User is NOT logged in (no authorid)
          const isLoggedIn = localStorage.getItem("authorid");
          
          if (!existingOrgId || existingOrgId === "undefined" || existingOrgId === null || !isLoggedIn) {
            localStorage.setItem("organizationid", matchingOrganization._id);
            console.log("Set Organization ID:", matchingOrganization._id);
          } else {
            console.log("User logged in, keeping existing org ID:", existingOrgId);
          }
        } else {
          console.error("No organization found with a matching URL.");
        }
      } catch (error) {
        console.error("Error fetching organizations:", error);
      }
      
      setOrganizationLoaded(true);
    }

    // ✅ Check if we need to set organization ID
    const organizationId = localStorage.getItem("organizationid");
    const isLoggedIn = localStorage.getItem("authorid");
    
    // ✅ Only fetch if:
    // 1. No org ID, OR
    // 2. User is not logged in
    if (!organizationId || organizationId === "undefined" || organizationId === null || !isLoggedIn) {
      setOrganizationIdFromURL();
    } else {
      setOrganizationLoaded(true);
      console.log("Organization already set:", organizationId);
    }
  }, []); // ✅ Empty dependency - run ONLY once

  // ✅ Fetch organization details (subscription, etc.)
  useEffect(() => {
    if (!organizationLoaded) return; // ✅ Wait for org to be loaded
    
    const fetchOrganizationOptions = async () => {
      try {
        const organizationId = localStorage.getItem("organizationid");
        if (!organizationId) return;
        
        const response = await get('organization');
        const data = response.response.filter(org => org.id === organizationId);
    
        if (data.length > 0) {
          const organization = data[0];
          const isActive = organization.isActive;
    
          const startDate = organization.subscription ? new Date(organization.subscription.start_date) : null;
          let endDate = organization.subscription?.end_date ? new Date(organization.subscription.end_date) : new Date(startDate);
    
          if (!organization.subscription?.end_date && startDate) {
            endDate.setFullYear(endDate.getFullYear() + 1);
          }
    
          const previousStartDate = organization.subscription?.previous_start_date ? new Date(organization.subscription?.previous_start_date) : null;
          const previousEndDate = organization.subscription?.previous_end_date ? new Date(organization.subscription?.previous_end_date) : null;
          const currentDate = new Date();
    
          const isSubscriptionValid = startDate && currentDate >= startDate && currentDate <= endDate;
          const isPreviousSubscriptionValid = !organization.subscription?.end_date && previousStartDate && previousEndDate && currentDate >= previousStartDate && currentDate <= previousEndDate;
    
          if (isSubscriptionValid || isPreviousSubscriptionValid) {
            console.log("The subscription is valid");
          } else {
            console.log("The subscription is not valid");
          }
    
          setIsOrganizationActive(isActive && isSubscriptionValid);
          setOrganizationName(organization.adminOrganization);
        }
      } catch (error) {
        console.error('Error fetching organization options:', error);
      }
    };
    
    fetchOrganizationOptions();
  }, [organizationLoaded]); // ✅ Run after org is loaded

  useEffect(() => {
    document.title = organizationName ? `${organizationName}` : 'CampusPlus 360';
  }, [organizationName]);

  // Redirect logic
  var currentPage = window.location.pathname;
  if (!localStorage.getItem("authorid")) {
    var exceptions = ["/forgotpassword", "/otp", "/setpassword", "/", "/home", "/signup", "/login", "/upgrade"];
    if (!exceptions.includes(currentPage)) {
      window.location.href = "/";
    }
  } else {
    var dashboardExceptions = ["/forgotpassword", "/otp", "/setpassword", "/", "/signup", "/login", "/upgrade"];
    if (dashboardExceptions.includes(currentPage) && currentPage !== "/upgrade") {
      window.location.href = "/home";
    }
  }

  const addAsterisksToRequiredLabels = () => {
    const requiredFields = document.querySelectorAll('.form-control[required]');
    requiredFields.forEach(field => {
      const label = findLabelForField(field);
      if (label && !label.innerHTML.includes('*')) {
        label.innerHTML += '<span class="text-danger"> *</span>';
      }
    });
  };

  const findLabelForField = (field) => {
    let label = field.closest('label');
    if (!label) {
      label = field.closest('div').querySelector('label');
    }
    return label;
  };

  useEffect(() => {
    addAsterisksToRequiredLabels();
    const observer = new MutationObserver(() => {
      addAsterisksToRequiredLabels();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
    };
  }, []);

  // ✅ Wait for organization to load before rendering
  if (!organizationLoaded) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px'
      }}>
        Loading organization...
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginSuperAdmin />} />
          {/* ... all your other routes remain same ... */}
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;